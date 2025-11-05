
'use client';

import UnifiedUpload from '@/components/upload/UnifiedUpload';
import { DocumentMetadata } from '@/lib/storage-client';

interface UploadAreaProps {
  folder?: string;
  onUploadComplete?: (document: DocumentMetadata) => void;
}

export default function UploadArea({ folder, onUploadComplete }: UploadAreaProps) {
  return (
    <UnifiedUpload
      type="document"
      folder={folder}
      onUploadComplete={onUploadComplete}
      maxSize={50}
      acceptedTypes={['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png', '.txt', '.csv']}
    />
  );
}
