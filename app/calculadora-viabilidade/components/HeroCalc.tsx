
'use client';

import { useState } from 'react';
import UploadPlanilhaModal from '@/components/UploadPlanilhaModal';

export default function HeroCalc() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  return (
    <section className="relative bg-gradient-to-br from-blue-50 to-indigo-100 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Calculadora de Viabilidade
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Analise a viabilidade comercial das suas importações com cálculos precisos de impostos, custos e margens
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <i className="ri-upload-line mr-2"></i>
              Importar Planilha
            </button>
            
            <a
              href="/docs"
              className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 px-6 py-3 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <i className="ri-book-line mr-2"></i>
              Guia Rápido
            </a>
            
            <a
              href="/documents"
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <i className="ri-file-list-line mr-2"></i>
              Ver Arquivos
            </a>
          </div>
        </div>
      </div>

      <UploadPlanilhaModal 
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />
    </section>
  );
}
