'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase-client';

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  metadata?: any;
  read_at: string | null;
  created_at: string;
  user_notification_id: string;
}

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  onUnreadCountChange?: (count: number) => void;
}

export default function NotificationCenter({ isOpen, onClose, onUnreadCountChange }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  useEffect(() => {
    if (isOpen && user) {
      loadNotifications();
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (!user?.id) return;

    // Subscription para novas notificações em tempo real
    const channel = supabase
      .channel('user_notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'user_notifications',
        filter: `user_id=eq.${user.id}`
      }, (payload) => {
        loadNotifications(); // Recarregar lista quando nova notificação chegar
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'user_notifications',
        filter: `user_id=eq.${user.id}`
      }, (payload) => {
        loadNotifications(); // Recarregar quando status mudar
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  const loadNotifications = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      
      const { data: session } = await supabase.auth.getSession();
      if (!session.session?.access_token) return;

      const response = await fetch('/api/notifications', {
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
        
        // Atualizar contagem de não lidas
        const unreadCount = data.filter((n: Notification) => !n.read_at).length;
        onUnreadCountChange?.(unreadCount);
      } else {
        console.error('Erro ao carregar notificações:', response.statusText);
        // Fallback com dados mock para demonstração
        setMockNotifications();
      }
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
      setMockNotifications();
    } finally {
      setLoading(false);
    }
  };

  const setMockNotifications = () => {
    const mockData: Notification[] = [
      {
        id: '1',
        type: 'rfq',
        title: 'Nova resposta de fornecedor',
        body: 'Shenzhen Tech respondeu sua solicitação de smartphones',
        metadata: { rfq_id: 'RFQ-001' },
        read_at: null,
        created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        user_notification_id: 'un1'
      },
      {
        id: '2',
        type: 'system',
        title: 'Sistema atualizado',
        body: 'Novas funcionalidades de notificação foram adicionadas',
        metadata: { version: '2.1.0' },
        read_at: null,
        created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        user_notification_id: 'un2'
      },
      {
        id: '3',
        type: 'document',
        title: 'Novo documento recebido',
        body: 'Fatura #INV-001 foi adicionada à sua conta',
        metadata: { document_id: 'DOC-001' },
        read_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        user_notification_id: 'un3'
      }
    ];
    
    setNotifications(mockData);
    const unreadCount = mockData.filter(n => !n.read_at).length;
    onUnreadCountChange?.(unreadCount);
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session?.access_token) return;

      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Atualizar localmente
        setNotifications(prev => 
          prev.map(n => n.id === notificationId ? { ...n, read_at: new Date().toISOString() } : n)
        );
        
        // Atualizar contagem
        const unreadCount = notifications.filter(n => n.id !== notificationId && !n.read_at).length;
        onUnreadCountChange?.(unreadCount);
      } else {
        console.error('Erro ao marcar como lida');
      }
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(n => !n.read_at);
      
      for (const notification of unreadNotifications) {
        await markAsRead(notification.id);
      }
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'rfq': return 'ri-mail-line';
      case 'system': return 'ri-settings-line';
      case 'document': return 'ri-file-line';
      case 'chat': return 'ri-chat-3-line';
      case 'payment': return 'ri-money-dollar-line';
      default: return 'ri-notification-line';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'rfq': return 'text-blue-600';
      case 'system': return 'text-gray-600';
      case 'document': return 'text-indigo-600';
      case 'chat': return 'text-green-600';
      case 'payment': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      return diffInMinutes <= 1 ? 'Agora' : `Há ${diffInMinutes} min`;
    } else if (diffInHours < 24) {
      return `Há ${Math.floor(diffInHours)} horas`;
    } else {
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read_at) {
      markAsRead(notification.id);
    }
    
    // Redirecionar baseado no tipo
    if (notification.metadata?.rfq_id) {
      window.location.href = `/admin/requests`;
    } else if (notification.metadata?.document_id) {
      window.location.href = `/documents`;
    }
  };

  const unreadCount = notifications.filter(n => !n.read_at).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center space-x-2">
            <h3 className="text-lg font-semibold">Notificações</h3>
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-sm text-blue-600 hover:text-blue-800"
                title="Marcar todas como lidas"
              >
                <i className="ri-check-double-line"></i>
              </button>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex flex-col items-center space-y-2">
                <i className="ri-loader-4-line animate-spin text-2xl text-blue-500"></i>
                <span className="text-sm text-gray-500">Carregando notificações...</span>
              </div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <i className="ri-notification-off-line text-4xl mb-2"></i>
              <p className="font-medium">Nenhuma notificação</p>
              <p className="text-sm">Você está em dia!</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                    !notification.read_at ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      !notification.read_at ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      <i className={`${getNotificationIcon(notification.type)} text-sm ${
                        !notification.read_at ? getNotificationColor(notification.type) : 'text-gray-600'
                      }`}></i>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-medium ${
                          !notification.read_at ? 'text-gray-900' : 'text-gray-700'
                        }`}>
                          {notification.title}
                        </h4>
                        {!notification.read_at && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 mt-1">
                        {notification.body}
                      </p>
                      
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-gray-400">
                          {formatDate(notification.created_at)}
                        </p>
                        {notification.metadata?.rfq_id && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {notification.metadata.rfq_id}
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

        <div className="p-4 border-t bg-gray-50">
          <div className="flex items-center justify-between">
            <button
              onClick={loadNotifications}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center"
              disabled={loading}
            >
              <i className={`ri-refresh-line mr-1 ${loading ? 'animate-spin' : ''}`}></i>
              Atualizar
            </button>
            
            <div className="text-xs text-gray-500">
              {notifications.length} notificação{notifications.length !== 1 ? 'ões' : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}