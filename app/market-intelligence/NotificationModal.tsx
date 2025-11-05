'use client';

import { useState, useEffect } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

interface Notification {
  id: string;
  type: 'alert' | 'update' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  priority: 'high' | 'medium' | 'low';
  category: string;
  actionUrl?: string;
  actionLabel?: string;
}

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationModal({ isOpen, onClose }: NotificationModalProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'alerts'>('unread');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  const loadNotifications = async () => {
    setLoading(true);
    
    // Simular carregamento de notificações
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const mockNotifications: Notification[] = [
      {
        id: '1',
        type: 'alert',
        title: 'NCM 8517.12.31 - Alta no Preço FOB',
        message: 'Smartphones registraram aumento de 12% no preço FOB médio nas últimas importações.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        isRead: false,
        priority: 'high',
        category: 'Análise de Preços',
        actionUrl: '/market-intelligence',
        actionLabel: 'Ver Análise'
      },
      {
        id: '2',
        type: 'warning',
        title: 'Nova Regulamentação ANATEL',
        message: 'Novos requisitos para homologação de dispositivos com 5G entram em vigor em 30 dias.',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        isRead: false,
        priority: 'high',
        category: 'Regulamentação',
        actionUrl: '/nova-solicitacao',
        actionLabel: 'Iniciar Processo'
      },
      {
        id: '3',
        type: 'update',
        title: 'Atualização Tarifária',
        message: 'Alíquotas de II foram atualizadas para produtos do capítulo 85 (eletrônicos).',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        isRead: false,
        priority: 'medium',
        category: 'Tributação',
        actionUrl: '/market-intelligence',
        actionLabel: 'Consultar Tarifas'
      },
      {
        id: '4',
        type: 'info',
        title: 'Relatório Semanal Disponível',
        message: 'Seu relatório de inteligência de mercado da semana está pronto para download.',
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        isRead: true,
        priority: 'low',
        category: 'Relatórios'
      },
      {
        id: '5',
        type: 'alert',
        title: 'Fornecedor em Destaque',
        message: 'Novo fornecedor chinês com preços 15% abaixo da média para NCM 8471.30.12.',
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        isRead: true,
        priority: 'medium',
        category: 'Sourcing',
        actionUrl: '/sourcing',
        actionLabel: 'Ver Fornecedor'
      }
    ];

    setNotifications(mockNotifications);
    setLoading(false);
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, isRead: true }
          : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, isRead: true }))
    );
  };

  const filteredNotifications = notifications.filter(notif => {
    switch (activeTab) {
      case 'unread': return !notif.isRead;
      case 'alerts': return notif.type === 'alert' || notif.type === 'warning';
      default: return true;
    }
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'alert': return 'ri-alert-line';
      case 'warning': return 'ri-error-warning-line';
      case 'update': return 'ri-refresh-line';
      case 'info': return 'ri-information-line';
      default: return 'ri-notification-line';
    }
  };

  const getTypeColor = (type: string, priority: string) => {
    if (priority === 'high') {
      return 'text-red-600 bg-red-50';
    } else if (type === 'alert') {
      return 'text-orange-600 bg-orange-50';
    } else if (type === 'warning') {
      return 'text-yellow-600 bg-yellow-50';
    } else if (type === 'update') {
      return 'text-blue-600 bg-blue-50';
    }
    return 'text-gray-600 bg-gray-50';
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInHours = Math.floor((now.getTime() - time.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Agora';
    if (diffInHours === 1) return '1 hora atrás';
    if (diffInHours < 24) return `${diffInHours} horas atrás`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return '1 dia atrás';
    if (diffInDays < 7) return `${diffInDays} dias atrás`;
    
    return time.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white sticky top-0">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <i className="ri-notification-line text-xl text-gray-700"></i>
              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Notificações</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-sm text-blue-600 hover:text-blue-700 px-2 py-1 rounded"
              >
                Marcar todas como lidas
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-white sticky top-16">
          {[
            { id: 'unread', label: 'Não Lidas', count: unreadCount },
            { id: 'alerts', label: 'Alertas', count: notifications.filter(n => n.type === 'alert' || n.type === 'warning').length },
            { id: 'all', label: 'Todas', count: notifications.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                  activeTab === tab.id
                    ? 'bg-blue-100 text-blue-600'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 128px)' }}>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mr-3"></div>
              <span className="text-gray-600">Carregando notificações...</span>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <i className="ri-notification-off-line text-4xl text-gray-300 mb-3"></i>
              <h3 className="font-medium text-gray-900 mb-1">
                {activeTab === 'unread' ? 'Nenhuma notificação não lida' : 
                 activeTab === 'alerts' ? 'Nenhum alerta ativo' : 
                 'Nenhuma notificação'}
              </h3>
              <p className="text-gray-600 text-sm">
                {activeTab === 'unread' ? 'Você está em dia com todas as notificações!' : 
                 activeTab === 'alerts' ? 'Não há alertas críticos no momento.' : 
                 'Suas notificações aparecerão aqui.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                    !notification.isRead ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${getTypeColor(notification.type, notification.priority)}`}>
                      <i className={`${getTypeIcon(notification.type)} text-sm`}></i>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <h4 className={`text-sm font-medium ${!notification.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                          {notification.title}
                        </h4>
                        <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                          {notification.priority === 'high' && (
                            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                          )}
                          {!notification.isRead && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          )}
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {notification.message}
                      </p>
                      
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center space-x-3 text-xs text-gray-500">
                          <span>{notification.category}</span>
                          <span>•</span>
                          <span>{formatTimeAgo(notification.timestamp)}</span>
                        </div>
                        
                        {notification.actionUrl && notification.actionLabel && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs px-3 py-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Aqui você implementaria a navegação
                              console.log('Navegar para:', notification.actionUrl);
                            }}
                          >
                            {notification.actionLabel}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer com estatísticas */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>
              {unreadCount} não lidas • {notifications.length} total
            </span>
            <button
              onClick={loadNotifications}
              className="text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <i className="ri-refresh-line"></i>
              <span>Atualizar</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}