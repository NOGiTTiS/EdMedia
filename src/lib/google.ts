import fs from 'fs';
import path from 'path';
import { MediaItem, UsageReportItem } from '@/types';

// Mock DB file path
const MOCK_DB_PATH = path.join(process.cwd(), 'src/lib/local_db.json');
const UPLOAD_DIR = path.join(process.cwd(), 'public/uploads');

// Ensure mock storage exists
function initMockStorage() {
  if (!fs.existsSync(path.dirname(MOCK_DB_PATH))) {
    fs.mkdirSync(path.dirname(MOCK_DB_PATH), { recursive: true });
  }
  if (!fs.existsSync(MOCK_DB_PATH)) {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify({ media: [], reports: [] }, null, 2), 'utf-8');
  }
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

// Read mock data
function readMockData(): { media: MediaItem[]; reports: UsageReportItem[] } {
  initMockStorage();
  try {
    const data = fs.readFileSync(MOCK_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading mock database:', error);
    return { media: [], reports: [] };
  }
}

// Write mock data
function writeMockData(data: { media: MediaItem[]; reports: UsageReportItem[] }) {
  initMockStorage();
  try {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing mock database:', error);
  }
}

// Get Google Apps Script URL
function getAppsScriptUrl() {
  const url = process.env.GOOGLE_APPS_SCRIPT_URL;
  if (!url || url.trim() === '') {
    return null;
  }
  return url.trim();
}

// 1. Get all media
export async function getMediaList(): Promise<MediaItem[]> {
  const url = getAppsScriptUrl();
  if (!url) {
    console.log('Using Local Fallback: Fetching Media list');
    return readMockData().media;
  }

  try {
    const response = await fetch(`${url}?action=getMedia`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      cache: 'no-store', // Always bypass caching
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }

    return (data as any[]).map((row) => ({
      id: String(row.id || ''),
      timestamp: String(row.timestamp || ''),
      academicYear: String(row.academicYear || ''),
      semester: String(row.semester || ''),
      teacherName: String(row.teacherName || ''),
      learningGroup: String(row.learningGroup || ''),
      mediaTitle: String(row.mediaTitle || ''),
      category: String(row.category || ''),
      description: String(row.description || ''),
      fileUrl: String(row.fileUrl || ''),
      tags: String(row.tags || ''),
    }));
  } catch (error) {
    console.error('Google Workspace GAS Error (getMediaList), falling back to mock database:', error);
    return readMockData().media;
  }
}

// 2. Add media
export async function addMedia(item: Omit<MediaItem, 'id' | 'timestamp'>): Promise<MediaItem> {
  const id = crypto.randomUUID();
  const timestamp = new Date().toISOString();
  const newItem: MediaItem = { ...item, id, timestamp };

  const url = getAppsScriptUrl();
  if (!url) {
    console.log('Using Local Fallback: Saving Media Item');
    const data = readMockData();
    data.media.unshift(newItem); // put at front
    writeMockData(data);
    return newItem;
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        action: 'addMedia',
        id,
        timestamp,
        ...item
      }),
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }

    return data as MediaItem;
  } catch (error) {
    console.error('Google Workspace GAS Error (addMedia), falling back to mock database:', error);
    const data = readMockData();
    data.media.unshift(newItem);
    writeMockData(data);
    return newItem;
  }
}

