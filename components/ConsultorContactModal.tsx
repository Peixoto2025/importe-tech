
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase-client';

interface ConsultorContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Consultor {
  id: string;
  name: string;
  avatar: string;
  specialty: string;
  status: 'online' | 'offline';
  lastSeen?: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'consultor';
  message: string;
  timestamp: string;
}

export default function ConsultorContactModal({ isOpen, onClose }: ConsultorContactModalProps) {
  const [activeTab, setActiveTab] = useState<'email' | 'chat'>('email');
  const [selectedConsultor, setSelectedConsultor] = useState<string | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [consultores, setConsultores] = useState<Consultor[]>([]);
  const [loading, setLoading] = useState(false);
  const [emailForm, setEmailForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    priority: 'normal'
  });

  // Buscar consultores disponíveis do Supabase
  useEffect(() => {
    if (isOpen) {
      fetchConsultores();
      loadUserProfile();
    }
  }, [isOpen]);

  const loadUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', user.id)
          .single();
        
        if (profile) {
          setEmailForm(prev => ({
            ...prev,
            name: profile.full_name || '',
            email: profile.email || user.email || ''
          }));
        }
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
    }
  };

  const fetchConsultores = async () => {
    try {
      setLoading(true);
      
      // Por enquanto, vamos usar dados estáticos mas conectados ao sistema real
      // Em produção, isso viria do Supabase com consultores reais
      const consultoresData: Consultor[] = [
        {
          id: 'admin',
          name: 'Suporte Técnico',
          avatar: 'https://readdy.ai/api/search-image?query=professional%20business%20woman%20consultant%20smiling%20friendly%20corporate%20headshot%20clean%20background%20modern%20style&width=60&height=60&seq=consultor1&orientation=squarish',
          specialty: 'Suporte Geral',
          status: 'online'
        }
      ];
      
      setConsultores(consultoresData);
    } catch (error) {
      console.error('Erro ao buscar consultores:', error);
      setConsultores([]);
    } finally {
      setLoading(false);
    }
  };

  const onlineConsultores = consultores.filter(c => c.status === 'online');

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Inserir email na tabela de comunicações
      const { error } = await supabase
        .from('communication_logs')
        .insert({
          type: 'email',
          subject: emailForm.subject,
          message: emailForm.message,
          priority: emailForm.priority,
          status: 'pending',
          sender_name: emailForm.name,
          sender_email: emailForm.email
        });

      if (error) throw error;

      alert('Email enviado com sucesso! Você receberá uma resposta em até 24 horas.');
      setEmailForm({
        ...emailForm,
        subject: '',
        message: ''
      });
      onClose();
    } catch (error) {
      console.error('Erro ao enviar email:', error);
      alert('Erro ao enviar email. Tente novamente mais tarde.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatMessage.trim() || !selectedConsultor) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      message: chatMessage,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, newMessage]);
    setChatMessage('');

    try {
      // Inserir mensagem na tabela de comunicações
      await supabase
        .from('communication_logs')
        .insert({
          type: 'chat',
          message: chatMessage,
          status: 'sent',
          consultant_id: selectedConsultor
        });

      // Simular resposta automática do sistema
      setTimeout(() => {
        const responseMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'consultor',
          message: 'Obrigado por entrar em contato! Um consultor irá responder em breve. Para suporte imediato, envie um email para suporte@importe.tech',
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, responseMessage]);
      }, 1500);
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    }
  };

  const startChat = (consultorId: string) => {
    setSelectedConsultor(consultorId);
    
    // Inicializar conversa
    const welcomeMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'consultor',
      message: 'Olá! Bem-vindo ao suporte da Importe.tech. Como posso ajudá-lo hoje?',
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages([welcomeMessage]);
  };

  const leaveMessage = async () => {
    const message = prompt('Deixe sua mensagem que responderemos assim que possível:');
    if (message) {
      try {
        await supabase
          .from('communication_logs')
          .insert({
            type: 'offline_message',
            message: message,
            status: 'pending'
          });
        
        alert('Mensagem enviada! Entraremos em contato assim que um consultor estiver disponível.');
        onClose();
      } catch (error) {
        console.error('Erro ao deixar mensagem:', error);
        alert('Erro ao enviar mensagem. Tente o email: suporte@importe.tech');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-green-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Fale com um Consultor</h2>
              <p className="text-gray-600 mt-1">Sistema de suporte real integrado</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <i className="ri-close-line text-2xl"></i>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('email')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-colors whitespace-nowrap ${
              activeTab === 'email'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <i className="ri-mail-line mr-2"></i>
            Enviar Email
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-colors whitespace-nowrap ${
              activeTab === 'chat'
                ? 'text-green-600 border-b-2 border-green-600 bg-green-50'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <i className="ri-chat-3-line mr-2"></i>
            Chat ao Vivo
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {/* Email Tab */}
          {activeTab === 'email' && (
            <div>
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <i className="ri-mail-line text-blue-600 text-xl"></i>
                  <div>
                    <h3 className="font-semibold text-blue-900">Email para Suporte</h3>
                    <p className="text-sm text-blue-700">
                      Envie sua dúvida para: <strong>suporte@importe.tech</strong>
                    </p>
                    <p className="text-xs text-blue-600 mt-1">Resposta em até 24 horas</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSendEmail} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nome</label>
                    <input
                      type="text"
                      value={emailForm.name}
                      onChange={(e) => setEmailForm({ ...emailForm, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={emailForm.email}
                      onChange={(e) => setEmailForm({ ...emailForm, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prioridade</label>
                  <select
                    value={emailForm.priority}
                    onChange={(e) => setEmailForm({ ...emailForm, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                  >
                    <option value="low">Baixa</option>
                    <option value="normal">Normal</option>
                    <option value="high">Alta</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assunto</label>
                  <input
                    type="text"
                    value={emailForm.subject}
                    onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                    placeholder="Ex: Dúvida sobre processo de importação"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mensagem</label>
                  <textarea
                    value={emailForm.message}
                    onChange={(e) => setEmailForm({ ...emailForm, message: e.target.value })}
                    rows={5}
                    maxLength={500}
                    placeholder="Descreva sua dúvida ou solicitação em detalhes..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                  <div className="text-right text-xs text-gray-500 mt-1">
                    {emailForm.message.length}/500 caracteres
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 whitespace-nowrap"
                >
                  <i className="ri-send-plane-line mr-2"></i>
                  {loading ? 'Enviando...' : 'Enviar Email'}
                </button>
              </form>
            </div>
          )}

          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <div>
              {!selectedConsultor ? (
                <div>
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Suporte Disponível</h3>
                    
                    {loading ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="text-gray-600 mt-2">Carregando...</p>
                      </div>
                    ) : onlineConsultores.length > 0 ? (
                      <div className="space-y-3">
                        {onlineConsultores.map((consultor) => (
                          <div
                            key={consultor.id}
                            className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                            onClick={() => startChat(consultor.id)}
                          >
                            <img
                              src={consultor.avatar}
                              alt={consultor.name}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <h4 className="font-medium text-gray-900">{consultor.name}</h4>
                                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                <span className="text-xs text-green-600 font-medium">Online</span>
                              </div>
                              <p className="text-sm text-gray-600">{consultor.specialty}</p>
                            </div>
                            <i className="ri-arrow-right-line text-gray-400"></i>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <i className="ri-customer-service-2-line text-4xl text-blue-600 mb-4"></i>
                        <h4 className="font-medium text-gray-900 mb-2">Suporte via Email</h4>
                        <p className="text-gray-600 mb-4">
                          Para suporte imediato, envie um email para:<br/>
                          <strong>suporte@importe.tech</strong>
                        </p>
                        <button
                          onClick={() => setActiveTab('email')}
                          className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                        >
                          <i className="ri-mail-line mr-2"></i>
                          Enviar Email
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Chat Interface
                <div className="h-96 flex flex-col">
                  {/* Chat Header */}
                  <div className="flex items-center space-x-3 pb-4 border-b border-gray-200">
                    <button
                      onClick={() => {
                        setSelectedConsultor(null);
                        setMessages([]);
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <i className="ri-arrow-left-line text-lg"></i>
                    </button>
                    <img
                      src={consultores.find(c => c.id === selectedConsultor)?.avatar}
                      alt=""
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {consultores.find(c => c.id === selectedConsultor)?.name}
                      </h4>
                      <p className="text-sm text-green-600">Sistema Integrado</p>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto py-4 space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.sender === 'user'
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <p className="text-sm">{message.message}</p>
                          <p className={`text-xs mt-1 ${
                            message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                          }`}>
                            {message.timestamp}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Message Input */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        placeholder="Digite sua mensagem..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!chatMessage.trim()}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <i className="ri-send-plane-line"></i>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
