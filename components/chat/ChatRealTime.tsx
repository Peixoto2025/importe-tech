
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { chatRealtimeManager, ChatMessage, ChatConversation } from '@/lib/chat-realtime';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

interface ChatRealTimeProps {
  userId: string;
  userType: 'client' | 'consultor' | 'admin';
  conversationId?: string;
  onConversationCreated?: (conversation: ChatConversation) => void;
}

export default function ChatRealTime({ 
  userId, 
  userType, 
  conversationId: initialConversationId,
  onConversationCreated 
}: ChatRealTimeProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [conversation, setConversation] = useState<ChatConversation | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(initialConversationId || null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);
  const [messageReactions, setMessageReactions] = useState<{[key: string]: any[]}>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  // Memoizar callbacks para evitar recriações
  const handleNewMessage = useCallback((newMessage: ChatMessage) => {
    setMessages(prev => {
      // Evitar duplicatas
      if (prev.some(msg => msg.id === newMessage.id)) {
        return prev;
      }
      return [...prev, newMessage];
    });
    
    if (newMessage.sender_id !== userId) {
      // Marcar como lida automaticamente se a conversa está aberta
      setTimeout(() => markAsRead(), 1000);
      
      // Notificação sonora para mensagens importantes
      if (newMessage.priority === 'high' || newMessage.message_type === 'urgent') {
        playNotificationSound();
      }
    }
    scrollToBottom();
  }, [userId]);

  const handlePresenceUpdate = useCallback((presence: any[]) => {
    const online = presence
      .filter(p => p.status === 'online')
      .map(p => p.user_id);
    setOnlineUsers(online);
  }, []);

  const handleTypingUpdate = useCallback((typingData: any) => {
    if (typingData.user_id !== userId) {
      setTypingUsers(prev => {
        if (typingData.is_typing) {
          return [...prev.filter(id => id !== typingData.user_id), typingData.user_id];
        } else {
          return prev.filter(id => id !== typingData.user_id);
        }
      });
    }
  }, [userId]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const playNotificationSound = () => {
    try {
      const audio = new Audio('/sounds/message.mp3');
      audio.volume = 0.3;
      audio.play().catch(() => {});
    } catch (error) {
      // Ignorar erro de áudio
    }
  };

  // Effect para configuração inicial
  useEffect(() => {
    let messageUnsubscribe: (() => void) | null = null;
    let presenceUnsubscribe: (() => void) | null = null;
    let typingUnsubscribe: (() => void) | null = null;

    const initializeChat = async () => {
      if (isInitialized) return;

      try {
        // Subscrever presença de usuários
        presenceUnsubscribe = chatRealtimeManager.subscribeToPresence(handlePresenceUpdate);
        
        // Subscrever indicadores de digitação
        typingUnsubscribe = chatRealtimeManager.subscribeToTyping(handleTypingUpdate);

        // Atualizar presença do usuário atual
        await chatRealtimeManager.updateUserPresence(userId, 'online');

        // Carregar contagem não lidas
        await loadUnreadCount();

        setIsInitialized(true);
      } catch (error) {
        console.error('Erro ao inicializar chat:', error);
      }
    };

    initializeChat();

    // Cleanup
    return () => {
      if (messageUnsubscribe) messageUnsubscribe();
      if (presenceUnsubscribe) presenceUnsubscribe();
      if (typingUnsubscribe) typingUnsubscribe();
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      
      if (isInitialized) {
        chatRealtimeManager.updateUserPresence(userId, 'offline').catch(console.error);
      }
    };
  }, [userId, handlePresenceUpdate, handleTypingUpdate, isInitialized]);

  // Effect para mudanças de conversação
  useEffect(() => {
    let messageUnsubscribe: (() => void) | null = null;

    const setupConversation = async () => {
      if (conversationId && conversationId !== 'new') {
        try {
          setIsLoading(true);
          
          // Carregar mensagens
          await loadMessages();
          await markAsRead();

          // Subscrever mensagens em tempo real
          messageUnsubscribe = chatRealtimeManager.subscribeToMessages(
            conversationId,
            handleNewMessage
          );
        } catch (error) {
          console.error('Erro ao configurar conversa:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setMessages([]);
      }
    };

    setupConversation();

    return () => {
      if (messageUnsubscribe) messageUnsubscribe();
    };
  }, [conversationId, handleNewMessage]);

  // Effect para scroll automático
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Effect para indicador de digitação
  useEffect(() => {
    if (typingUsers.length > 0) {
      const timeout = setTimeout(() => {
        setTypingUsers([]);
      }, 3000);
      return () => clearTimeout(timeout);
    }
  }, [typingUsers]);

  const loadMessages = async () => {
    if (!conversationId || conversationId === 'new') return;

    try {
      const messagesData = await chatRealtimeManager.getMessages({
        conversation_id: conversationId,
        limit: 50
      });
      setMessages(messagesData);
      
      // Carregar reações das mensagens
      await loadMessageReactions(messagesData.map(m => m.id));
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
    }
  };

  const loadMessageReactions = async (messageIds: string[]) => {
    try {
      const { data } = await chatRealtimeManager.getMessageReactions(messageIds);
      if (data) {
        const reactionsMap: {[key: string]: any[]} = {};
        data.forEach((reaction: any) => {
          if (!reactionsMap[reaction.message_id]) {
            reactionsMap[reaction.message_id] = [];
          }
          reactionsMap[reaction.message_id].push(reaction);
        });
        setMessageReactions(reactionsMap);
      }
    } catch (error) {
      console.error('Erro ao carregar reações:', error);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const count = await chatRealtimeManager.getUnreadCount(userId, userType);
      setUnreadCount(count);
    } catch (error) {
      console.error('Erro ao carregar contagem não lidas:', error);
    }
  };

  const markAsRead = async () => {
    if (!conversationId || conversationId === 'new') return;

    try {
      await chatRealtimeManager.markMessagesRead({
        conversation_id: conversationId,
        user_id: userId,
        user_type: userType
      });
      setUnreadCount(0);
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
    }
  };

  const createNewConversation = async (subject: string, initialMessage: string) => {
    try {
      setIsLoading(true);
      const newConversation = await chatRealtimeManager.createConversation({
        client_id: userType === 'client' ? userId : '',
        subject,
        priority: 'normal',
        initial_message: initialMessage
      });

      setConversation(newConversation);
      setConversationId(newConversation.id);
      onConversationCreated?.(newConversation);
    } catch (error) {
      console.error('Erro ao criar conversa:', error);
      alert('Erro ao iniciar conversa. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!currentMessage.trim() && attachments.length === 0) return;

    // Se não há conversa, criar uma nova
    if (!conversationId || conversationId === 'new') {
      await createNewConversation('Nova Conversa', currentMessage);
      setCurrentMessage('');
      return;
    }

    try {
      setIsLoading(true);
      
      // Enviar mensagem de texto
      if (currentMessage.trim()) {
        await chatRealtimeManager.sendMessage({
          conversation_id: conversationId,
          sender_id: userId,
          sender_type: userType,
          message: currentMessage,
          message_type: 'text'
        });
      }

      // Enviar anexos
      for (const file of attachments) {
        await chatRealtimeManager.sendMessage({
          conversation_id: conversationId,
          sender_id: userId,
          sender_type: userType,
          message: `Arquivo enviado: ${file.name}`,
          message_type: 'file',
          file_url: await uploadFile(file)
        });
      }

      setCurrentMessage('');
      setAttachments([]);
      
      // Parar indicador de digitação
      await sendTypingIndicator(false);
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      alert('Erro ao enviar mensagem. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const uploadFile = async (file: File): Promise<string> => {
    // Implementar upload de arquivo para Supabase Storage
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch('/api/upload-chat-file', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) throw new Error('Erro no upload');
      
      const { url } = await response.json();
      return url;
    } catch (error) {
      console.error('Erro no upload:', error);
      throw error;
    }
  };

  const sendTypingIndicator = async (isTyping: boolean) => {
    if (!conversationId || conversationId === 'new') return;

    try {
      await chatRealtimeManager.sendTypingIndicator({
        conversation_id: conversationId,
        user_id: userId,
        is_typing: isTyping
      });
    } catch (error) {
      console.error('Erro ao enviar indicador de digitação:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCurrentMessage(value);
    
    // Gerenciar indicador de digitação
    if (value.trim() && !isTyping) {
      setIsTyping(true);
      sendTypingIndicator(true);
    }
    
    // Reset timer de digitação
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      sendTypingIndicator(false);
    }, 2000);
  };

  const addReaction = async (messageId: string, emoji: string) => {
    try {
      await chatRealtimeManager.addMessageReaction({
        message_id: messageId,
        user_id: userId,
        emoji
      });
      
      // Atualizar reações localmente
      setMessageReactions(prev => ({
        ...prev,
        [messageId]: [
          ...(prev[messageId] || []),
          { message_id: messageId, user_id: userId, emoji, created_at: new Date().toISOString() }
        ]
      }));
    } catch (error) {
      console.error('Erro ao adicionar reação:', error);
    }
  };

  const searchMessages = async (query: string) => {
    if (!query.trim() || !conversationId) return;

    setIsSearching(true);
    try {
      const results = await chatRealtimeManager.searchMessages({
        conversation_id: conversationId,
        query,
        limit: 20
      });
      
      // Destacar mensagens encontradas
      setMessages(prev => prev.map(msg => ({
        ...msg,
        highlighted: results.some(r => r.id === msg.id)
      })));
    } catch (error) {
      console.error('Erro na busca:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const isUserOnline = (userId: string) => {
    return onlineUsers.includes(userId);
  };

  return (
    <Card className="flex flex-col h-full">
      {/* Header do chat */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${
              conversation ? 'bg-green-500' : 'bg-gray-400'
            }`}></div>
            <h3 className="font-medium text-gray-900">
              {conversation?.subject || 'Nova Conversa'}
            </h3>
          </div>
          {onlineUsers.length > 0 && (
            <span className="text-xs text-gray-500">
              {onlineUsers.length} online
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Busca */}
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar mensagens..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  searchMessages(searchQuery);
                }
              }}
              className="w-32 px-3 py-1 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {isSearching && (
              <div className="absolute right-2 top-2">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
              </div>
            )}
          </div>
          
          {/* Botão de anexo */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
            title="Anexar arquivo"
          >
            <i className="ri-attachment-2 text-sm"></i>
          </button>
          
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) {
                setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
              }
            }}
          />
        </div>
      </div>

      {/* Lista de mensagens */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender_id === userId ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
              message.sender_id === userId
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-900'
            } ${message.highlighted ? 'ring-2 ring-yellow-400' : ''}`}>
              {/* Header da mensagem */}
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs opacity-75">
                  {message.sender_type === 'client' ? 'Cliente' : 
                   message.sender_type === 'consultor' ? 'Consultor' : 'Admin'}
                </span>
                <span className="text-xs opacity-75">
                  {formatTime(message.created_at)}
                </span>
              </div>
              
              {/* Conteúdo da mensagem */}
              <div className="mb-2">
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
                  <p className="break-words">{message.message}</p>
                )}
              </div>
              
              {/* Reações */}
              {messageReactions[message.id] && messageReactions[message.id].length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {messageReactions[message.id].map((reaction, index) => (
                    <span
                      key={index}
                      className="text-xs bg-white bg-opacity-20 rounded-full px-2 py-1"
                    >
                      {reaction.emoji}
                    </span>
                  ))}
                </div>
              )}
              
              {/* Botões de reação (apenas para mensagens de outros) */}
              {message.sender_id !== userId && (
                <div className="flex space-x-1 mt-2">
                  {['👍', '❤️', '😊', '👏'].map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => addReaction(message.id, emoji)}
                      className="text-xs p-1 hover:bg-white hover:bg-opacity-20 rounded transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        
        {/* Indicador de digitação */}
        {typingUsers.length > 0 && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-600 px-4 py-2 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="text-xs">
                  {typingUsers.length === 1 ? 'Digitando...' : `${typingUsers.length} pessoas digitando...`}
                </span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Anexos selecionados */}
      {attachments.length > 0 && (
        <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-wrap gap-2">
            {attachments.map((file, index) => (
              <div key={index} className="flex items-center bg-white px-3 py-1 rounded-lg border border-gray-200">
                <i className="ri-file-line text-gray-500 mr-2"></i>
                <span className="text-sm text-gray-700">{file.name}</span>
                <button
                  onClick={() => setAttachments(prev => prev.filter((_, i) => i !== index))}
                  className="ml-2 text-gray-400 hover:text-red-500"
                >
                  <i className="ri-close-line text-xs"></i>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Input de mensagem */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={currentMessage}
            onChange={handleInputChange}
            placeholder="Digite sua mensagem..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
          />
          <Button 
            onClick={sendMessage} 
            disabled={isLoading || (!currentMessage.trim() && attachments.length === 0)}
            className="whitespace-nowrap"
          >
            <i className="ri-send-plane-line mr-2"></i>
            Enviar
          </Button>
        </div>
      </div>
    </Card>
  );
}
