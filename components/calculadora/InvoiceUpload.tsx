
'use client';

import UnifiedUpload from '@/components/upload/UnifiedUpload';

interface InvoiceUploadProps {
  onDataExtracted: (data: any) => void;
  form?: any;
  setForm?: (data: any) => void;
}

export default function InvoiceUpload({ onDataExtracted, form, setForm }: InvoiceUploadProps) {
  return (
    <UnifiedUpload
      type="invoice"
      onDataExtracted={onDataExtracted}
      form={form}
      setForm={setForm}
      maxSize={10}
      acceptedTypes={['.pdf', '.docx', '.xlsx', '.xls', '.txt']}
    />
  );
}
