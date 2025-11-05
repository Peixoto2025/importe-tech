
'use client';

import { useState } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';

interface Message {
  id: string;
  content: string;
  timestamp: string;
  sender: {
    name: string;
    type: 'client' | 'manager' | 'system';
  };
  attachments?: {
    name: string;
    type: string;
    size: string;
  }[];
}

interface OrderChatProps {
  orderId: string;
}

export default function OrderChat({ orderId }: OrderChatProps) {
  const [messages] = useState<Message[]>([
    {
      id: '1',
      content: 'Olá! Gostaria de saber se é possível incluir certificação CE nos produtos.',
      timestamp: '2024-01-12 14:30',
      sender: { name: 'João Silva', type: 'client' }
    },
    {
      id: '2',
      content: 'Olá João! Sim, podemos incluir a certificação CE. Isso adicionará cerca de $2 por unidade ao custo. Você gostaria de prosseguir?',
      timestamp: '2024-01-12 15:15',
      sender: { name: 'Maria Santos', type: 'manager' }
    },
    {
      id: '3',
      content: 'Perfeito! Pode incluir. Também anexei algumas imagens de referência.',
      timestamp: '2024-01-12 16:45',
      sender: { name: 'João Silva', type: 'client' },
      attachments: [
        { name: 'referencia1.jpg', type: 'image', size: '2.3 MB' },
        { name: 'especificacoes.pdf', type: 'pdf', size: '890 KB' }
      ]
    }
  ]);

  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    // Aqui enviaria a mensagem
    console.log('Enviando mensagem:', newMessage);
    setNewMessage('');
  };

  const getSenderStyle = (type: string) => {
    switch (type) {
      case 'client': return 'bg-blue-100 text-blue-900';
      case 'manager': return 'bg-green-100 text-green-900';
      default: return 'bg-gray-100 text-gray-900';
    }
  };

  return (
    <Card>
      <div className="space-y-4 max-h-96 overflow-y-auto mb-6">
        {messages.map((message) => (
          <div key={message.id} className="flex flex-col space-y-2">
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 text-xs rounded-full ${getSenderStyle(message.sender.type)}`}>
                {message.sender.name}
              </span>
              <span className="text-xs text-gray-500">{message.timestamp}</span>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm text-gray-900">{message.content}</p>
              
              {message.attachments && (
                <div className="mt-3 space-y-2">
                  {message.attachments.map((attachment, index) => (
                    <div key={index} className="flex items-center space-x-2 p-2 bg-white rounded border">
                      <i className={`${
                        attachment.type === 'image' ? 'ri-image-line text-blue-600' :
                        attachment.type === 'pdf' ? 'ri-file-pdf-line text-red-600' :
                        'ri-file-line text-gray-600'
                      }`}></i>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{attachment.name}</p>
                        <p className="text-xs text-gray-500">{attachment.size}</p>
                      </div>
                      <Button size="sm" variant="outline">
                        <i className="ri-download-line"></i>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSendMessage} className="border-t pt-4">
        <div className="flex space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Digite sua mensagem..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button size="sm" variant="outline" type="button">
            <i className="ri-attachment-line"></i>
          </Button>
          <Button type="submit" disabled={!newMessage.trim()}>
            <i className="ri-send-plane-line"></i>
          </Button>
        </div>
      </form>
    </Card>
  );
}
