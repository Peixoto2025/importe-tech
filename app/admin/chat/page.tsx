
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

export default function AdminChatPage() {
  const [mounted, setMounted] = useState(false)
  const [supabase, setSupabase] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'client' | 'consultor' | 'ia'>('client')
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [stats, setStats] = useState({
    waiting: 0,
    active: 0,
    total_unread: 0
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const client = createClientComponentClient()
      setSupabase(client)
      setMounted(true)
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
      loadStats()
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
          user_type: 'admin',
          type: activeTab,
          limit: 100
        }
      })

      if (error) throw error
      setConversations(data?.conversations || [])
    } catch (error) {
      console.error('Erro ao carregar conversas:', error)
      setConversations([])
    }
  }

  const loadStats = async () => {
    if (!user || !supabase) return

    try {
      const allConversations = await Promise.all([
        supabase.functions.invoke('chat-real-time', {
          body: {
            action: 'get_conversations',
            user_id: user.id,
            user_type: 'admin',
            status: 'waiting',
            limit: 1000
          }
        }),
        supabase.functions.invoke('chat-real-time', {
          body: {
            action: 'get_conversations',
            user_id: user.id,
            user_type: 'admin',
            status: 'active',
            limit: 1000
          }
        })
      ])

      const waiting = allConversations[0].data?.conversations?.length || 0
      const active = allConversations[1].data?.conversations?.length || 0
      const total_unread = conversations.reduce((sum, c) => sum + c.unread_count, 0)

      setStats({ waiting, active, total_unread })
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error)
      setStats({ waiting: 0, active: 0, total_unread: 0 })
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

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user || !supabase) return

    try {
      setIsLoading(true)

      const { data, error } = await supabase.functions.invoke('chat-real-time', {
        body: {
          action: 'send_message',
          conversation_id: selectedConversation,
          sender_id: user.id,
          sender_type: 'admin',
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
    }
  }

  const assignConversation = async (conversationId: string) => {
    if (!supabase || !user) return

    try {
      const { error } = await supabase.functions.invoke('chat-real-time', {
        body: {
          action: 'assign_to',
          conversation_id: conversationId,
          admin_id: user.id
        }
      })

      if (error) throw error
      await loadConversations()
      await loadMessages()
    } catch (error) {
      console.error('Erro ao atribuir conversa:', error)
    }
  }

  const closeConversation = async (conversationId: string) => {
    if (!supabase || !user) return

    try {
      const { error } = await supabase.functions.invoke('chat-real-time', {
        body: {
          action: 'close_conversation',
          conversation_id: conversationId,
          closed_by: user.id
        }
      })

      if (error) throw error
      await loadConversations()
      setSelectedConversation(null)
    } catch (error) {
      console.error('Erro ao fechar conversa:', error)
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
      case 'client': return 'Suporte Clientes'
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600'
      case 'high': return 'text-orange-600'
      case 'normal': return 'text-blue-600'
      case 'low': return 'text-gray-600'
      default: return 'text-blue-600'
    }
  }

  if (!mounted) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  const selectedConv = conversations.find(c => c.id === selectedConversation)

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Chat Unificado - Admin</h1>
        <p className="text-gray-600">Gerencie todas as conversas de clientes, consultores e IA em um só lugar</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Aguardando Resposta</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.waiting}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-yellow-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Conversas Ativas</p>
              <p className="text-2xl font-bold text-green-600">{stats.active}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-chat-3-line text-green-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Mensagens Não Lidas</p>
              <p className="text-2xl font-bold text-red-600">{stats.total_unread}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="ri-mail-unread-line text-red-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Tabs */}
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
              <h3 className="font-semibold text-gray-900 mb-4">
                {getTabLabel(activeTab)} ({conversations.filter(c => c.type === activeTab).length})
              </h3>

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
                        <i className={`ri-flag-line text-xs ${getPriorityColor(conversation.priority)}`}></i>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(conversation.status)}`}>
                        {getStatusLabel(conversation.status)}
                      </span>
                    </div>
                    
                    <div className="text-xs text-gray-600 mb-2">
                      {conversation.client?.name || conversation.user?.name || 'Usuário'}
                      {conversation.client?.email && (
                        <span className="text-gray-400"> • {conversation.client.email}</span>
                      )}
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
                    <p className="text-gray-600">Nenhuma conversa encontrada</p>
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
                        {selectedConv.client?.name || selectedConv.user?.name || 'Usuário'} • 
                        <span className={`ml-1 ${getStatusColor(selectedConv.status)} px-2 py-1 rounded text-xs`}>
                          {getStatusLabel(selectedConv.status)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {selectedConv.status === 'waiting' && (
                        <button
                          onClick={() => assignConversation(selectedConv.id)}
                          className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 whitespace-nowrap"
                        >
                          <i className="ri-user-add-line mr-1"></i>Atribuir
                        </button>
                      )}
                      {selectedConv.status !== 'closed' && (
                        <button
                          onClick={() => closeConversation(selectedConv.id)}
                          className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700 whitespace-nowrap"
                        >
                          <i className="ri-close-line mr-1"></i>Fechar
                        </button>
                      )}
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
                               message.sender_type === 'consultor' ? '👨‍🎓 Consultor' : 
                               message.sender_type === 'client' ? '👤 Cliente' : 'Sistema'}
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
                  
                  <div ref={messagesEndRef} />
                </div>

                {/* Input de Mensagem */}
                {selectedConv.status !== 'closed' && (
                  <div className="p-4 border-t border-gray-200 bg-white">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Digite sua resposta..."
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
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <i className={`${getTabIcon(activeTab)} text-6xl text-gray-400 mb-4`}></i>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Selecione uma conversa
                  </h3>
                  <p className="text-gray-600 max-w-md">
                    Escolha uma conversa da lista para visualizar e responder mensagens
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
