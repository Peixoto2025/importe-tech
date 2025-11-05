
'use client';

import UnifiedUpload from '@/components/upload/UnifiedUpload';

interface UploadPlanilhaModalProps {
  open: boolean;
  onClose: () => void;
  onUploaded?: (payload: { path: string; id: string }) => void;
}

export default function UploadPlanilhaModal({
  open,
  onClose,
  onUploaded
}: UploadPlanilhaModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Importar planilha</h3>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center"
          >
            <i className="ri-close-line text-lg text-slate-500"></i>
          </button>
        </div>

        {/* Upload Component */}
        <UnifiedUpload
          type="spreadsheet"
          folder="viabilidade"
          onUploadComplete={onUploaded}
          maxSize={10}
          acceptedTypes={['.csv', '.xlsx', '.xls']}
        />

        {/* Action Buttons */}
        <div className="flex justify-end mt-6">
          <button 
            onClick={onClose} 
            className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 whitespace-nowrap"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
