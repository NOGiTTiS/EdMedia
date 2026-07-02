'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  Search, 
  BookOpen, 
  ExternalLink, 
  Users, 
  Calendar, 
  Tag, 
  X, 
  Bookmark,
  FileCheck,
  ChevronRight,
  ClipboardList
} from 'lucide-react';
import { MediaItem, UsageReportItem } from '@/types';

interface MediaClientProps {
  initialMediaList: MediaItem[];
  initialUsageReports: UsageReportItem[];
}

export default function MediaClient({ initialMediaList, initialUsageReports }: MediaClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedSemester, setSelectedSemester] = useState('all');
  
  // Modal State
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

  // Categories list
  const categories = [
    '1. Educational Media',
    '2. Tools Development',
    '3. Theory Experiment',
    '4. Application',
    '5. Game Development'
  ];

  // Subject groups list
  const subjectGroups = [
    'คณิตศาสตร์',
    'วิทยาศาสตร์และเทคโนโลยี',
    'ภาษาไทย',
    'ภาษาต่างประเทศ',
    'สังคมศึกษา ศาสนา และวัฒนธรรม',
    'สุขศึกษาและพลศึกษา',
    'ศิลปะ',
    'การงานอาชีพ',
    'กิจกรรมพัฒนาผู้เรียน',
    'อื่น/แหล่งเรียนรู้'
  ];

  // Extract years dynamically
  const academicYears = useMemo(() => {
    const years = new Set<string>();
    initialMediaList.forEach(m => {
      if (m.academicYear) years.add(m.academicYear);
    });
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [initialMediaList]);

  // Filter media based on search & selectors
  const filteredMedia = useMemo(() => {
    return initialMediaList.filter(item => {
      const matchSearch = searchQuery.trim() === '' || 
        item.mediaTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.teacherName && item.teacherName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.tags && item.tags.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchGroup = selectedGroup === 'all' || item.learningGroup === selectedGroup;
      const matchYear = selectedYear === 'all' || item.academicYear === selectedYear;
      const matchSemester = selectedSemester === 'all' || item.semester === selectedSemester;

      return matchSearch && matchCategory && matchGroup && matchYear && matchSemester;
    });
  }, [initialMediaList, searchQuery, selectedCategory, selectedGroup, selectedYear, selectedSemester]);

  // Get reports for the selected media modal
  const selectedMediaReports = useMemo(() => {
    if (!selectedMedia) return [];
    return initialUsageReports.filter(report => report.mediaId === selectedMedia.id);
  }, [selectedMedia, initialUsageReports]);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">ทะเบียนคลังสื่อ นวัตกรรม และแหล่งเรียนรู้</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          ระบบสืบค้นข้อมูลสื่อการสอนและแหล่งเรียนรู้ของโรงเรียน จัดกลุ่มแยกตามหมวดหมู่และกลุ่มสาระการเรียนรู้
        </p>
      </div>

      {/* Search and Filters panel */}
      <div className="p-5 rounded-2xl bg-card-bg border border-card-border shadow-xs space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="ค้นหาตามชื่อสื่อการสอน, ชื่อครูผู้ส่ง, รายละเอียด หรือแท็ก..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-card-border bg-background text-sm text-foreground focus:ring-2 focus:ring-brand-primary outline-hidden"
          />
        </div>

        {/* Multi Filter Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-xxs font-bold text-gray-400">หมวดหมู่สื่อ:</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-xs text-foreground focus:ring-1 focus:ring-brand-primary outline-hidden"
            >
              <option value="all">หมวดหมู่ทั้งหมด</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xxs font-bold text-gray-400">กลุ่มสาระการเรียนรู้:</label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-xs text-foreground focus:ring-1 focus:ring-brand-primary outline-hidden"
            >
              <option value="all">กลุ่มสาระทั้งหมด</option>
              {subjectGroups.map(group => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xxs font-bold text-gray-400">ปีการศึกษา:</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-xs text-foreground focus:ring-1 focus:ring-brand-primary outline-hidden"
            >
              <option value="all">ปีการศึกษาทั้งหมด</option>
              {academicYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xxs font-bold text-gray-400">ภาคเรียน:</label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="w-full rounded-xl border border-card-border bg-background px-3 py-2 text-xs text-foreground focus:ring-1 focus:ring-brand-primary outline-hidden"
            >
              <option value="all">ภาคเรียนทั้งหมด</option>
              <option value="1">ภาคเรียนที่ 1</option>
              <option value="2">ภาคเรียนที่ 2</option>
            </select>
          </div>
        </div>

        {/* Counter Results */}
        <div className="flex justify-between items-center text-xxs font-bold text-gray-400 pt-2 border-t border-card-border">
          <span>พบสื่อการสอนตรงตามเงื่อนไข: {filteredMedia.length} รายการ</span>
          {(searchQuery || selectedCategory !== 'all' || selectedGroup !== 'all' || selectedYear !== 'all' || selectedSemester !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedGroup('all');
                setSelectedYear('all');
                setSelectedSemester('all');
              }}
              className="text-brand-danger hover:underline"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          )}
        </div>
      </div>

      {/* Media Cards Grid */}
      {filteredMedia.length === 0 ? (
        <div className="text-center p-16 rounded-2xl bg-card-bg border border-card-border flex flex-col items-center justify-center text-gray-400">
          <BookOpen className="h-12 w-12 opacity-20 mb-3" />
          <p className="text-sm font-semibold">ไม่พบข้อมูลสื่อการสอนและแหล่งเรียนรู้</p>
          <p className="text-xs opacity-75 mt-1">กรุณาลองปรับเปลี่ยนเงื่อนไขการค้นหา หรือลงทะเบียนสื่อการสอนใหม่เข้าสู่ระบบ</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMedia.map(item => {
            // Check usage count for this media
            const usageCount = initialUsageReports.filter(r => r.mediaId === item.id).length;
            
            return (
              <div 
                key={item.id} 
                className="flex flex-col h-full rounded-2xl bg-card-bg border border-card-border shadow-xs card-hover overflow-hidden"
              >
                {/* Header category block */}
                <div className="px-5 py-4 border-b border-card-border bg-gray-50/50 dark:bg-gray-800/10 flex items-start justify-between gap-2">
                  <span className="inline-block text-xxs font-bold px-2 py-0.5 rounded-full bg-brand-primary-light text-brand-primary truncate max-w-[70%]">
                    {item.category}
                  </span>
                  <span className="text-xxs font-semibold text-gray-400 whitespace-nowrap">
                    ภาคเรียน {item.semester}/{item.academicYear}
                  </span>
                </div>

                {/* Content body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-foreground line-clamp-2" title={item.mediaTitle}>
                      {item.mediaTitle}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-3">
                      {item.description || 'ไม่มีคำอธิบายเพิ่มเติม'}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-card-border">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xxs text-gray-400">
                      <div className="flex items-center gap-1">
                        <Bookmark className="h-3 w-3 text-brand-secondary" />
                        <span className="font-semibold text-foreground">{item.learningGroup}</span>
                      </div>
                      <div>
                        <span>ผู้จัดทำ: </span>
                        <span className="font-semibold text-foreground">ครู{item.teacherName}</span>
                      </div>
                    </div>

                    {/* Tag list */}
                    {item.tags && (
                      <div className="flex flex-wrap gap-1">
                        {item.tags.split(',').map((tag, idx) => (
                          <span key={idx} className="inline-flex items-center gap-0.5 text-xxs bg-gray-100 dark:bg-gray-800 text-gray-500 px-1.5 py-0.5 rounded-md">
                            <Tag className="h-2 w-2" />
                            {tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer action buttons */}
                <div className="px-5 py-3 border-t border-card-border bg-gray-50/20 dark:bg-gray-900/10 flex items-center justify-between gap-2">
                  <span className="text-xxs font-bold text-gray-400 flex items-center gap-1">
                    <ClipboardList className="h-3.5 w-3.5 text-brand-secondary" />
                    ใช้งาน {usageCount} ครั้ง
                  </span>

                  <button
                    onClick={() => setSelectedMedia(item)}
                    className="text-xxs font-bold text-brand-primary flex items-center gap-0.5 hover:underline"
                  >
                    ดูประวัติและลิงก์สื่อ <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl max-h-[85vh] rounded-3xl bg-card-bg border border-card-border shadow-2xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-card-border flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/10">
              <div className="min-w-0">
                <span className="text-xxs font-bold px-2 py-0.5 rounded-full bg-brand-primary-light text-brand-primary">
                  {selectedMedia.category}
                </span>
                <h3 className="text-base font-bold text-foreground truncate mt-1.5 pr-4">
                  {selectedMedia.mediaTitle}
                </h3>
              </div>
              <button
                onClick={() => setSelectedMedia(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-400 hover:text-foreground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Detailed Description */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-400">รายละเอียดสื่อ</h4>
                <p className="text-sm text-foreground leading-relaxed whitespace-pre-line bg-gray-50 dark:bg-gray-900/40 p-4 rounded-2xl border border-card-border">
                  {selectedMedia.description || 'ไม่มีคำอธิบายเพิ่มเติม'}
                </p>
              </div>

              {/* Attributes Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl border border-card-border space-y-1.5">
                  <p className="text-xxs font-bold text-gray-400">ข้อมูลผู้สอนและสังกัด</p>
                  <p className="text-xs text-foreground font-semibold">ครูผู้สอน: {selectedMedia.teacherName}</p>
                  <p className="text-xs text-brand-secondary font-semibold">กลุ่มสาระฯ: {selectedMedia.learningGroup}</p>
                </div>

                <div className="p-3.5 rounded-xl border border-card-border space-y-1.5">
                  <p className="text-xxs font-bold text-gray-400">ข้อมูลภาคเรียนและเวลาบันทึก</p>
                  <p className="text-xs text-foreground font-semibold">ภาคเรียน: {selectedMedia.semester} / ปีการศึกษา {selectedMedia.academicYear}</p>
                  <p className="text-xxs text-gray-400">วันที่ขึ้นระบบ: {new Date(selectedMedia.timestamp).toLocaleString('th-TH')}</p>
                </div>
              </div>

              {/* Action Link (Download/Open) */}
              {selectedMedia.fileUrl ? (
                <div className="p-4 rounded-2xl bg-brand-primary-light/10 border border-brand-primary/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-white">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">ลิงก์เอกสาร/ไฟล์คลังสื่อการสอน</p>
                      <p className="text-xxs text-gray-400">สามารถเปิดตรวจสอบ ดาวน์โหลด หรือศึกษาต่อยอดได้</p>
                    </div>
                  </div>
                  <a
                    href={selectedMedia.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white hover:bg-brand-primary-hover shadow-xs transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    เปิดคลังสื่อ / ดาวน์โหลด
                  </a>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-card-border text-center text-xs text-gray-400">
                  ไม่มีไฟล์แนบหรือลิงก์ภายนอกสำหรับสื่อนี้
                </div>
              )}

              {/* Usage Reports History */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-gray-400 flex items-center gap-1.5">
                  <FileCheck className="h-4 w-4 text-brand-success" />
                  ประวัติการนำไปใช้งานจริง ({selectedMediaReports.length} ครั้ง)
                </h4>

                {selectedMediaReports.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-900/20 border border-card-border border-dashed text-center text-xs text-gray-400 flex flex-col items-center justify-center">
                    <ClipboardList className="h-8 w-8 opacity-25 mb-1.5" />
                    <span>ยังไม่มีรายงานการนำสื่อชิ้นนี้ไปใช้งานในห้องเรียน</span>
                    <Link
                      href={`/reports/new?mediaId=${selectedMedia.id}`}
                      className="text-brand-primary hover:underline font-bold mt-1 text-xxs"
                    >
                      ส่งรายงานการใช้สื่อนี้เป็นคนแรก
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {selectedMediaReports.map(report => (
                      <div 
                        key={report.id} 
                        className="p-4 rounded-2xl border border-card-border bg-gray-50/30 dark:bg-gray-900/20 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-card-border pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-foreground">ครูผู้ใช้: {report.teacherName}</span>
                            <span className="text-xxs text-gray-400">({report.usageDate})</span>
                          </div>
                          <span className="text-xxs font-bold text-brand-secondary flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            สอนนักเรียน: {report.studentCount} คน
                          </span>
                        </div>

                        <div className="text-xs space-y-2">
                          <div>
                            <span className="font-semibold text-gray-400 block text-xxs mb-0.5">รายละเอียดผลการนำไปใช้:</span>
                            <p className="text-foreground leading-relaxed whitespace-pre-line">{report.usageDetails}</p>
                          </div>
                          {report.feedback && (
                            <div className="bg-brand-success-light/5 p-2.5 rounded-xl border border-brand-success/10 text-foreground">
                              <span className="font-semibold text-brand-success block text-xxs mb-0.5">ผลตอบรับ/ข้อเสนอแนะ:</span>
                              <p className="leading-relaxed">{report.feedback}</p>
                            </div>
                          )}
                        </div>

                        {report.reportFileUrl && (
                          <div className="flex justify-end pt-1">
                            <a
                              href={report.reportFileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xxs font-bold text-brand-secondary hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" />
                              ดูเอกสารรายงานการใช้สื่อ
                            </a>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-card-border bg-gray-50/50 dark:bg-gray-800/10 flex justify-between items-center">
              <Link
                href={`/reports/new?mediaId=${selectedMedia.id}`}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-brand-secondary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-brand-secondary-hover transition-colors"
              >
                <ClipboardList className="h-3.5 w-3.5" />
                ส่งรายงานการใช้สื่อนี้
              </Link>
              <button
                onClick={() => setSelectedMedia(null)}
                className="rounded-xl border border-card-border px-4 py-1.5 text-xs font-semibold text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
