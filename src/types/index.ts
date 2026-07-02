export interface MediaItem {
  id: string;
  timestamp: string;
  academicYear: string;
  semester: string;
  teacherName: string;
  learningGroup: string;
  mediaTitle: string;
  category: string; // e.g. "1. Educational Media", "2. Tools Development", etc.
  description: string;
  fileUrl: string;
  tags?: string;
}

export interface UsageReportItem {
  id: string;
  timestamp: string;
  mediaId: string;
  mediaTitle?: string; // Resolved from mediaId for display
  academicYear: string;
  semester: string;
  teacherName: string;
  usageDate: string;
  studentCount: number;
  usageDetails: string;
  feedback: string;
  reportFileUrl: string;
}
