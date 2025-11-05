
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
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    }
    scrollToBottom();
  }, [userId]);

  const handlePresenceUpdate = useCallback((presence: any[]) => {
    const online = presence
      .filter(p => p.status === 'online')
      .map(p => p.user_id);
    setOnlineUsers(online);
  }, []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });// Fixed missing closing parenthesis
  }, []);

  // Effect para configuração inicial - apenas uma vez
  useEffect(() => {
    let messageUnsubscribe: (() => void) | null = null;
    let presenceUnsubscribe: (() => void) | null = null;

    const initializeChat = async () => {
      if (isInitialized) return;

      try {
        // Subscrever presença de usuários apenas uma vez
        presenceUnsubscribe = chatRealtimeManager.subscribeToPresence(handlePresenceUpdate);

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
      if (messageUnsubscribe) {
        messageUnsubscribe();
      }
      if (presenceUnsubscribe) {
        presenceUnsubscribe();
      }
      if (isInitialized) {
        chatRealtimeManager.updateUserPresence(userId, 'offline').catch(console.error);
      }
    };
  }, [userId, handlePresenceUpdate, isInitialized]);

  // Effect separado para mudanças de conversação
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
        // Limpar mensagens se não há conversa
        setMessages([]);
      }
    };

    setupConversation();

    return () => {
      if (messageUnsubscribe) {
        messageUnsubscribe();
      }
    };
  }, [conversationId, handleNewMessage]);

  // Effect para scroll automático
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const loadMessages = async () => {
    if (!conversationId || conversationId === 'new') return;

    try {
      const messagesData = await chatRealtimeManager.getMessages({
        conversation_id: conversationId,
        limit: 50
      });
      setMessages(messagesData);
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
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
    if (!currentMessage.trim()) return;

    // Se não há conversa, criar uma nova
    if (!conversationId || conversationId === 'new') {
      await createNewConversation('Nova Conversa', currentMessage);
      setCurrentMessage('');
      return;
    }

    try {
      setIsLoading(true);
      await chatRealtimeManager.sendMessage({
        conversation_id: conversationId,
        sender_id: userId,
        sender_type: userType,
        message: currentMessage,
        message_type: 'text'
      });

      setCurrentMessage('');
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      alert('Erro ao enviar mensagem. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((message) => (
          <div key={message.id} className="mb-4">
            <div className="font-semibold">
              {message.sender_type === 'client' ? 'Cliente' : 
               message.sender_type === 'consultor' ? 'Consultor' : 'Admin'}
            </div>
            <div>{message.message}</div>
            <div className="text-xs text-gray-500">
              {new Date(message.created_at).toLocaleString()}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="border-t p-4">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={currentMessage}
            onChange={(e) => setCurrentMessage(e.target.value)}
            placeholder="Digite sua mensagem..."
            className="flex-1 border rounded px-3 py-2"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
          />
          <Button onClick={sendMessage} disabled={isLoading || !currentMessage.trim()}>
            Enviar
          </Button>
        </div>
      </div>
    </Card>
  );
}
