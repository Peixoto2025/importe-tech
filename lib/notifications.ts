import { supabase } from '@/lib/supabase-client';

export interface NotificationData {
  type: string;
  title: string;
  body: string;
  metadata?: Record<string, any>;
}

export interface CreateNotificationParams extends NotificationData {
  users: string[];
}

export class NotificationService {
  static async createNotification(params: CreateNotificationParams) {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session?.access_token) {
        throw new Error('Usuário não autenticado');
      }

      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(params)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao criar notificação');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao criar notificação:', error);
      throw error;
    }
  }

  static async getNotifications() {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session?.access_token) {
        throw new Error('Usuário não autenticado');
      }

      const response = await fetch('/api/notifications', {
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao buscar notificações');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
      throw error;
    }
  }

  static async markAsRead(notificationId: string) {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session?.access_token) {
        throw new Error('Usuário não autenticado');
      }

      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao marcar como lida');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
      throw error;
    }
  }

  // Métodos de conveniência para tipos específicos de notificação
  static async notifyRFQResponse(userIds: string[], rfqId: string, supplierName: string) {
    return this.createNotification({
      users: userIds,
      type: 'rfq',
      title: 'Nova resposta de fornecedor',
      body: `${supplierName} respondeu sua solicitação de cotação`,
      metadata: { rfq_id: rfqId, supplier_name: supplierName }
    });
  }

  static async notifyNewDocument(userIds: string[], documentId: string, documentType: string) {
    return this.createNotification({
      users: userIds,
      type: 'document',
      title: 'Novo documento recebido',
      body: `Um novo ${documentType} foi adicionado à sua conta`,
      metadata: { document_id: documentId, document_type: documentType }
    });
  }

  static async notifyNewMessage(userIds: string[], conversationId: string, senderName: string) {
    return this.createNotification({
      users: userIds,
      type: 'chat',
      title: 'Nova mensagem',
      body: `${senderName} enviou uma nova mensagem`,
      metadata: { conversation_id: conversationId, sender_name: senderName }
    });
  }

  static async notifySystemUpdate(userIds: string[], version: string, features: string[]) {
    return this.createNotification({
      users: userIds,
      type: 'system',
      title: 'Sistema atualizado',
      body: `Nova versão ${version} disponível com melhorias`,
      metadata: { version, features }
    });
  }
}