// 3. Get all usage reports
export async function getUsageReports(): Promise<UsageReportItem[]> {
  const url = getAppsScriptUrl();
  if (!url) {
    console.log('Using Local Fallback: Fetching Usage Reports');
    const data = readMockData();
    return data.reports.map(report => ({
      ...report,
      mediaTitle: data.media.find(m => m.id === report.mediaId)?.mediaTitle || 'ไม่พบสื่อการสอนในระบบ'
    }));
  }

  try {
    const response = await fetch(`${url}?action=getReports`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }

    const reports = (data as any[]).map((row) => ({
      id: String(row.id || ''),
      timestamp: String(row.timestamp || ''),
      mediaId: String(row.mediaId || ''),
      academicYear: String(row.academicYear || ''),
      semester: String(row.semester || ''),
      teacherName: String(row.teacherName || ''),
      usageDate: String(row.usageDate || ''),
      studentCount: Number(row.studentCount) || 0,
      usageDetails: String(row.usageDetails || ''),
      feedback: String(row.feedback || ''),
      reportFileUrl: String(row.reportFileUrl || ''),
    }));

    // Resolve media titles by merging with media list
    const media = await getMediaList();
    return reports.map((report) => ({
      ...report,
      mediaTitle: media.find((m) => m.id === report.mediaId)?.mediaTitle || 'ไม่พบสื่อการสอนในระบบ',
    }));
  } catch (error) {
    console.error('Google Workspace GAS Error (getUsageReports), falling back to mock database:', error);
    const data = readMockData();
    return data.reports.map(report => ({
      ...report,
      mediaTitle: data.media.find(m => m.id === report.mediaId)?.mediaTitle || 'ไม่พบสื่อการสอนในระบบ'
    }));
  }
}

// 4. Add usage report
export async function addUsageReport(item: Omit<UsageReportItem, 'id' | 'timestamp'>): Promise<UsageReportItem> {
  const id = crypto.randomUUID();
  const timestamp = new Date().toISOString();
  const newItem: UsageReportItem = { ...item, id, timestamp };

  const url = getAppsScriptUrl();
  if (!url) {
    console.log('Using Local Fallback: Saving Usage Report');
    const data = readMockData();
    data.reports.unshift(newItem);
    writeMockData(data);
    
    // Resolve mediaTitle for returned item
    const mediaItem = data.media.find(m => m.id === newItem.mediaId);
    return {
      ...newItem,
      mediaTitle: mediaItem?.mediaTitle || 'ไม่พบสื่อการสอนในระบบ'
    };
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        action: 'addReport',
        id,
        timestamp,
        ...item
      }),
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }

    const media = await getMediaList();
    return {
      ...(data as UsageReportItem),
      mediaTitle: media.find((m) => m.id === newItem.mediaId)?.mediaTitle || 'ไม่พบสื่อการสอนในระบบ',
    };
  } catch (error) {
    console.error('Google Workspace GAS Error (addUsageReport), falling back to mock database:', error);
    const data = readMockData();
    data.reports.unshift(newItem);
    writeMockData(data);
    const mediaItem = data.media.find(m => m.id === newItem.mediaId);
    return {
      ...newItem,
      mediaTitle: mediaItem?.mediaTitle || 'ไม่พบสื่อการสอนในระบบ'
    };
  }
}

// 5. Upload File (returns web link or mock uploaded url)
export async function uploadFile(fileBuffer: Buffer, fileName: string, mimeType: string): Promise<string> {
  const url = getAppsScriptUrl();
  if (!url) {
    console.log('Using Local Fallback: Saving file to public/uploads');
    initMockStorage();
    const safeFileName = `${Date.now()}-${fileName.replace(/\s+/g, '_')}`;
    const filePath = path.join(UPLOAD_DIR, safeFileName);
    
    fs.writeFileSync(filePath, fileBuffer);
    return `/uploads/${safeFileName}`;
  }

  try {
    const base64Data = fileBuffer.toString('base64');
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        action: 'uploadFile',
        fileData: base64Data,
        fileName,
        fileMimeType: mimeType,
      }),
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }

    return data.fileUrl || '';
  } catch (error) {
    console.error('Google Workspace GAS Error (uploadFile), falling back to local file:', error);
    initMockStorage();
    const safeFileName = `${Date.now()}-${fileName.replace(/\s+/g, '_')}`;
    const filePath = path.join(UPLOAD_DIR, safeFileName);
    fs.writeFileSync(filePath, fileBuffer);
    return `/uploads/${safeFileName}`;
  }
}
