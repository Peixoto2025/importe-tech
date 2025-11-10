
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase-client';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  created_at: string;
  user_id: string;
  action_url?: string;
  metadata?: any;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  category?: string;
}

interface NotificationSystemProps {
  userId?: string;
  onNotificationClick?: (notification: Notification) => void;
}

export default function NotificationSystem({ userId, onNotificationClick }: NotificationSystemProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'urgent'>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    if (userId) {
      loadNotifications();
      setupRealtimeSubscription();
      setupAdvancedNotifications();
    }
  }, [userId]);

  const setupAdvancedNotifications = () => {
    // Configurar notificações baseadas em contexto
    const contextualSubscriptions = [
      // Notificações de viabilidade
      supabase
        .channel('viability-notifications')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'simulacoes_viabilidade',
          filter: `user_id=eq.${userId}`
        }, (payload) => {
          handleContextualNotification('viability', payload);
        }),

      // Notificações de RFQ
      supabase
        .channel('rfq-notifications')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'rfqs',
          filter: `client_id=eq.${userId}`
        }, (payload) => {
          handleContextualNotification('rfq', payload);
        }),

      // Notificações de chat
      supabase
        .channel('chat-notifications')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages'
        }, (payload) => {
          handleContextualNotification('chat', payload);
        }),
    ];

    return () => {
      contextualSubscriptions.forEach(sub => sub.unsubscribe());
    };
  };

  const handleContextualNotification = (context: string, payload: any) => {
    const contextMessages = {
      viability: {
        title: 'Nova Análise de Viabilidade',
        message: 'Sua simulação foi processada com sucesso',
        type: 'success' as const,
        priority: 'medium' as const
      },
      rfq: {
        title: 'Atualização do RFQ',
        message: 'Nova resposta de fornecedor disponível',
        type: 'info' as const,
        priority: 'high' as const
      },
      chat: {
        title: 'Nova Mensagem',
        message: 'Consultor respondeu sua solicitação',
        type: 'info' as const,
        priority: 'medium' as const
      }
    };

    const notification = contextMessages[context as keyof typeof contextMessages];
    
    if (notification && soundEnabled) {
      playNotificationSound(notification.priority);
    }
  };

  const playNotificationSound = (priority: string) => {
    const audioMap = {
      urgent: '/sounds/urgent.mp3',
      high: '/sounds/high.mp3',
      medium: '/sounds/medium.mp3',
      low: '/sounds/low.mp3'
    };

    try {
      const audio = new Audio(audioMap[priority as keyof typeof audioMap] || audioMap.medium);
      audio.volume = 0.3;
      audio.play().catch(() => {}); // Ignorar erro se não conseguir reproduzir
    } catch (error) {
      // Ignorar erro de áudio
    }
  };

  const setupRealtimeSubscription = () => {
    const subscription = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          const newNotification = payload.new as Notification;
          setNotifications(prev => [newNotification, ...prev]);
          setUnreadCount(prev => prev + 1);
          
          // Notificação do browser com mais detalhes
          if (Notification.permission === 'granted') {
            const notification = new Notification(newNotification.title, {
              body: newNotification.message,
              icon: '/favicon.ico',
              badge: '/favicon.ico',
              tag: newNotification.id,
              requireInteraction: newNotification.priority === 'urgent',
              actions: [
                { action: 'view', title: 'Ver Detalhes' },
                { action: 'dismiss', title: 'Dispensar' }
              ]
            });

            notification.onclick = () => {
              window.focus();
              handleNotificationClick(newNotification);
              notification.close();
            };
          }

          // Som da notificação
          if (soundEnabled) {
            playNotificationSound(newNotification.priority || 'medium');
          }

          // Auto-dismiss para notificações de baixa prioridade
          if (newNotification.priority === 'low') {
            setTimeout(() => {
              markAsRead(newNotification.id);
            }, 10000);
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const loadNotifications = async () => {
    try {
      let query = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (filter === 'unread') {
        query = query.eq('read', false);
      } else if (filter === 'urgent') {
        query = query.eq('priority', 'urgent');
      }

      const { data, error } = await query;

      if (error) throw error;

      if (data) {
        setNotifications(data);
        setUnreadCount(data.filter(n => !n.read).length);
      }
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId)
        .eq('read', false);

      if (error) throw error;

      setNotifications(prev =>
        prev.map(n => ({ ...n, read: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      const notification = notifications.find(n => n.id === notificationId);
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Erro ao deletar notificação:', error);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    
    if (onNotificationClick) {
      onNotificationClick(notification);
    }
    
    if (notification.action_url) {
      window.location.href = notification.action_url;
    }
  };

  const getPriorityIcon = (priority?: string) => {
    switch (priority) {
      case 'urgent':
        return 'ri-alarm-warning-line text-red-600 animate-pulse';
      case 'high':
        return 'ri-error-warning-line text-orange-600';
      case 'medium':
        return 'ri-information-line text-blue-600';
      default:
        return 'ri-notification-3-line text-gray-600';
    }
  };

  const getPriorityBg = (priority?: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-50 border-red-200';
      case 'high':
        return 'bg-orange-50 border-orange-200';
      case 'medium':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return 'ri-check-circle-line text-green-600';
      case 'warning':
        return 'ri-alert-line text-yellow-600';
      case 'error':
        return 'ri-error-warning-line text-red-600';
      default:
        return 'ri-information-line text-blue-600';
    }
  };

  const formatTime = (timestamp: string) => {
    const now = new Date();
    const notificationTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - notificationTime.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Agora';
    if (diffInMinutes < 60) return `${diffInMinutes}m atrás`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h atrás`;
    return notificationTime.toLocaleDateString('pt-BR');
  };

  // Solicitar permissão para notificações do browser
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'urgent') return n.priority === 'urgent';
    return true;
  });

  return (
    <div className="relative">
      {/* Botão de notificações aprimorado */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center justify-center w-10 h-10 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
        title="Notificações"
      >
        <i className="ri-notification-line text-lg"></i>
        {unreadCount > 0 && (
          <span className={`absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center ${
            notifications.some(n => n.priority === 'urgent' && !n.read) ? 'animate-pulse' : ''
          }`}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown de notificações aprimorado */}
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-30" 
            onClick={() => setIsOpen(false)}
          />
          
          <div className="absolute right-0 mt-2 w-96 bg-white border border-gray-200 rounded-xl shadow-xl z-40 max-h-96 overflow-hidden">
            {/* Header aprimorado */}
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">Notificações</h3>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={`text-xs px-2 py-1 rounded-full transition-colors ${
                      soundEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}
                    title={soundEnabled ? 'Som ativado' : 'Som desativado'}
                  >
                    <i className={`ri-${soundEnabled ? 'volume-up' : 'volume-mute'}-line`}></i>
                  </button>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Marcar todas como lidas
                    </button>
                  )}
                  <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded-full">
                    {unreadCount} novas
                  </span>
                </div>
              </div>
              
              {/* Filtros */}
              <div className="flex space-x-1">
                {['all', 'unread', 'urgent'].map((filterType) => (
                  <button
                    key={filterType}
                    onClick={() => setFilter(filterType as any)}
                    className={`text-xs px-3 py-1 rounded-full transition-colors ${
                      filter === filterType
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {filterType === 'all' && 'Todas'}
                    {filterType === 'unread' && 'Não lidas'}
                    {filterType === 'urgent' && 'Urgentes'}
                  </button>
                ))}
              </div>
            </div>

            {/* Lista de notificações aprimorada */}
            <div className="max-h-80 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-gray-500 mt-2">Carregando...</p>
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="p-8 text-center">
                  <i className="ri-notification-off-line text-3xl text-gray-400 mb-2"></i>
                  <p className="text-sm text-gray-500">
                    {filter === 'unread' ? 'Nenhuma notificação não lida' :
                     filter === 'urgent' ? 'Nenhuma notificação urgente' :
                     'Nenhuma notificação'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {filteredNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                        !notification.read ? 'bg-blue-50' : ''
                      } ${notification.priority === 'urgent' ? 'border-l-4 border-red-500' : ''}`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          getPriorityBg(notification.priority)
                        }`}>
                          <i className={`${getPriorityIcon(notification.priority)} text-sm`}></i>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className={`text-sm font-medium ${
                              !notification.read ? 'text-gray-900' : 'text-gray-700'
                            }`}>
                              {notification.title}
                              {notification.priority === 'urgent' && (
                                <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                                  URGENTE
                                </span>
                              )}
                            </h4>
                            <div className="flex items-center space-x-1">
                              {!notification.read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              )}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(notification.id);
                                }}
                                className="text-gray-400 hover:text-red-500 transition-colors"
                                title="Excluir"
                              >
                                <i className="ri-close-line text-xs"></i>
                              </button>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-gray-500">
                              {formatTime(notification.created_at)}
                            </p>
                            {notification.category && (
                              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                {notification.category}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer aprimorado */}
            {notifications.length > 0 && (
              <div className="p-3 border-t border-gray-200 bg-gray-50">
                <div className="flex justify-between items-center">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Ver todas as notificações
                  </button>
                  <div className="text-xs text-gray-500">
                    {filteredNotifications.length} de {notifications.length}
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// Hook aprimorado para criar notificações
export const useNotifications = () => {
  const createNotification = async (
    userId: string,
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info',
    priority: 'low' | 'medium' | 'high' | 'urgent' = 'medium',
    category?: string,
    actionUrl?: string,
    metadata?: any
  ) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          title,
          message,
          type,
          priority,
          category,
          action_url: actionUrl,
          metadata,
          read: false
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao criar notificação:', error);
      return false;
    }
  };

  const createBulkNotifications = async (notifications: Array<{
    user_id: string;
    title: string;
    message: string;
    type?: 'info' | 'success' | 'warning' | 'error';
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    category?: string;
    action_url?: string;
    metadata?: any;
  }>) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .insert(notifications.map(n => ({
          ...n,
          type: n.type || 'info',
          priority: n.priority || 'medium',
          read: false
        })));

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao criar notificações em lote:', error);
      return false;
    }
  };

  const createSmartNotification = async (
    userId: string,
    context: 'viability' | 'rfq' | 'chat' | 'system',
    data: any
  ) => {
    const contextConfig = {
      viability: {
        title: 'Análise de Viabilidade Concluída',
        message: `Simulação #${data.id} processada - Margem: ${data.margin}%`,
        type: 'success' as const,
        priority: 'medium' as const,
        category: 'viabilidade'
      },
      rfq: {
        title: 'Nova Cotação Recebida',
        message: `${data.supplier_name} enviou proposta para RFQ #${data.rfq_id}`,
        type: 'info' as const,
        priority: 'high' as const,
        category: 'cotacao'
      },
      chat: {
        title: 'Nova Mensagem',
        message: `${data.sender_name}: ${data.preview}`,
        type: 'info' as const,
        priority: 'medium' as const,
        category: 'chat'
      },
      system: {
        title: data.title || 'Notificação do Sistema',
        message: data.message,
        type: data.type || 'info' as const,
        priority: data.priority || 'low' as const,
        category: 'sistema'
      }
    };

    const config = contextConfig[context];
    return await createNotification(
      userId,
      config.title,
      config.message,
      config.type,
      config.priority,
      config.category,
      data.action_url,
      data
    );
  };

  return {
    createNotification,
    createBulkNotifications,
    createSmartNotification
  };
};
