
'use client'

import { useState, useEffect, useRef } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

interface ChatMessage {
  id: string
  conversation_id: string
  sender_id: string
  sender_type: 'client' | 'consultor' | 'admin' | 'ia'
  message: string
  message_type: 'text' | 'file' | 'system'
  file_url?: string
  created_at: string
  read_at?: string
  sender?: {
    id: string
    name: string
    avatar_url?: string
  }
}

interface Conversation {
  id: string
  client_id?: string
  user_id?: string
  subject: string
  type: 'client' | 'consultor' | 'ia'
  status: 'waiting' | 'active' | 'closed'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  created_at: string
  updated_at: string
  unread_count: number
  last_message?: ChatMessage
  client?: {
    id: string
    name: string
    email: string
    avatar_url?: string
  }
  user?: {
    id: string
    name: string
    email: string
    avatar_url?: string
  }
}

export default function ChatPage() {
  const [activeTab, setActiveTab] = useState<'client' | 'consultor' | 'ia'>('client')
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [showNewConversation, setShowNewConversation] = useState(false)
  const [newConversationSubject, setNewConversationSubject] = useState('')
  const [mounted, setMounted] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Initialize Supabase client only on client side
  const [supabase, setSupabase] = useState<any>(null)

  useEffect(() => {
    setMounted(true)
    if (typeof window !== 'undefined') {
      const client = createClientComponentClient()
      setSupabase(client)
    }
  }, [])

  useEffect(() => {
    if (mounted && supabase) {
      loadUser()
    }
  }, [mounted, supabase])

  useEffect(() => {
    if (user && supabase) {
      loadConversations()
    }
  }, [user, activeTab, supabase])

  useEffect(() => {
    if (selectedConversation && supabase) {
      loadMessages()
      markAsRead()
    }
  }, [selectedConversation, supabase])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadUser = async () => {
    if (!supabase) return
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        
        setUser({ ...user, ...profile })
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error)
    }
  }

  const loadConversations = async () => {
    if (!user || !supabase) return

    try {
      const { data, error } = await supabase.functions.invoke('chat-real-time', {
        body: {
          action: 'get_conversations',
          user_id: user.id,
          user_type: user.role || 'client',
          type: activeTab,
          limit: 50
        }
      })

      if (error) throw error
      setConversations(data?.conversations || [])
    } catch (error) {
      console.error('Erro ao carregar conversas:', error)
      setConversations([])
    }
  }

  const loadMessages = async () => {
    if (!selectedConversation || !supabase) return

    try {
      const { data, error } = await supabase.functions.invoke('chat-real-time', {
        body: {
          action: 'get_messages',
          conversation_id: selectedConversation,
          limit: 100
        }
      })

      if (error) throw error
      setMessages(data?.messages || [])
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error)
      setMessages([])
    }
  }

  const createConversation = async () => {
    if (!newConversationSubject.trim() || !user || !supabase) return

    try {
      setIsLoading(true)
      const { data, error } = await supabase.functions.invoke('chat-real-time', {
        body: {
          action: 'create_conversation',
          client_id: user.role === 'client' ? user.id : undefined,
          user_id: user.role !== 'client' ? user.id : undefined,
          subject: newConversationSubject,
          type: activeTab,
          priority: 'normal'
        }
      })

      if (error) throw error
      
      setSelectedConversation(data.conversation.id)
      setNewConversationSubject('')
      setShowNewConversation(false)
      await loadConversations()
    } catch (error) {
      console.error('Erro ao criar conversa:', error)
      alert('Erro ao criar conversa. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user || !supabase) return

    try {
      setIsLoading(true)
      setIsTyping(true)

      const { data, error } = await supabase.functions.invoke('chat-real-time', {
        body: {
          action: 'send_message',
          conversation_id: selectedConversation,
          sender_id: user.id,
          sender_type: user.role === 'admin' ? 'admin' : (user.role === 'client' ? 'client' : 'consultor'),
          message: newMessage,
          message_type: 'text'
        }
      })

      if (error) throw error

      setNewMessage('')
      await loadMessages()
      await loadConversations()
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error)
      alert('Erro ao enviar mensagem. Tente novamente.')
    } finally {
      setIsLoading(false)
      setIsTyping(false)
    }
  }

  const markAsRead = async () => {
    if (!selectedConversation || !user || !supabase) return

    try {
      await supabase.functions.invoke('chat-real-time', {
        body: {
          action: 'mark_messages_read',
          conversation_id: selectedConversation,
          user_id: user.id
        }
      })
    } catch (error) {
      console.error('Erro ao marcar como lida:', error)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !selectedConversation || !user || !supabase) return

    try {
      setIsLoading(true)
      
      // Converter arquivo para base64
      const reader = new FileReader()
      reader.onload = async () => {
        const fileData = reader.result as string
        
        const { data, error } = await supabase.functions.invoke('chat-real-time', {
          body: {
            action: 'upload_file',
            file_data: fileData,
            filename: file.name,
            conversation_id: selectedConversation,
            uploaded_by: user.id
          }
        })

        if (error) throw error

        // Enviar mensagem com arquivo
        await supabase.functions.invoke('chat-real-time', {
          body: {
            action: 'send_message',
            conversation_id: selectedConversation,
            sender_id: user.id,
            sender_type: user.role === 'admin' ? 'admin' : (user.role === 'client' ? 'client' : 'consultor'),
            message: `Arquivo enviado: ${file.name}`,
            message_type: 'file',
            attachments: [{
              filename: file.name,
              file_url: data.file_url,
              file_type: file.type
            }]
          }
        })

        await loadMessages()
        await loadConversations()
      }
      
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Erro no upload:', error)
      alert('Erro ao enviar arquivo. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('pt-BR')
  }

  const getTabIcon = (tab: string) => {
    switch (tab) {
      case 'client': return 'ri-customer-service-2-line'
      case 'consultor': return 'ri-user-star-line'
      case 'ia': return 'ri-robot-line'
      default: return 'ri-chat-3-line'
    }
  }

  const getTabLabel = (tab: string) => {
    switch (tab) {
      case 'client': return 'Suporte'
      case 'consultor': return 'Consultores'
      case 'ia': return 'IA Assistente'
      default: return 'Chat'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'waiting': return 'bg-yellow-100 text-yellow-800'
      case 'closed': return 'bg-gray-100 text-gray-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Ativo'
      case 'waiting': return 'Aguardando'
      case 'closed': return 'Fechado'
      default: return 'Novo'
    }
  }

  // Show loading state while mounting
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando chat...</p>
        </div>
      </div>
    )
  }

  const selectedConv = conversations.find(c => c.id === selectedConversation)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Central de Comunicação</h1>
          <p className="text-gray-600">Converse com nossa equipe de suporte, consultores especializados ou use nosso assistente IA</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {(['client', 'consultor', 'ia'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab)
                    setSelectedConversation(null)
                    setMessages([])
                  }}
                  className={`py-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <i className={`${getTabIcon(tab)} mr-2`}></i>
                  {getTabLabel(tab)}
                  {conversations.filter(c => c.type === tab && c.unread_count > 0).length > 0 && (
                    <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
                      {conversations.filter(c => c.type === tab).reduce((sum, c) => sum + c.unread_count, 0)}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex h-[600px]">
            {/* Lista de Conversas */}
            <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">
                    {getTabLabel(activeTab)}
                  </h3>
                  <button
                    onClick={() => setShowNewConversation(true)}
                    className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm whitespace-nowrap"
                  >
                    <i className="ri-add-line mr-1"></i>Nova
                  </button>
                </div>

                {/* Nova Conversa Modal */}
                {showNewConversation && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Nova Conversa</h4>
                    <input
                      type="text"
                      placeholder="Assunto da conversa..."
                      value={newConversationSubject}
                      onChange={(e) => setNewConversationSubject(e.target.value)}
                      className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm mb-2"
                      onKeyPress={(e) => e.key === 'Enter' && createConversation()}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={createConversation}
                        disabled={!newConversationSubject.trim() || isLoading}
                        className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
                      >
                        Criar
                      </button>
                      <button
                        onClick={() => {
                          setShowNewConversation(false)
                          setNewConversationSubject('')
                        }}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300 whitespace-nowrap"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {conversations.filter(c => c.type === activeTab).map((conversation) => (
                    <div
                      key={conversation.id}
                      onClick={() => setSelectedConversation(conversation.id)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedConversation === conversation.id
                          ? 'bg-blue-50 border border-blue-200'
                          : 'hover:bg-gray-50 border border-transparent'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {conversation.unread_count > 0 && (
                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                          )}
                          <h4 className="font-medium text-gray-900 text-sm">
                            {conversation.subject}
                          </h4>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(conversation.status)}`}>
                          {getStatusLabel(conversation.status)}
                        </span>
                      </div>
                      
                      {conversation.last_message && (
                        <p className="text-xs text-gray-600 truncate mb-2">
                          {conversation.last_message.message}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">
                          {formatDate(conversation.updated_at)}
                        </span>
                        {conversation.unread_count > 0 && (
                          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                            {conversation.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}

                  {conversations.filter(c => c.type === activeTab).length === 0 && (
                    <div className="text-center py-8">
                      <i className={`${getTabIcon(activeTab)} text-4xl text-gray-400 mb-4`}></i>
                      <p className="text-gray-600 mb-4">Nenhuma conversa ainda</p>
                      <button
                        onClick={() => setShowNewConversation(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
                      >
                        Iniciar Conversa
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Área de Chat */}
            <div className="flex-1 flex flex-col">
              {selectedConv ? (
                <>
                  {/* Header do Chat */}
                  <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{selectedConv.subject}</h3>
                        <p className="text-sm text-gray-600">
                          {activeTab === 'ia' ? 'Assistente IA sempre disponível' : 
                           activeTab === 'consultor' ? 'Consultor especializado' : 'Suporte técnico'}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
                          title="Anexar arquivo"
                        >
                          <i className="ri-attachment-2"></i>
                        </button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          className="hidden"
                          onChange={handleFileUpload}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Mensagens */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.sender_id === user?.id
                            ? 'bg-blue-600 text-white'
                            : message.sender_type === 'ia'
                            ? 'bg-green-100 text-green-800'
                            : message.sender_type === 'system'
                            ? 'bg-gray-100 text-gray-600 text-center'
                            : 'bg-gray-100 text-gray-900'
                        }`}>
                          {message.sender_type !== 'system' && (
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs opacity-75">
                                {message.sender_type === 'ia' ? '🤖 IA' :
                                 message.sender_type === 'admin' ? '👨‍💼 Admin' :
                                 message.sender_type === 'consultor' ? '👨‍🎓 Consultor' : '👤 Você'}
                              </span>
                              <span className="text-xs opacity-75">
                                {formatTime(message.created_at)}
                              </span>
                            </div>
                          )}
                          
                          <div className="break-words">
                            {message.message_type === 'file' ? (
                              <div className="flex items-center space-x-2">
                                <i className="ri-file-line"></i>
                                <a
                                  href={message.file_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline hover:no-underline"
                                >
                                  {message.message}
                                </a>
                              </div>
                            ) : (
                              <p className="whitespace-pre-wrap">{message.message}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                            <span className="text-xs">
                              {activeTab === 'ia' ? 'IA está pensando...' : 'Digitando...'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input de Mensagem */}
                  <div className="p-4 border-t border-gray-200 bg-white">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={`Digite sua mensagem para ${getTabLabel(activeTab).toLowerCase()}...`}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        disabled={isLoading}
                      />
                      <button
                        onClick={sendMessage}
                        disabled={!newMessage.trim() || isLoading}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <i className="ri-send-plane-line"></i>
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <i className={`${getTabIcon(activeTab)} text-6xl text-gray-400 mb-4`}></i>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {getTabLabel(activeTab)}
                    </h3>
                    <p className="text-gray-600 mb-6 max-w-md">
                      {activeTab === 'ia' 
                        ? 'Converse com nosso assistente IA especializado em importação. Disponível 24/7 para responder suas dúvidas.'
                        : activeTab === 'consultor'
                        ? 'Conecte-se com consultores especializados em comércio exterior para orientações personalizadas.'
                        : 'Entre em contato com nossa equipe de suporte técnico para ajuda com a plataforma.'
                      }
                    </p>
                    <button
                      onClick={() => setShowNewConversation(true)}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
                    >
                      <i className="ri-chat-new-line mr-2"></i>
                      Iniciar Conversa
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
