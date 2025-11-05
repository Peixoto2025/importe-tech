
'use client';

import { useState } from 'react';

interface Email {
  id: string;
  from: string;
  subject: string;
  message: string;
  timestamp: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  read: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'client' | 'consultor';
  message: string;
  timestamp: string;
  clientName: string;
}

interface ChatConversation {
  id: string;
  clientName: string;
  clientAvatar: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  status: 'active' | 'waiting' | 'closed';
  messages: ChatMessage[];
}

export default function ChatConsultoresPage() {
  const [activeTab, setActiveTab] = useState<'emails' | 'chat'>('emails');
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [consultorStatus, setConsultorStatus] = useState<'online' | 'offline'>('online');
  const [newMessage, setNewMessage] = useState('');

  const [emails] = useState<Email[]>([
    {
      id: '1',
      from: 'joao.silva@empresa.com',
      subject: 'Dúvida sobre processo de importação',
      message: 'Olá, estou com dificuldades para entender o processo de cálculo dos impostos de importação. Vocês poderiam me ajudar?',
      timestamp: '2024-01-15 14:30',
      priority: 'high',
      read: false
    },
    {
      id: '2',
      from: 'maria.santos@comercial.com',
      subject: 'Solicitação de suporte técnico',
      message: 'Preciso de ajuda com a plataforma. Não estou conseguindo fazer upload dos documentos na nova solicitação.',
      timestamp: '2024-01-15 13:15',
      priority: 'urgent',
      read: false
    },
    {
      id: '3',
      from: 'pedro.costa@importadora.com',
      subject: 'Informações sobre NCM',
      message: 'Gostaria de saber como posso encontrar o NCM correto para um produto específico.',
      timestamp: '2024-01-15 11:45',
      priority: 'normal',
      read: true
    }
  ]);

  const [chatConversations] = useState<ChatConversation[]>([
    {
      id: '1',
      clientName: 'Ana Rodrigues',
      clientAvatar: 'https://readdy.ai/api/search-image?query=professional%20business%20woman%20client%20friendly%20corporate%20headshot%20clean%20background%20modern%20style&width=40&height=40&seq=client1&orientation=squarish',
      lastMessage: 'Obrigada pela ajuda!',
      lastMessageTime: '14:35',
      unreadCount: 0,
      status: 'active',
      messages: [
        {
          id: '1',
          sender: 'client',
          message: 'Olá, preciso de ajuda com uma importação.',
          timestamp: '14:30',
          clientName: 'Ana Rodrigues'
        },
        {
          id: '2',
          sender: 'consultor',
          message: 'Olá Ana! Claro, posso ajudá-la. Qual é sua dúvida específica?',
          timestamp: '14:31',
          clientName: 'Ana Rodrigues'
        },
        {
          id: '3',
          sender: 'client',
          message: 'Obrigada pela ajuda!',
          timestamp: '14:35',
          clientName: 'Ana Rodrigues'
        }
      ]
    },
    {
      id: '2',
      clientName: 'Carlos Mendes',
      clientAvatar: 'https://readdy.ai/api/search-image?query=professional%20business%20man%20client%20corporate%20headshot%20clean%20background%20modern%20executive%20style&width=40&height=40&seq=client2&orientation=squarish',
      lastMessage: 'Aguardando resposta sobre os documentos...',
      lastMessageTime: '13:20',
      unreadCount: 2,
      status: 'waiting',
      messages: [
        {
          id: '1',
          sender: 'client',
          message: 'Preciso saber quais documentos são necessários para importar eletrônicos.',
          timestamp: '13:15',
          clientName: 'Carlos Mendes'
        },
        {
          id: '2',
          sender: 'client',
          message: 'Aguardando resposta sobre os documentos...',
          timestamp: '13:20',
          clientName: 'Carlos Mendes'
        }
      ]
    }
  ]);

  const unreadEmailsCount = emails.filter(email => !email.read).length;
  const activeChatsCount = chatConversations.filter(chat => chat.status === 'active').length;
  const waitingResponseCount = chatConversations.filter(chat => chat.unreadCount > 0).length;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'normal': return 'text-blue-600 bg-blue-50';
      case 'low': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'Urgente';
      case 'high': return 'Alta';
      case 'normal': return 'Normal';
      case 'low': return 'Baixa';
      default: return 'Normal';
    }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedChat) return;
    
    // Implementar envio de mensagem real
    const message = {
      id: Date.now(),
      text: newMessage,
      sender: 'admin',
      timestamp: new Date().toISOString()
    };
    
    setNewMessage('');
  };

  const selectedEmailData = emails.find(email => email.id === selectedEmail);
  const selectedChatData = chatConversations.find(chat => chat.id === selectedChat);

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Chat com Consultores</h1>
            <p className="text-gray-600">Gerencie comunicações com clientes via email e chat ao vivo</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Status:</span>
              <select
                value={consultorStatus}
                onChange={(e) => setConsultorStatus(e.target.value as 'online' | 'offline')}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="online">🟢 Online</option>
                <option value="offline">🔴 Offline</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Emails Não Lidos</p>
              <p className="text-2xl font-bold text-red-600">{unreadEmailsCount}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="ri-mail-unread-line text-red-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Chats Ativos</p>
              <p className="text-2xl font-bold text-green-600">{activeChatsCount}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-chat-3-line text-green-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Aguardando Resposta</p>
              <p className="text-2xl font-bold text-orange-600">{waitingResponseCount}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-orange-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('emails')}
              className={`py-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'emails'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <i className="ri-mail-line mr-2"></i>
              Emails ({unreadEmailsCount} não lidos)
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`py-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'chat'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <i className="ri-chat-3-line mr-2"></i>
              Chat ao Vivo ({activeChatsCount} ativos)
            </button>
          </nav>
        </div>

        <div className="flex h-[600px]">
          {/* Emails Tab */}
          {activeTab === 'emails' && (
            <>
              {/* Email List */}
              <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Caixa de Entrada</h3>
                  <div className="space-y-2">
                    {emails.map((email) => (
                      <div
                        key={email.id}
                        onClick={() => setSelectedEmail(email.id)}
                        className={`p-4 rounded-lg cursor-pointer transition-colors ${
                          selectedEmail === email.id
                            ? 'bg-blue-50 border border-blue-200'
                            : 'hover:bg-gray-50 border border-transparent'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            {!email.read && (
                              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            )}
                            <span className={`text-sm font-medium ${!email.read ? 'text-gray-900' : 'text-gray-600'}`}>
                              {email.from}
                            </span>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(email.priority)}`}>
                            {getPriorityLabel(email.priority)}
                          </span>
                        </div>
                        <h4 className={`text-sm mb-1 ${!email.read ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                          {email.subject}
                        </h4>
                        <p className="text-xs text-gray-500 truncate">{email.message}</p>
                        <p className="text-xs text-gray-400 mt-2">{email.timestamp}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Email Detail */}
              <div className="flex-1 p-6">
                {selectedEmailData ? (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">{selectedEmailData.subject}</h2>
                        <p className="text-sm text-gray-600">De: {selectedEmailData.from}</p>
                        <p className="text-sm text-gray-500">{selectedEmailData.timestamp}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm ${getPriorityColor(selectedEmailData.priority)}`}>
                        {getPriorityLabel(selectedEmailData.priority)}
                      </span>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg mb-6">
                      <p className="text-gray-800">{selectedEmailData.message}</p>
                    </div>

                    <div className="border-t border-gray-200 pt-6">
                      <h3 className="font-semibold text-gray-900 mb-4">Responder</h3>
                      <textarea
                        rows={6}
                        placeholder="Digite sua resposta..."
                        className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <div className="flex justify-end space-x-3 mt-4">
                        <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                          Marcar como Lido
                        </button>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          Enviar Resposta
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <i className="ri-mail-line text-4xl text-gray-400 mb-4"></i>
                      <p className="text-gray-600">Selecione um email para visualizar</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <>
              {/* Chat List */}
              <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Conversas Ativas</h3>
                  <div className="space-y-2">
                    {chatConversations.map((chat) => (
                      <div
                        key={chat.id}
                        onClick={() => setSelectedChat(chat.id)}
                        className={`p-4 rounded-lg cursor-pointer transition-colors ${
                          selectedChat === chat.id
                            ? 'bg-green-50 border border-green-200'
                            : 'hover:bg-gray-50 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center space-x-3 mb-2">
                          <img
                            src={chat.clientAvatar}
                            alt={chat.clientName}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium text-gray-900">{chat.clientName}</h4>
                              {chat.unreadCount > 0 && (
                                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                                  {chat.unreadCount}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 truncate">{chat.lastMessage}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-400">{chat.lastMessageTime}</span>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            chat.status === 'active' ? 'bg-green-100 text-green-800' :
                            chat.status === 'waiting' ? 'bg-orange-100 text-orange-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {chat.status === 'active' ? 'Ativo' :
                             chat.status === 'waiting' ? 'Aguardando' : 'Fechado'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chat Detail */}
              <div className="flex-1 flex flex-col">
                {selectedChatData ? (
                  <>
                    {/* Chat Header */}
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center space-x-3">
                        <img
                          src={selectedChatData.clientAvatar}
                          alt={selectedChatData.clientName}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <h3 className="font-semibold text-gray-900">{selectedChatData.clientName}</h3>
                          <p className="text-sm text-green-600">Online</p>
                        </div>
                      </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {selectedChatData.messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.sender === 'consultor' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                              message.sender === 'consultor'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <p className="text-sm">{message.message}</p>
                            <p className={`text-xs mt-1 ${
                              message.sender === 'consultor' ? 'text-blue-100' : 'text-gray-500'
                            }`}>
                              {message.timestamp}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Message Input */}
                    <div className="p-4 border-t border-gray-200">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder="Digite sua mensagem..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(selectedChatData.id)}
                        />
                        <button
                          onClick={() => handleSendMessage(selectedChatData.id)}
                          disabled={!newMessage.trim()}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <i className="ri-send-plane-line"></i>
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <i className="ri-chat-3-line text-4xl text-gray-400 mb-4"></i>
                      <p className="text-gray-600">Selecione uma conversa para visualizar</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
