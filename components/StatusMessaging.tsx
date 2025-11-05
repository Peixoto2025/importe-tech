'use client';

import { useState, useEffect } from 'react';
import Card from './ui/Card';
import Button from './ui/Button';

interface StatusMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'update';
  title: string;
  message: string;
  timestamp: string;
  canReply: boolean;
  replies?: StatusReply[];
  isRead: boolean;
}

interface StatusReply {
  id: string;
  sender: 'client' | 'admin';
  message: string;
  timestamp: string;
  isRead: boolean;
}

interface StatusMessagingProps {
  accountStatus: 'pending' | 'under_review' | 'approved' | 'rejected';
}

export default function StatusMessaging({ accountStatus }: StatusMessagingProps) {
  const [messages, setMessages] = useState<StatusMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Simular mensagens baseadas no status da conta
  useEffect(() => {
    const mockMessages: StatusMessage[] = [
      {
        id: '1',
        type: 'info',
        title: 'Documentação Recebida',
        message: 'Recebemos sua documentação para análise. Nossa equipe está revisando os documentos enviados. O processo pode levar até 2 dias úteis.',
        timestamp: '2024-01-15 14:30',
        canReply: true,
        isRead: true,
        replies: [
          {
            id: 'r1',
            sender: 'client',
            message: 'Obrigado! Gostaria de saber se posso enviar documentos adicionais se necessário.',
            timestamp: '2024-01-15 15:45',
            isRead: true
          },
          {
            id: 'r2',
            sender: 'admin',
            message: 'Sim, pode enviar documentos adicionais a qualquer momento. Se precisarmos de algo específico, entraremos em contato.',
            timestamp: '2024-01-15 16:20',
            isRead: true
          }
        ]
      },
      {
        id: '2',
        type: 'warning',
        title: 'Documento Pendente',
        message: 'Identificamos que o Contrato Social enviado está com data superior a 90 dias. Por favor, envie uma versão mais recente para continuarmos a análise.',
        timestamp: '2024-01-16 09:15',
        canReply: true,
        isRead: false,
        replies: []
      },
      {
        id: '3',
        type: 'update',
        title: 'Análise em Andamento',
        message: 'Sua documentação está sendo analisada por nossa equipe de compliance. Estamos verificando todos os documentos e dados fornecidos.',
        timestamp: '2024-01-16 11:30',
        canReply: true,
        isRead: false,
        replies: []
      }
    ];

    setMessages(mockMessages);
    setUnreadCount(mockMessages.filter(m => !m.isRead).length);
  }, [accountStatus]);

  const markAsRead = (messageId: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? { ...msg, isRead: true }
        : msg
    ));
    
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const sendReply = (messageId: string) => {
    if (!replyText.trim()) return;

    const newReply: StatusReply = {
      id: Date.now().toString(),
      sender: 'client',
      message: replyText,
      timestamp: new Date().toLocaleString('pt-BR'),
      isRead: true
    };

    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? { 
            ...msg, 
            replies: [...(msg.replies || []), newReply]
          }
        : msg
    ));

    setReplyText('');

    // Simular resposta automática do sistema
    setTimeout(() => {
      const autoReply: StatusReply = {
        id: (Date.now() + 1).toString(),
        sender: 'admin',
        message: 'Recebemos sua mensagem. Nossa equipe analisará e responderá em breve.',
        timestamp: new Date().toLocaleString('pt-BR'),
        isRead: true
      };

      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? { 
              ...msg, 
              replies: [...(msg.replies || []), autoReply]
            }
          : msg
      ));
    }, 2000);
  };

  const getMessageIcon = (type: string) => {
    switch (type) {
      case 'success': return 'ri-check-circle-line text-green-500';
      case 'warning': return 'ri-alert-line text-yellow-500';
      case 'error': return 'ri-error-warning-line text-red-500';
      case 'update': return 'ri-refresh-line text-blue-500';
      default: return 'ri-information-line text-blue-500';
    }
  };

  const getMessageBorderColor = (type: string) => {
    switch (type) {
      case 'success': return 'border-l-green-500';
      case 'warning': return 'border-l-yellow-500';
      case 'error': return 'border-l-red-500';
      case 'update': return 'border-l-blue-500';
      default: return 'border-l-blue-500';
    }
  };

  const unreadMessages = messages.filter(m => !m.isRead);

  return (
    <Card className="border-l-4 border-l-purple-500">
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <i className="ri-message-3-line text-purple-500 text-xl"></i>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Status da Conta
              </h3>
              <p className="text-sm text-gray-600">
                Acompanhe atualizações sobre seu processo de aprovação
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {unreadCount} nova{unreadCount > 1 ? 's' : ''}
              </span>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? (
                <>
                  <i className="ri-arrow-up-line mr-2"></i>
                  Recolher
                </>
              ) : (
                <>
                  <i className="ri-arrow-down-line mr-2"></i>
                  Ver Mensagens ({messages.length})
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mensagens não lidas em destaque */}
      {!isExpanded && unreadMessages.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            Mensagens Recentes ({unreadMessages.length})
          </h4>
          <div className="space-y-2">
            {unreadMessages.slice(0, 2).map((message) => (
              <div
                key={message.id}
                className={`p-3 border-l-4 ${getMessageBorderColor(message.type)} bg-gray-50 rounded-r-lg cursor-pointer hover:bg-blue-50 transition-colors`}
                onClick={() => {
                  markAsRead(message.id);
                  setIsExpanded(true);
                  setSelectedMessage(message.id);
                }}
              >
                <div className="flex items-start space-x-2">
                  <i className={`${getMessageIcon(message.type)} text-lg mt-0.5`}></i>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm">{message.title}</p>
                    <p className="text-xs text-gray-600 truncate">{message.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{message.timestamp}</p>
                  </div>
                  {!message.isRead && (
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {unreadMessages.length > 2 && (
            <button
              onClick={() => setIsExpanded(true)}
              className="text-sm text-blue-600 hover:text-blue-700 mt-2"
            >
              Ver mais {unreadMessages.length - 2} mensagens
            </button>
          )}
        </div>
      )}

      {/* Lista completa de mensagens */}
      {isExpanded && (
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`border-l-4 ${getMessageBorderColor(message.type)} bg-white rounded-r-lg transition-all ${
                selectedMessage === message.id ? 'ring-2 ring-blue-200' : ''
              }`}
            >
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <i className={`${getMessageIcon(message.type)} text-xl mt-0.5`}></i>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900">{message.title}</h4>
                        {!message.isRead && (
                          <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                        )}
                      </div>
                      <p className="text-gray-700 mt-1 text-sm leading-relaxed">{message.message}</p>
                      <p className="text-xs text-gray-500 mt-2">{message.timestamp}</p>
                    </div>
                  </div>
                  
                  {!message.isRead && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => markAsRead(message.id)}
                      className="ml-2"
                    >
                      Marcar como lida
                    </Button>
                  )}
                </div>

                {/* Histórico de respostas */}
                {message.replies && message.replies.length > 0 && (
                  <div className="mt-4 pl-8 space-y-3 border-l-2 border-gray-100">
                    {message.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className={`p-3 rounded-lg ${
                          reply.sender === 'client' 
                            ? 'bg-blue-50 border border-blue-200 ml-4' 
                            : 'bg-gray-50 border border-gray-200 mr-4'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs font-medium ${
                            reply.sender === 'client' ? 'text-blue-700' : 'text-gray-700'
                          }`}>
                            {reply.sender === 'client' ? 'Você' : 'Suporte'}
                          </span>
                          <span className="text-xs text-gray-500">{reply.timestamp}</span>
                        </div>
                        <p className="text-sm text-gray-800">{reply.message}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Responder */}
                {message.canReply && (
                  <div className="mt-4 pl-8">
                    {selectedMessage === message.id ? (
                      <div className="space-y-3">
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Digite sua resposta ou pergunta..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                          rows={3}
                          maxLength={500}
                        />
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            {replyText.length}/500 caracteres
                          </span>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedMessage(null);
                                setReplyText('');
                              }}
                            >
                              Cancelar
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => sendReply(message.id)}
                              disabled={!replyText.trim()}
                            >
                              <i className="ri-send-plane-line mr-2"></i>
                              Enviar
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedMessage(message.id);
                          markAsRead(message.id);
                        }}
                        className="text-blue-600 border-blue-300 hover:bg-blue-50"
                      >
                        <i className="ri-reply-line mr-2"></i>
                        Responder / Comentar
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {messages.length === 0 && (
            <div className="text-center py-8">
              <i className="ri-message-3-line text-4xl text-gray-300 mb-4"></i>
              <h4 className="font-medium text-gray-500 mb-2">Nenhuma mensagem ainda</h4>
              <p className="text-sm text-gray-400">
                Você receberá atualizações sobre o processo de aprovação aqui
              </p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}