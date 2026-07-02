'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  ClipboardList, 
  ArrowLeft, 
  Upload, 
  BookOpen, 
  User, 
  Calendar, 
  Users, 
  FileText, 
  MessageSquare, 
  CheckCircle2, 
  Loader2,
  ExternalLink,
  PlusCircle
} from 'lucide-react';
import { MediaItem } from '@/types';

interface ReportFormClientProps {
  mediaList: MediaItem[];
}

export default function ReportFormClient({ mediaList }: ReportFormClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryMediaId = searchParams.get('mediaId') || '';

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [mediaId, setMediaId] = useState(queryMediaId);
  const [academicYear, setAcademicYear] = useState('2568');
  const [semester, setSemester] = useState('1');
  const [teacherName, setTeacherName] = useState('');
  const [usageDate, setUsageDate] = useState(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  const [studentCount, setStudentCount] = useState<number | ''>('');
  const [usageDetails, setUsageDetails] = useState('');
  const [feedback, setFeedback] = useState('');
  
  // File Upload State
  const [file, setFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [linkType, setLinkType] = useState<'upload' | 'external'>('upload');

  // Auto set fields when media is preselected
  useEffect(() => {
    if (queryMediaId) {
      setMediaId(queryMediaId);
      const selected = mediaList.find(m => m.id === queryMediaId);
      if (selected) {
        setAcademicYear(selected.academicYear || '2568');
        setSemester(selected.semester || '1');
        setTeacherName(selected.teacherName || '');
      }
    }
  }, [queryMediaId, mediaList]);

  // Handle media selection change
  const handleMediaChange = (selectedId: string) => {
    setMediaId(selectedId);
    const selected = mediaList.find(m => m.id === selectedId);
    if (selected) {
      setAcademicYear(selected.academicYear);
      setSemester(selected.semester);
      setTeacherName(selected.teacherName);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Basic Validation
    if (!mediaId) return setError('กรุณาเลือกสื่อการสอนที่นำไปใช้งาน');
    if (!teacherName.trim()) return setError('กรุณาระบุชื่อผู้รายงาน/ผู้สอน');
    if (!usageDate) return setError('กรุณาระบุวันที่ใช้งานสื่อ');
    if (studentCount === '' || Number(studentCount) <= 0) return setError('กรุณาระบุจำนวนผู้เรียนที่เข้าถึงสื่อการสอน (มากกว่า 0)');
    if (!usageDetails.trim()) return setError('กรุณาระบุรายละเอียดการนำไปใช้ประโยชน์ในห้องเรียน');

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('mediaId', mediaId);
      formData.append('academicYear', academicYear);
      formData.append('semester', semester);
      formData.append('teacherName', teacherName.trim());
      formData.append('usageDate', usageDate);
      formData.append('studentCount', String(studentCount));
      formData.append('usageDetails', usageDetails.trim());
      formData.append('feedback', feedback.trim());

      if (linkType === 'upload' && file) {
        formData.append('file', file);
      } else {
        formData.append('reportFileUrl', externalUrl.trim());
      }

      const res = await fetch('/api/reports', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูลรายงาน');
      }

      setSuccess(true);
      
      // Reset form
      setStudentCount('');
      setUsageDetails('');
      setFeedback('');
      setFile(null);
      setExternalUrl('');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'เกิดข้อผิดพลาดในการบันทึกรายงานการใช้งาน กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  const selectedMediaObj = mediaList.find(m => m.id === mediaId);

  if (success) {
    return (
      <div className="max-w-xl mx-auto p-8 rounded-3xl bg-card-bg border border-card-border shadow-xl text-center space-y-6 animate-fade-in">
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-success-light text-brand-success">
            <CheckCircle2 className="h-10 w-10" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-bold text-foreground">ส่งรายงานการใช้งานสื่อสำเร็จ!</h3>
          <p className="text-xs text-gray-500">รายงานการใช้งานได้รับการจัดเก็บเรียบร้อย ข้อมูลผู้เข้าถึงจะนำไปสรุปผลสัมฤทธิ์ต่อไป</p>
        </div>

        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/40 text-left border border-card-border space-y-1.5">
          <p className="text-xxs font-bold text-gray-400">สำหรับสื่อการสอน:</p>
          <p className="text-sm font-bold text-foreground truncate">{selectedMediaObj?.mediaTitle}</p>
        </div>

        <div className="flex flex-col gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary py-3 text-sm font-semibold text-white hover:bg-brand-primary-hover shadow-md transition-colors"
          >
            <BookOpen className="h-4.5 w-4.5" />
            กลับหน้าแรก (ดูแดชบอร์ดสรุป)
          </Link>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setSuccess(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-card-border py-2.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <ClipboardList className="h-4 w-4" />
              เขียนรายงานเพิ่ม
            </button>
            <Link
              href="/media"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-card-border py-2.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              ไปดูทะเบียนสื่อ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back Button */}
      <Link 
        href="/"
        className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Link>

      <div className="p-6 sm:p-8 rounded-3xl bg-card-bg border border-card-border shadow-xl space-y-6">
        {/* Title */}
        <div className="flex items-center gap-3 border-b border-card-border pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-secondary text-white">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">แบบรายงานการใช้งานสื่อการสอนและแหล่งเรียนรู้</h2>
            <p className="text-xxs text-gray-400">ระบุรายละเอียดการจัดการเรียนรู้ร่วมกับนักเรียนเพื่อบันทึกประวัติอย่างเป็นระบบ</p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-brand-danger-light text-brand-danger text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Media Selector */}
          <div className="space-y-1.5">
            <label htmlFor="media-select" className="text-xs font-bold text-gray-400 flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-brand-primary" />
              เลือกสื่อการสอนที่นำไปใช้งานจริง <span className="text-brand-danger">*</span>
            </label>
            {mediaList.length === 0 ? (
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-card-border text-center text-xs text-gray-400">
                ยังไม่มีการเสนอรายชื่อสื่อเข้าระบบคลังสื่อ 
                <Link href="/media/new" className="text-brand-primary font-bold hover:underline ml-1">
                  ลงทะเบียนสื่อที่นี่ก่อน
                </Link>
              </div>
            ) : (
              <select
                id="media-select"
                value={mediaId}
                onChange={(e) => handleMediaChange(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2.5 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              >
                <option value="">-- กรุณาเลือกสื่อการสอน --</option>
                {mediaList.map(item => (
                  <option key={item.id} value={item.id}>
                    [{item.learningGroup}] {item.mediaTitle} - (ครู{item.teacherName})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Academic Info */}
          {selectedMediaObj && (
            <div className="p-3.5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/10 border border-brand-primary-light flex items-center justify-between gap-4 text-xxs">
              <div>
                <p className="font-bold text-foreground">ข้อมูลตั้งต้นสื่อการสอน:</p>
                <p className="text-gray-400 mt-0.5">ประเภท: {selectedMediaObj.category}</p>
              </div>
              <div className="text-right">
                <p className="text-gray-500">ภาคเรียน/ปีการศึกษา: {selectedMediaObj.semester}/{selectedMediaObj.academicYear}</p>
                <p className="text-gray-500">เสนอโดย: ครู{selectedMediaObj.teacherName}</p>
              </div>
            </div>
          )}

          {/* Semester & Year & Teacher */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="academic-year" className="text-xs font-bold text-gray-400">
                ปีการศึกษาที่ใช้งาน <span className="text-brand-danger">*</span>
              </label>
              <select
                id="academic-year"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              >
                <option value="2568">2568</option>
                <option value="2569">2569</option>
                <option value="2570">2570</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="semester" className="text-xs font-bold text-gray-400">
                ภาคเรียนที่ใช้งาน <span className="text-brand-danger">*</span>
              </label>
              <select
                id="semester"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              >
                <option value="1">1</option>
                <option value="2">2</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="teacher-name" className="text-xs font-bold text-gray-400">
                ผู้รายงานการใช้งาน <span className="text-brand-danger">*</span>
              </label>
              <input
                id="teacher-name"
                type="text"
                placeholder="ชื่อครูผู้ใช้งานจริง"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              />
            </div>
          </div>

          {/* Usage Date & Student Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="usage-date" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-brand-secondary" />
                วันที่ใช้งาน <span className="text-brand-danger">*</span>
              </label>
              <input
                id="usage-date"
                type="date"
                value={usageDate}
                onChange={(e) => setUsageDate(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="student-count" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-brand-secondary" />
                จำนวนผู้เรียนที่ใช้งาน (คน) <span className="text-brand-danger">*</span>
              </label>
              <input
                id="student-count"
                type="number"
                min={1}
                placeholder="เช่น 35"
                value={studentCount}
                onChange={(e) => setStudentCount(e.target.value !== '' ? Number(e.target.value) : '')}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              />
            </div>
          </div>

          {/* Usage Details & Feedback */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="usage-details" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <FileText className="h-3.5 w-3.5 text-brand-accent" />
                รายละเอียดการจัดกิจกรรม/นำไปใช้ในวิชา <span className="text-brand-danger">*</span>
              </label>
              <textarea
                id="usage-details"
                rows={3}
                placeholder="นำไปใช้ในวิชาอะไร ชั้นเรียนใด และช่วยอำนวยความสะดวกในการเรียนการสอนอย่างไรบ้าง..."
                value={usageDetails}
                onChange={(e) => setUsageDetails(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="feedback" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <MessageSquare className="h-3.5 w-3.5 text-brand-accent" />
                ผลการเรียนรู้ / ข้อเสนอแนะเพิ่มเติมจากผู้เรียนและครู
              </label>
              <textarea
                id="feedback"
                rows={2}
                placeholder="ความพึงพอใจ ผลคะแนนหลังการเรียน หรือข้อเสนอแนะในการปรับปรุงรุ่นถัดไป..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              />
            </div>
          </div>

          {/* File Upload / Link */}
          <div className="space-y-3.5 p-4.5 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-card-border">
            <div className="flex items-center justify-between gap-4 border-b border-card-border pb-3 mb-3">
              <span className="text-xs font-bold text-foreground">หลักฐานการทำรายงานใช้งาน (เช่น บันทึกหลังสอน/รูปภาพ)</span>
              <div className="flex rounded-lg bg-gray-200/50 dark:bg-gray-800/80 p-0.5">
                <button
                  type="button"
                  onClick={() => setLinkType('upload')}
                  className={`px-3 py-1 text-xxs font-bold rounded-md transition-colors ${
                    linkType === 'upload' 
                      ? 'bg-white dark:bg-card-bg text-brand-secondary shadow-xs' 
                      : 'text-gray-500'
                  }`}
                >
                  อัปโหลดไฟล์
                </button>
                <button
                  type="button"
                  onClick={() => setLinkType('external')}
                  className={`px-3 py-1 text-xxs font-bold rounded-md transition-colors ${
                    linkType === 'external' 
                      ? 'bg-white dark:bg-card-bg text-brand-secondary shadow-xs' 
                      : 'text-gray-500'
                  }`}
                >
                  ระบุลิงก์ภายนอก
                </button>
              </div>
            </div>

            {linkType === 'upload' ? (
              <div className="space-y-3">
                <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-card-border rounded-2xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-900/30 transition-colors p-4 text-center">
                  <Upload className="h-8 w-8 text-brand-secondary mb-2" />
                  <span className="text-xs font-bold text-foreground">
                    {file ? file.name : 'คลิกเพื่อเลือกไฟล์ หรือ ลากไฟล์วางที่นี่'}
                  </span>
                  <span className="text-xxs text-gray-400 mt-1">
                    {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'รองรับ PDF, DOCX, ZIP หรือ รูปประกอบ (จำกัด 20MB)'}
                  </span>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label htmlFor="external-url" className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                  <ExternalLink className="h-3.5 w-3.5" />
                  ลิงก์ไฟล์รายงาน หรือโฟลเดอร์ภาพกิจกรรม:
                </label>
                <input
                  id="external-url"
                  type="url"
                  placeholder="เช่น https://drive.google.com/..."
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
                />
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-card-border">
            <Link
              href="/"
              className="rounded-xl border border-card-border px-5 py-2.5 text-xs font-semibold text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              ยกเลิก
            </Link>
            <button
              type="submit"
              disabled={loading || mediaList.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-secondary px-6 py-2.5 text-xs font-bold text-white hover:bg-brand-secondary-hover shadow-md disabled:bg-teal-400 transition-colors min-w-[120px]"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังบันทึกรายงาน...
                </>
              ) : (
                'บันทึกรายงานการใช้งาน'
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
