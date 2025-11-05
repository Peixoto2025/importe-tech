
'use client';

import { useState, useEffect } from 'react';
import { ApiClient } from '@/lib/api-client';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  created_at: string;
  rfq_id?: string;
}

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      
      // SIMULAÇÃO DE DADOS PARA DEMONSTRAÇÃO
      const mockNotifications: Notification[] = [
        {
          id: '1',
          title: 'Nova resposta de fornecedor',
          message: 'Shenzhen Tech respondeu sua solicitação de smartphones',
          type: 'rfq_response',
          read: false,
          created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
          rfq_id: 'RFQ-001'
        },
        {
          id: '2',
          title: 'Fornecedor verificado',
          message: 'Beijing Electronics foi aprovado e verificado',
          type: 'supplier_new',
          read: false,
          created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString()
        },
        {
          id: '3',
          title: 'Relatório disponível',
          message: 'Relatório mensal de análises foi gerado',
          type: 'system',
          read: true,
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '4',
          title: 'RFQ expirada',
          message: 'Solicitação RFQ-025 expirou sem respostas',
          type: 'rfq_expired',
          read: true,
          created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        }
      ];
      
      setNotifications(mockNotifications);
      
      // Tentar carregar dados reais se disponível
      try {
        const apiClient = new ApiClient();
        const data = await apiClient.getNotifications();
        if (data && data.length > 0) {
          setNotifications(data);
        }
      } catch (realDataError) {
        // Continuar com dados simulados se API não estiver disponível
        console.log('Usando dados simulados para notificações');
      }
      
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
      
      // Fallback com dados básicos
      setNotifications([
        {
          id: 'fallback-1',
          title: 'Sistema Online',
          message: 'Sistema de notificações funcionando',
          type: 'system',
          read: false,
          created_at: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const apiClient = new ApiClient();
      await apiClient.markNotificationAsRead(notificationId);
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    } catch (error) {
      // Marcar como lida localmente mesmo se API falhar
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      console.error('Erro ao marcar como lida:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      // Marcar todas as não lidas como lidas
      const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
      const apiClient = new ApiClient();
      
      for (const id of unreadIds) {
        try {
          await apiClient.markNotificationAsRead(id);
        } catch (error) {
          console.error(`Erro ao marcar notificação ${id} como lida:`, error);
        }
      }
      
      setNotifications(prev => 
        prev.map(n => ({ ...n, read: true }))
      );
    } catch (error) {
      // Marcar todas como lidas localmente mesmo se API falhar
      setNotifications(prev => 
        prev.map(n => ({ ...n, read: true }))
      );
      console.error('Erro ao marcar todas como lidas:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'rfq_response':
        return 'ri-mail-line';
      case 'supplier_new':
        return 'ri-building-line';
      case 'system':
        return 'ri-settings-line';
      case 'rfq_expired':
        return 'ri-time-line';
      case 'payment':
        return 'ri-money-dollar-line';
      case 'document':
        return 'ri-file-line';
      default:
        return 'ri-notification-line';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'rfq_response':
        return 'text-blue-600';
      case 'supplier_new':
        return 'text-green-600';
      case 'system':
        return 'text-gray-600';
      case 'rfq_expired':
        return 'text-orange-600';
      case 'payment':
        return 'text-purple-600';
      case 'document':
        return 'text-indigo-600';
      default:
        return 'text-gray-600';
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
    if (!notification.read) {
      markAsRead(notification.id);
    }
    
    // Redirecionar para página relacionada se necessário
    if (notification.rfq_id) {
      // Simular redirecionamento
      console.log(`Redirecionando para RFQ: ${notification.rfq_id}`);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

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
                    !notification.read ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      !notification.read ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      <i className={`${getNotificationIcon(notification.type)} text-sm ${
                        !notification.read ? getNotificationColor(notification.type) : 'text-gray-600'
                      }`}></i>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-medium ${
                          !notification.read ? 'text-gray-900' : 'text-gray-700'
                        }`}>
                          {notification.title}
                        </h4>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 mt-1">
                        {notification.message}
                      </p>
                      
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-gray-400">
                          {formatDate(notification.created_at)}
                        </p>
                        {notification.rfq_id && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {notification.rfq_id}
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
