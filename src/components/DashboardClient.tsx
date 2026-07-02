'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  FileText, 
  Users, 
  BarChart3, 
  TrendingUp, 
  Plus, 
  Search, 
  BookOpen, 
  Filter,
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { MediaItem, UsageReportItem } from '@/types';

interface DashboardClientProps {
  initialMediaList: MediaItem[];
  initialUsageReports: UsageReportItem[];
}

export default function DashboardClient({ initialMediaList, initialUsageReports }: DashboardClientProps) {
  const [filterYear, setFilterYear] = useState<string>('all');
  const [filterSemester, setFilterSemester] = useState<string>('all');

  // Dynamic extract years from database to ensure filters contain all years present
  const academicYears = useMemo(() => {
    const years = new Set<string>();
    initialMediaList.forEach(m => {
      if (m.academicYear) years.add(m.academicYear);
    });
    initialUsageReports.forEach(r => {
      if (r.academicYear) years.add(r.academicYear);
    });
    // Add default years if empty
    if (years.size === 0) {
      years.add('2568');
      years.add('2569');
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a)); // Descending order
  }, [initialMediaList, initialUsageReports]);

  // Filtered Media List
  const filteredMedia = useMemo(() => {
    return initialMediaList.filter(item => {
      const matchYear = filterYear === 'all' || item.academicYear === filterYear;
      const matchSemester = filterSemester === 'all' || item.semester === filterSemester;
      return matchYear && matchSemester;
    });
  }, [initialMediaList, filterYear, filterSemester]);

  // Filtered Usage Reports
  const filteredReports = useMemo(() => {
    return initialUsageReports.filter(item => {
      const matchYear = filterYear === 'all' || item.academicYear === filterYear;
      const matchSemester = filterSemester === 'all' || item.semester === filterSemester;
      return matchYear && matchSemester;
    });
  }, [initialUsageReports, filterYear, filterSemester]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const totalMedia = filteredMedia.length;
    const totalReports = filteredReports.length;
    
    const totalStudents = filteredReports.reduce((sum, report) => sum + (report.studentCount || 0), 0);
    
    // Utilization Rate: Percentage of media that have at least one report
    const usedMediaIds = new Set(filteredReports.map(r => r.mediaId));
    let usedMediaCount = 0;
    filteredMedia.forEach(m => {
      if (usedMediaIds.has(m.id)) {
        usedMediaCount++;
      }
    });
    const utilizationRate = totalMedia > 0 ? Math.round((usedMediaCount / totalMedia) * 100) : 0;

    return {
      totalMedia,
      totalReports,
      totalStudents,
      utilizationRate
    };
  }, [filteredMedia, filteredReports]);

  // Category statistics
  const categories = [
    '1. Educational Media',
    '2. Tools Development',
    '3. Theory Experiment',
    '4. Application',
    '5. Game Development'
  ];

  const categoryStats = useMemo(() => {
    return categories.map(cat => {
      const catMedia = filteredMedia.filter(m => m.category === cat);
      const mediaIds = new Set(catMedia.map(m => m.id));
      const catReports = filteredReports.filter(r => mediaIds.has(r.mediaId));
      
      return {
        name: cat,
        mediaCount: catMedia.length,
        reportCount: catReports.length,
        percentage: filteredMedia.length > 0 ? Math.round((catMedia.length / filteredMedia.length) * 100) : 0
      };
    });
  }, [filteredMedia, filteredReports]);

  // Subject group statistics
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

  const subjectStats = useMemo(() => {
    return subjectGroups.map(group => {
      const groupMedia = filteredMedia.filter(m => m.learningGroup === group);
      const mediaIds = new Set(groupMedia.map(m => m.id));
      const groupReports = filteredReports.filter(r => mediaIds.has(r.mediaId));

      return {
        name: group,
        mediaCount: groupMedia.length,
        reportCount: groupReports.length,
      };
    }).filter(s => s.mediaCount > 0) // only show groups with media
      .sort((a, b) => b.mediaCount - a.mediaCount);
  }, [filteredMedia, filteredReports]);

  // Recent Submissions (limit to 5)
  const recentMedia = useMemo(() => {
    return [...filteredMedia].slice(0, 5);
  }, [filteredMedia]);

  // Recent Usage Reports (limit to 5)
  const recentReports = useMemo(() => {
    return [...filteredReports].slice(0, 5);
  }, [filteredReports]);

  return (
    <div className="space-y-8">
      {/* Banner / Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-primary to-brand-secondary p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 h-40 w-40 rounded-full bg-white/10 blur-xl"></div>
        <div className="absolute left-1/3 bottom-0 -mb-10 h-32 w-32 rounded-full bg-white/5 blur-xl"></div>
        
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              มาตรฐานที่ 3.2.4
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              สารสนเทศด้านสื่อ เทคโนโลยี และแหล่งเรียนรู้
            </h2>
            <p className="text-sm text-indigo-100 font-light">
              รายงานข้อมูลคลังทะเบียนสื่อการสอน นวัตกรรม และโครงงานวิทยาศาสตร์/เทคโนโลยีอย่างเป็นระบบ เพื่อตอบสนองต่อระบบการเรียนการสอนและประกันคุณภาพการศึกษา
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/media/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-brand-primary shadow-md hover:bg-indigo-50 transition-colors"
            >
              <Plus className="h-4 w-4" />
              ลงทะเบียนสื่อใหม่
            </Link>
            <Link
              href="/reports/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary-light/30 border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
            >
              <FileText className="h-4 w-4" />
              ส่งรายงานการใช้งาน
            </Link>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-card-bg border border-card-border shadow-xs">
        <div className="flex items-center gap-2 text-gray-500">
          <Filter className="h-4 w-4 text-brand-primary" />
          <span className="text-sm font-medium">ตัวกรองข้อมูลสรุป</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="year-filter" className="text-xs font-semibold text-gray-400">ปีการศึกษา:</label>
            <select
              id="year-filter"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="rounded-xl border border-card-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground focus:ring-1 focus:ring-brand-primary outline-hidden"
            >
              <option value="all">ทั้งหมด</option>
              {academicYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="semester-filter" className="text-xs font-semibold text-gray-400">ภาคเรียน:</label>
            <select
              id="semester-filter"
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
              className="rounded-xl border border-card-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground focus:ring-1 focus:ring-brand-primary outline-hidden"
            >
              <option value="all">ทั้งหมด</option>
              <option value="1">ภาคเรียนที่ 1</option>
              <option value="2">ภาคเรียนที่ 2</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Media Count */}
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border shadow-xs card-hover flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400">สื่อและแหล่งเรียนรู้สะสม</p>
            <h3 className="text-3xl font-extrabold text-foreground">{metrics.totalMedia} <span className="text-xs font-medium text-gray-500">รายการ</span></h3>
            <p className="text-xxs text-gray-400">ในระบบคลังสื่อสารสนเทศ</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-primary-light text-brand-primary">
            <BookOpen className="h-6 w-6" />
          </div>
        </div>

        {/* Card 2: Usage Reports */}
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border shadow-xs card-hover flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400">รายงานการใช้สื่อการสอน</p>
            <h3 className="text-3xl font-extrabold text-foreground">{metrics.totalReports} <span className="text-xs font-medium text-gray-500">ฉบับ</span></h3>
            <p className="text-xxs text-gray-400">ครูรายงานหลังชั้นเรียน</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-secondary-light text-brand-secondary">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        {/* Card 3: Target Students Reached */}
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border shadow-xs card-hover flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400">นักเรียนที่เข้าถึงสื่อ</p>
            <h3 className="text-3xl font-extrabold text-foreground">{metrics.totalStudents.toLocaleString()} <span className="text-xs font-medium text-gray-500">คน</span></h3>
            <p className="text-xxs text-gray-400">ผู้เรียนที่ได้ประโยชน์จากสื่อ</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-success-light text-brand-success">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* Card 4: Utilization Rate */}
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border shadow-xs card-hover flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400">อัตราการใช้งานสื่อ</p>
            <h3 className="text-3xl font-extrabold text-foreground">{metrics.utilizationRate}%</h3>
            <p className="text-xxs text-gray-400">สื่อที่ได้รับการรายงาน/ใช้งานจริง</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-accent-light text-brand-accent">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Charts & Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Category Breakdown (1-5) */}
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-brand-primary" />
              การจำแนกประเภทและคลังสื่อสารสนเทศ
            </h3>
            <span className="text-xxs text-gray-400">จำแนกตาม 5 กลุ่มมาตรฐาน</span>
          </div>

          <div className="space-y-4">
            {categoryStats.map(stat => (
              <div key={stat.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-600 dark:text-gray-300 truncate max-w-[70%]">
                    {stat.name}
                  </span>
                  <div className="flex items-center gap-2 text-xxs font-bold text-gray-400">
                    <span>{stat.mediaCount} สื่อ</span>
                    <span>•</span>
                    <span className="text-brand-secondary">{stat.reportCount} รายงาน</span>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary transition-all duration-500"
                    style={{ width: `${stat.percentage || 1}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Group Breakdown */}
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <Users className="h-5 w-5 text-brand-secondary" />
              สัดส่วนสื่อแยกตามกลุ่มสาระการเรียนรู้
            </h3>
            <span className="text-xxs text-gray-400">เฉพาะที่มีการลงทะเบียน</span>
          </div>

          <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
            {subjectStats.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center text-center text-gray-400">
                <BookOpen className="h-8 w-8 mb-2 opacity-30" />
                <p className="text-xs">ไม่มีข้อมูลกลุ่มสาระฯ ในปีการศึกษานี้</p>
              </div>
            ) : (
              subjectStats.map(stat => (
                <div key={stat.name} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">{stat.name}</p>
                  </div>
                  <div className="flex items-center gap-4 text-xxs">
                    <div className="text-right">
                      <p className="font-bold text-foreground">{stat.mediaCount} สื่อ</p>
                      <p className="text-gray-400">ลงทะเบียนในคลัง</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-brand-secondary">{stat.reportCount} ครั้ง</p>
                      <p className="text-gray-400">รายงานใช้งาน</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Activities Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Recent Media Table */}
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground">
              รายการสื่อการสอนลงทะเบียนล่าสุด
            </h3>
            <Link 
              href="/media"
              className="text-xs font-semibold text-brand-primary flex items-center gap-0.5 hover:underline"
            >
              ดูทั้งหมด <ChevronRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-card-border overflow-hidden rounded-xl border border-card-border">
            {recentMedia.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">ไม่มีข้อมูลสื่อการสอน</div>
            ) : (
              recentMedia.map(item => (
                <div key={item.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-foreground truncate">{item.mediaTitle}</p>
                      <div className="mt-1 flex flex-wrap gap-2 text-xxs text-gray-400">
                        <span className="font-medium text-brand-primary">{item.learningGroup}</span>
                        <span>•</span>
                        <span>ครู{item.teacherName}</span>
                        <span>•</span>
                        <span>ภาคเรียน {item.semester}/{item.academicYear}</span>
                      </div>
                    </div>
                    {item.fileUrl && (
                      <a 
                        href={item.fileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-gray-400 hover:text-brand-primary p-1"
                        title="เปิดลิงก์สื่อการสอน"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Reports Table */}
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground">
              รายงานการใช้สื่อล่าสุด
            </h3>
            <span className="text-xxs text-gray-400">5 รายงานล่าสุด</span>
          </div>

          <div className="divide-y divide-card-border overflow-hidden rounded-xl border border-card-border">
            {recentReports.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">ไม่มีข้อมูลการรายงานใช้งาน</div>
            ) : (
              recentReports.map(item => (
                <div key={item.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-foreground truncate">{item.mediaTitle}</p>
                      <div className="mt-1 flex flex-wrap gap-2 text-xxs text-gray-400">
                        <span className="font-semibold text-brand-secondary">ใช้สอนนักเรียน {item.studentCount} คน</span>
                        <span>•</span>
                        <span>ครู{item.teacherName}</span>
                        <span>•</span>
                        <span>วันที่ {item.usageDate}</span>
                      </div>
                    </div>
                    {item.reportFileUrl && (
                      <a 
                        href={item.reportFileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-gray-400 hover:text-brand-secondary p-1"
                        title="เปิดเอกสารรายงาน"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
