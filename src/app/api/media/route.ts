import { NextRequest, NextResponse } from 'next/server';
import { getMediaList, addMedia, uploadFile } from '@/lib/google';

export async function GET() {
  try {
    const list = await getMediaList();
    return NextResponse.json(list);
  } catch (error: any) {
    console.error('API Error in GET /api/media:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const academicYear = formData.get('academicYear') as string;
    const semester = formData.get('semester') as string;
    const teacherName = formData.get('teacherName') as string;
    const learningGroup = formData.get('learningGroup') as string;
    const mediaTitle = formData.get('mediaTitle') as string;
    const category = formData.get('category') as string;
    const description = formData.get('description') as string;
    const tags = formData.get('tags') as string || '';
    
    // File upload handling
    const file = formData.get('file') as File | null;
    let fileUrl = formData.get('fileUrl') as string || '';

    if (!academicYear || !semester || !teacherName || !learningGroup || !mediaTitle || !category) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' }, { status: 400 });
    }

    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      fileUrl = await uploadFile(buffer, file.name, file.type);
    }

    const newItem = await addMedia({
      academicYear,
      semester,
      teacherName,
      learningGroup,
      mediaTitle,
      category,
      description,
      fileUrl,
      tags
    });

    return NextResponse.json(newItem, { status: 201 });
  } catch (error: any) {
    console.error('API Error in POST /api/media:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
