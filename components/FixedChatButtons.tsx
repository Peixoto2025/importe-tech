
'use client';

import { useState } from 'react';
import ChatIA from './ChatIA';
import ConsultorContactModal from './ConsultorContactModal';

interface FixedChatButtonsProps {
  user?: {
    name: string;
    plan: string;
    type: 'client' | 'manager' | 'admin';
  } | null;
}

export default function FixedChatButtons({ user }: FixedChatButtonsProps) {
  const [isChatIAOpen, setIsChatIAOpen] = useState(false);
  const [showConsultorModal, setShowConsultorModal] = useState(false);

  return (
    <>
      {/* Fixed Chat Buttons - Sempre visíveis no canto inferior direito */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3">
        {/* Falar com Consultor - Modal Completo */}
        <button
          onClick={() => setShowConsultorModal(true)}
          className="flex items-center space-x-2 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg transition-all transform hover:scale-105 group"
          title="Chat com Consultores"
        >
          <i className="ri-whatsapp-line text-lg"></i>
          <span className="hidden group-hover:inline-block whitespace-nowrap text-sm font-medium">
            Consultores
          </span>
        </button>

        {/* Xin Guiling AI */}
        <button
          onClick={() => setIsChatIAOpen(true)}
          className="flex items-center space-x-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white rounded-full shadow-lg transition-all transform hover:scale-105 group"
          title="Xin Guiling AI - Assistente de Importação"
        >
          <i className="ri-robot-line text-lg"></i>
          <span className="hidden group-hover:inline-block whitespace-nowrap text-sm font-medium">
            Xin Guiling AI
          </span>
        </button>
      </div>

      {/* Chat IA Modal */}
      <ChatIA 
        isOpen={isChatIAOpen} 
        onClose={() => setIsChatIAOpen(false)} 
        userId={user?.name || 'guest'} 
      />

      {/* Consultor Contact Modal */}
      <ConsultorContactModal
        isOpen={showConsultorModal}
        onClose={() => setShowConsultorModal(false)}
      />
    </>
  );
}
