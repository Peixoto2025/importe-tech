
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-client';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  created_at: string;
}

export default function RealtimeNotifications() {
  const [user, setUser] = useState<any>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showToast, setShowToast] = useState<Notification | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // Obter usuário atual
    const getUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (mounted) setUser(user);
      } catch (error) {
        console.error('Error getting user:', error);
      }
    };
    getUser();

    // Listener para mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (mounted) setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, [mounted]);

  useEffect(() => {
    if (!user?.id || !mounted) return;

    // Carregar notificações existentes
    const loadNotifications = async () => {
      try {
        const { data } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5);
        
        if (data && mounted) setNotifications(data);
      } catch (error) {
        console.error('Error loading notifications:', error);
      }
    };

    loadNotifications();

    // Assinatura em tempo real para novas notificações
    const channel = supabase
      .channel('notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${user.id}`
      }, (payload) => {
        if (!mounted) return;
        
        const newNotification = payload.new as Notification;
        
        // Adicionar à lista de notificações
        setNotifications(prev => [newNotification, ...prev.slice(0, 4)]);
        
        // Exibir toast
        setShowToast(newNotification);
        
        // Remover toast após 5 segundos
        const timeout = setTimeout(() => {
          if (mounted) setShowToast(null);
        }, 5000);

        return () => clearTimeout(timeout);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, mounted]);

  const getToastIcon = (type: string) => {
    switch (type) {
      case 'success': return 'ri-check-circle-line text-green-500';
      case 'warning': return 'ri-alert-line text-yellow-500';
      case 'error': return 'ri-error-warning-line text-red-500';
      default: return 'ri-information-line text-blue-500';
    }
  };

  const getToastBg = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-50 border-green-200';
      case 'warning': return 'bg-yellow-50 border-yellow-200';
      case 'error': return 'bg-red-50 border-red-200';
      default: return 'bg-blue-50 border-blue-200';
    }
  };

  const closeToast = () => {
    if (mounted) setShowToast(null);
  };

  if (!mounted) return null;

  return (
    <>
      {/* Toast de notificação */}
      {showToast && (
        <div className="fixed top-4 right-4 z-50 transition-all duration-300">
          <div className={`max-w-sm p-4 rounded-lg border shadow-lg ${getToastBg(showToast.type)}`}>
            <div className="flex items-start space-x-3">
              <i className={`${getToastIcon(showToast.type)} text-xl mt-0.5`}></i>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{showToast.title}</p>
                <p className="text-sm text-gray-600 mt-1">{showToast.message}</p>
              </div>
              <button
                onClick={closeToast}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
