import { NextRequest, NextResponse } from 'next/server';
import { getUsageReports, addUsageReport, uploadFile } from '@/lib/google';

export async function GET() {
  try {
    const list = await getUsageReports();
    return NextResponse.json(list);
  } catch (error: any) {
    console.error('API Error in GET /api/reports:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const mediaId = formData.get('mediaId') as string;
    const academicYear = formData.get('academicYear') as string;
    const semester = formData.get('semester') as string;
    const teacherName = formData.get('teacherName') as string;
    const usageDate = formData.get('usageDate') as string;
    const studentCount = Number(formData.get('studentCount')) || 0;
    const usageDetails = formData.get('usageDetails') as string;
    const feedback = formData.get('feedback') as string || '';
    
    // File upload handling
    const file = formData.get('file') as File | null;
    let reportFileUrl = formData.get('reportFileUrl') as string || '';

    if (!mediaId || !academicYear || !semester || !teacherName || !usageDate || !studentCount || !usageDetails) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' }, { status: 400 });
    }

    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      reportFileUrl = await uploadFile(buffer, file.name, file.type);
    }

    const newItem = await addUsageReport({
      mediaId,
      academicYear,
      semester,
      teacherName,
      usageDate,
      studentCount,
      usageDetails,
      feedback,
      reportFileUrl
    });

    return NextResponse.json(newItem, { status: 201 });
  } catch (error: any) {
    console.error('API Error in POST /api/reports:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
