'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-client';

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  metadata?: any;
  created_at: string;
}

export default function RealtimeNotifications() {
  const [user, setUser] = useState<any>(null);
  const [showToast, setShowToast] = useState<Notification | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const getUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (mounted) setUser(user);
      } catch (error) {
        console.error('Error getting user:', error);
      }
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (mounted) setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, [mounted]);

  useEffect(() => {
    if (!user?.id || !mounted) return;

    // Subscription para novas notificações em tempo real
    const channel = supabase
      .channel('realtime_notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'user_notifications',
        filter: `user_id=eq.${user.id}`
      }, async (payload) => {
        if (!mounted) return;
        
        try {
          // Buscar dados completos da notificação
          const { data: notificationData } = await supabase
            .from('notifications')
            .select('*')
            .eq('id', payload.new.notification_id)
            .single();

          if (notificationData) {
            const notification: Notification = {
              id: notificationData.id,
              type: notificationData.type,
              title: notificationData.title,
              body: notificationData.body,
              metadata: notificationData.metadata,
              created_at: notificationData.created_at
            };

            // Exibir toast
            setShowToast(notification);
            
            // Reproduzir som de notificação (opcional)
            try {
              const audio = new Audio('/notification-sound.mp3');
              audio.volume = 0.3;
              audio.play().catch(() => {
                // Ignorar erro se não conseguir reproduzir
              });
            } catch (error) {
              // Ignorar erro de áudio
            }
            
            // Remover toast após 5 segundos
            const timeout = setTimeout(() => {
              if (mounted) setShowToast(null);
            }, 5000);

            return () => clearTimeout(timeout);
          }
        } catch (error) {
          console.error('Erro ao processar notificação em tempo real:', error);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, mounted]);

  const getToastIcon = (type: string) => {
    switch (type) {
      case 'rfq': return 'ri-mail-line text-blue-500';
      case 'system': return 'ri-settings-line text-gray-500';
      case 'document': return 'ri-file-line text-indigo-500';
      case 'chat': return 'ri-chat-3-line text-green-500';
      case 'payment': return 'ri-money-dollar-line text-purple-500';
      default: return 'ri-notification-line text-blue-500';
    }
  };

  const getToastBg = (type: string) => {
    switch (type) {
      case 'rfq': return 'bg-blue-50 border-blue-200';
      case 'system': return 'bg-gray-50 border-gray-200';
      case 'document': return 'bg-indigo-50 border-indigo-200';
      case 'chat': return 'bg-green-50 border-green-200';
      case 'payment': return 'bg-purple-50 border-purple-200';
      default: return 'bg-blue-50 border-blue-200';
    }
  };

  const closeToast = () => {
    if (mounted) setShowToast(null);
  };

  const handleToastClick = () => {
    if (!showToast) return;
    
    // Redirecionar baseado no tipo de notificação
    switch (showToast.type) {
      case 'rfq':
        if (showToast.metadata?.rfq_id) {
          window.location.href = '/admin/requests';
        }
        break;
      case 'document':
        if (showToast.metadata?.document_id) {
          window.location.href = '/documents';
        }
        break;
      case 'chat':
        if (showToast.metadata?.conversation_id) {
          window.location.href = '/chat';
        }
        break;
      default:
        // Abrir centro de notificações
        break;
    }
    
    closeToast();
  };

  if (!mounted || !showToast) return null;

  return (
    <div className="fixed top-4 right-4 z-50 transition-all duration-300 animate-in slide-in-from-right">
      <div 
        className={`max-w-sm p-4 rounded-lg border shadow-lg cursor-pointer hover:shadow-xl transition-shadow ${getToastBg(showToast.type)}`}
        onClick={handleToastClick}
      >
        <div className="flex items-start space-x-3">
          <i className={`${getToastIcon(showToast.type)} text-xl mt-0.5`}></i>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 truncate">{showToast.title}</p>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{showToast.body}</p>
            {showToast.metadata?.rfq_id && (
              <p className="text-xs text-gray-500 mt-1">
                {showToast.metadata.rfq_id}
              </p>
            )}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              closeToast();
            }}
            className="text-gray-400 hover:text-gray-600 flex-shrink-0"
          >
            <i className="ri-close-line"></i>
          </button>
        </div>
      </div>
    </div>
  );
}