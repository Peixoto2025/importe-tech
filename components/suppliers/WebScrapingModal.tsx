
'use client';

import { useState } from 'react';

interface WebScrapingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExtract: (url: string) => Promise<void>;
  loading: boolean;
}

export default function WebScrapingModal({ isOpen, onClose, onExtract, loading }: WebScrapingModalProps) {
  const [url, setUrl] = useState('');
  
  const handleExtract = async () => {
    if (!url.trim()) {
      alert('Digite uma URL válida');
      return;
    }
    
    try {
      await onExtract(url);
      setUrl('');
    } catch (error) {
      console.error('Erro na extração:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Extrair Dados do Website
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                URL do Website ou Marketplace
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://exemplo.com ou https://alibaba.com/supplier/..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Tipos de URLs Suportadas:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Alibaba.com - Páginas de fornecedores</li>
                <li>• Made-in-China.com - Perfis de empresas</li>
                <li>• GlobalSources.com - Páginas de fornecedores</li>
                <li>• Websites corporativos oficiais</li>
                <li>• Outras plataformas B2B</li>
              </ul>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 whitespace-nowrap cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleExtract}
                disabled={loading || !url.trim()}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <i className="ri-loader-4-line animate-spin mr-2"></i>
                    Extraindo...
                  </>
                ) : (
                  <>
                    <i className="ri-download-line mr-2"></i>
                    Extrair Dados
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
