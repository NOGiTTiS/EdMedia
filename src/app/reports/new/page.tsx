import { Suspense } from 'react';
import ReportFormClient from '@/components/ReportFormClient';
import { getMediaList } from '@/lib/google';
import { Loader2 } from 'lucide-react';

// Force dynamic rendering to ensure sheet data is always fetched fresh
export const dynamic = 'force-dynamic';

export default async function NewReportPage() {
  // Fetch media items for the selector
  const mediaList = await getMediaList();

  return (
    <Suspense 
      fallback={
        <div className="flex h-64 items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
            <p className="text-xs text-gray-400">กำลังโหลดระบบฟอร์มรายงาน...</p>
          </div>
        </div>
      }
    >
      <ReportFormClient mediaList={mediaList} />
    </Suspense>
  );
}
