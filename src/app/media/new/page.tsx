'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  PlusCircle, 
  ArrowLeft, 
  Upload, 
  BookOpen, 
  User, 
  Calendar, 
  GraduationCap, 
  FileText, 
  Tag, 
  CheckCircle2, 
  Loader2,
  ExternalLink,
  ChevronRight,
  ClipboardList,
  Bookmark
} from 'lucide-react';

export default function NewMediaPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [createdMedia, setCreatedMedia] = useState<{ id: string; title: string } | null>(null);
  const [error, setError] = useState('');

  // Form State
  const [academicYear, setAcademicYear] = useState('2568');
  const [semester, setSemester] = useState('1');
  const [teacherName, setTeacherName] = useState('');
  const [learningGroup, setLearningGroup] = useState('วิทยาศาสตร์และเทคโนโลยี');
  const [mediaTitle, setMediaTitle] = useState('');
  const [category, setCategory] = useState('1. Educational Media');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  
  // File Upload State
  const [file, setFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [linkType, setLinkType] = useState<'upload' | 'external'>('upload');

  const categories = [
    '1. Educational Media',
    '2. Tools Development',
    '3. Theory Experiment',
    '4. Application',
    '5. Game Development'
  ];

  const subjectGroups = [
    'ภาษาไทย',
    'คณิตศาสตร์',
    'วิทยาศาสตร์และเทคโนโลยี',
    'ภาษาต่างประเทศ',
    'สังคมศึกษา ศาสนา และวัฒนธรรม',
    'สุขศึกษาและพลศึกษา',
    'ศิลปะ',
    'การงานอาชีพ',
    'กิจกรรมพัฒนาผู้เรียน',
    'อื่น/แหล่งเรียนรู้'
  ];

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
    if (!teacherName.trim()) return setError('กรุณาระบุชื่อผู้จัดทำ/ผู้สอน');
    if (!mediaTitle.trim()) return setError('กรุณาระบุชื่อสื่อการสอน/นวัตกรรม');
    if (linkType === 'upload' && !file) return setError('กรุณาอัปโหลดไฟล์สื่อการสอน');
    if (linkType === 'external' && !externalUrl.trim()) return setError('กรุณาระบุลิงก์สื่อภายนอก');

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('academicYear', academicYear);
      formData.append('semester', semester);
      formData.append('teacherName', teacherName.trim());
      formData.append('learningGroup', learningGroup);
      formData.append('mediaTitle', mediaTitle.trim());
      formData.append('category', category);
      formData.append('description', description.trim());
      formData.append('tags', tags.trim());

      if (linkType === 'upload' && file) {
        formData.append('file', file);
      } else {
        formData.append('fileUrl', externalUrl.trim());
      }

      const res = await fetch('/api/media', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      }

      setCreatedMedia({ id: data.id, title: data.mediaTitle });
      setSuccess(true);
      
      // Reset form
      setMediaTitle('');
      setDescription('');
      setTags('');
      setFile(null);
      setExternalUrl('');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  if (success && createdMedia) {
    return (
      <div className="max-w-xl mx-auto p-8 rounded-3xl bg-card-bg border border-card-border shadow-xl text-center space-y-6 animate-fade-in">
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-success-light text-brand-success">
            <CheckCircle2 className="h-10 w-10" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-bold text-foreground">ลงทะเบียนสื่อการสอนสำเร็จ!</h3>
          <p className="text-xs text-gray-500">ข้อมูลของคุณถูกบันทึกไปยังระบบฐานข้อมูลเรียบร้อยแล้ว</p>
        </div>

        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/40 text-left border border-card-border">
          <p className="text-xxs font-bold text-gray-400">ชื่อสื่อการสอนที่ขึ้นทะเบียน:</p>
          <p className="text-sm font-bold text-foreground mt-1 truncate">{createdMedia.title}</p>
        </div>

        <div className="flex flex-col gap-3 pt-2">
          <Link
            href={`/reports/new?mediaId=${createdMedia.id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary py-3 text-sm font-semibold text-white hover:bg-brand-primary-hover shadow-md transition-colors"
          >
            <ClipboardList className="h-4.5 w-4.5" />
            เขียนรายงานการใช้งานสื่อชิ้นนี้ทันที
          </Link>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                setSuccess(false);
                setCreatedMedia(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-card-border py-2.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              ลงทะเบียนสื่อเพิ่ม
            </button>
            <Link
              href="/media"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-card-border py-2.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              ไปที่คลังสื่อ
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
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary text-white">
            <PlusCircle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">ฟอร์มส่งข้อมูลสื่อการสอน / แหล่งเรียนรู้</h2>
            <p className="text-xxs text-gray-400">กรุณากรอกข้อมูลสื่อตามความเป็นจริงเพื่อเก็บข้อมูลสารสนเทศอย่างเป็นระบบ</p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-brand-danger-light text-brand-danger text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Semester & Year */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="academic-year" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-brand-primary" />
                ปีการศึกษา <span className="text-brand-danger">*</span>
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
              <label htmlFor="semester" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-brand-primary" />
                ภาคเรียนที่ <span className="text-brand-danger">*</span>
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
          </div>

          {/* Teacher Name & Subject Group */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="teacher-name" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <User className="h-3.5 w-3.5 text-brand-secondary" />
                ชื่อครูผู้จัดทำ/ผู้เสนอสื่อ <span className="text-brand-danger">*</span>
              </label>
              <input
                id="teacher-name"
                type="text"
                placeholder="เช่น นางสาวสมศรี มีดี"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="subject-group" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <GraduationCap className="h-3.5 w-3.5 text-brand-secondary" />
                กลุ่มสาระการเรียนรู้ <span className="text-brand-danger">*</span>
              </label>
              <select
                id="subject-group"
                value={learningGroup}
                onChange={(e) => setLearningGroup(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              >
                {subjectGroups.map(group => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Media Category & Title */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="media-category" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <Bookmark className="h-3.5 w-3.5 text-brand-accent" />
                หมวดหมู่สื่อและนวัตกรรม <span className="text-brand-danger">*</span>
              </label>
              <select
                id="media-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="media-title" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <FileText className="h-3.5 w-3.5 text-brand-accent" />
                ชื่อสื่อการสอน / โครงงานนวัตกรรม <span className="text-brand-danger">*</span>
              </label>
              <input
                id="media-title"
                type="text"
                placeholder="ระบุชื่อที่ชัดเจน เช่น แบบจำลองวงจรอิเล็กทรอนิกส์พื้นฐาน"
                value={mediaTitle}
                onChange={(e) => setMediaTitle(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              />
            </div>
          </div>

          {/* Description & Tags */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="description" className="text-xs font-bold text-gray-400">
                รายละเอียดและวัตถุประสงค์สื่อการสอน
              </label>
              <textarea
                id="description"
                rows={3}
                placeholder="ระบุคุณสมบัติของสื่อ วิธีการใช้งานเบื้องต้น หรือผลสัมฤทธิ์ที่คาดหวัง..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tags" className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <Tag className="h-3.5 w-3.5 text-gray-400" />
                คำค้นหา (คั่นด้วยเครื่องหมายจุลภาค ,)
              </label>
              <input
                id="tags"
                type="text"
                placeholder="เช่น ไฟฟ้าพื้นฐาน, ม.2, ชุดทดลอง"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
              />
            </div>
          </div>

          {/* File Link Selection & Upload */}
          <div className="space-y-3.5 p-4.5 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-card-border">
            <div className="flex items-center justify-between gap-4 border-b border-card-border pb-3 mb-3">
              <span className="text-xs font-bold text-foreground">แหล่งเก็บเอกสาร/ไฟล์สื่อการสอน</span>
              <div className="flex rounded-lg bg-gray-200/50 dark:bg-gray-800/80 p-0.5">
                <button
                  type="button"
                  onClick={() => setLinkType('upload')}
                  className={`px-3 py-1 text-xxs font-bold rounded-md transition-colors ${
                    linkType === 'upload' 
                      ? 'bg-white dark:bg-card-bg text-brand-primary shadow-xs' 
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
                      ? 'bg-white dark:bg-card-bg text-brand-primary shadow-xs' 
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
                  <Upload className="h-8 w-8 text-brand-primary mb-2" />
                  <span className="text-xs font-bold text-foreground">
                    {file ? file.name : 'คลิกเพื่อเลือกไฟล์ หรือ ลากไฟล์วางที่นี่'}
                  </span>
                  <span className="text-xxs text-gray-400 mt-1">
                    {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'รองรับ PDF, DOCX, ZIP, MP4 หรือรูปภาพ (จำกัด 20MB)'}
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
                  ลิงก์ไฟล์ หรือ สื่อประกอบออนไลน์อื่นๆ:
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

          {/* Form Submit buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-card-border">
            <Link
              href="/"
              className="rounded-xl border border-card-border px-5 py-2.5 text-xs font-semibold text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              ยกเลิก
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-brand-primary-hover shadow-md disabled:bg-indigo-400 transition-colors min-w-[120px]"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังส่งข้อมูล...
                </>
              ) : (
                'บันทึกและส่งข้อมูล'
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
