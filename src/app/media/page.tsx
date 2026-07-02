import MediaClient from '@/components/MediaClient';
import { getMediaList, getUsageReports } from '@/lib/google';

// Force dynamic rendering to ensure sheet data is always fetched fresh
export const dynamic = 'force-dynamic';

export default async function MediaPage() {
  // Fetch media items and usage reports concurrently
  const [mediaList, usageReports] = await Promise.all([
    getMediaList(),
    getUsageReports(),
  ]);

  return (
    <MediaClient 
      initialMediaList={mediaList} 
      initialUsageReports={usageReports} 
    />
  );
}
