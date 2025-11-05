
'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface ChatMessage {
  id: number;
  text: string;
  sender: 'user' | 'admin' | 'ia';
  timestamp: string;
  type: 'message' | 'faq' | 'support';
}

interface ChatChannel {
  id: string;
  name: string;
  type: 'support' | 'ia' | 'consultores';
  unreadCount: number;
  lastMessage?: string;
}

export default function UnifiedChatSystem() {
  const [activeChannel, setActiveChannel] = useState<string>('support');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const channels: ChatChannel[] = [
    {
      id: 'support',
      name: 'Suporte Técnico',
      type: 'support',
      unreadCount: 3,
      lastMessage: 'Como posso ajudar com sua solicitação?'
    },
    {
      id: 'ia',
      name: 'Assistente IA',
      type: 'ia',
      unreadCount: 0,
      lastMessage: 'Pronto para responder suas dúvidas sobre comércio exterior'
    },
    {
      id: 'consultores',
      name: 'Consultores',
      type: 'consultores',
      unreadCount: 1,
      lastMessage: 'Especialista disponível para consultoria'
    }
  ];

  const mockMessages: Record<string, ChatMessage[]> = {
    support: [
      {
        id: 1,
        text: 'Olá! Como posso ajudar você hoje?',
        sender: 'admin',
        timestamp: new Date().toISOString(),
        type: 'message'
      },
      {
        id: 2,
        text: 'Estou com dúvidas sobre o cálculo de viabilidade',
        sender: 'user',
        timestamp: new Date().toISOString(),
        type: 'message'
      }
    ],
    ia: [
      {
        id: 1,
        text: 'Sou seu assistente especializado em comércio exterior. Posso ajudar com NCM, impostos, documentação e muito mais!',
        sender: 'ia',
        timestamp: new Date().toISOString(),
        type: 'message'
      }
    ],
    consultores: [
      {
        id: 1,
        text: 'Consultor especialista disponível para orientações personalizadas',
        sender: 'admin',
        timestamp: new Date().toISOString(),
        type: 'message'
      }
    ]
  };

  useEffect(() => {
    setMessages(mockMessages[activeChannel] || []);
  }, [activeChannel]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message: ChatMessage = {
      id: Date.now(),
      text: newMessage,
      sender: 'user',
      timestamp: new Date().toISOString(),
      type: 'message'
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');
    setIsTyping(true);

    // Simular resposta automática
    setTimeout(() => {
      const response: ChatMessage = {
        id: Date.now() + 1,
        text: getAutoResponse(activeChannel, newMessage),
        sender: activeChannel === 'ia' ? 'ia' : 'admin',
        timestamp: new Date().toISOString(),
        type: 'message'
      };
      setMessages(prev => [...prev, response]);
      setIsTyping(false);
    }, 1500);
  };

  const getAutoResponse = (channel: string, userMessage: string): string => {
    const responses = {
      support: 'Entendi sua solicitação. Vou encaminhar para nossa equipe técnica e retorno em breve.',
      ia: 'Baseado na sua pergunta, posso fornecer informações detalhadas. Precisa de mais algum esclarecimento?',
      consultores: 'Obrigado pelo contato. Um consultor especializado entrará em contato em até 2 horas úteis.'
    };
    return responses[channel as keyof typeof responses] || 'Mensagem recebida!';
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="flex h-[600px] bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Lista de Canais */}
      <div className="w-80 bg-gray-50 border-r border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Central de Comunicação</h3>
        </div>
        
        <div className="space-y-1 p-2">
          {channels.map((channel) => (
            <button
              key={channel.id}
              onClick={() => setActiveChannel(channel.id)}
              className={`w-full p-3 rounded-lg text-left transition-colors ${
                activeChannel === channel.id
                  ? 'bg-blue-100 border-l-4 border-blue-500'
                  : 'hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">{channel.name}</h4>
                  <p className="text-sm text-gray-500 truncate">{channel.lastMessage}</p>
                </div>
                {channel.unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                    {channel.unreadCount}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Área de Chat */}
      <div className="flex-1 flex flex-col">
        {/* Header do Chat */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">
                {channels.find(c => c.id === activeChannel)?.name}
              </h3>
              <p className="text-sm text-gray-500">
                {activeChannel === 'ia' ? 'IA sempre disponível' : 'Online agora'}
              </p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <i className="ri-phone-line w-4 h-4"></i>
              </Button>
              <Button variant="outline" size="sm">
                <i className="ri-video-line w-4 h-4"></i>
              </Button>
            </div>
          </div>
        </div>

        {/* Mensagens */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.sender === 'user'
                    ? 'bg-blue-500 text-white'
                    : message.sender === 'ia'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <p className="text-sm">{message.text}</p>
                <p className={`text-xs mt-1 ${
                  message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  {formatTime(message.timestamp)}
                </p>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input de Mensagem */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Digite sua mensagem..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Button onClick={handleSendMessage} className="whitespace-nowrap">
              <i className="ri-send-plane-line w-4 h-4"></i>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
