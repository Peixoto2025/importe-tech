
'use client';

import { supabase } from '@/lib/supabase-client';
import { RealtimeChannel } from '@supabase/supabase-js';

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_type: 'client' | 'consultor' | 'admin' | 'system';
  message: string;
  message_type: 'text' | 'file' | 'image' | 'system';
  file_url?: string;
  read_at?: string;
  created_at: string;
  sender_name?: string;
  sender_avatar?: string;
}

export interface ChatConversation {
  id: string;
  client_id: string;
  consultor_id?: string;
  status: 'waiting' | 'active' | 'closed';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  subject?: string;
  created_at: string;
  updated_at: string;
  client_name?: string;
  client_avatar?: string;
  consultor_name?: string;
  consultor_avatar?: string;
  unread_count?: number;
  last_message?: string;
  last_message_time?: string;
}

export interface UserPresence {
  user_id: string;
  status: 'online' | 'offline' | 'away';
  last_seen: string;
  push_token?: string;
  updated_at: string;
}

// Função corrigida para buscar conversas usando Supabase diretamente
export async function getConversations(params?: {
  consultor_id?: string;
  client_id?: string;
  status?: 'waiting' | 'active' | 'closed';
  limit?: number;
}): Promise<ChatConversation[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado');

  let query = supabase
    .from('chat_conversations')
    .select(`
      id, 
      subject, 
      status, 
      priority, 
      created_at, 
      updated_at, 
      client_id, 
      consultor_id,
      profiles!client_id(
        full_name,
        avatar_url
      )
    `)
    .order('updated_at', { ascending: false });

  // Aplicar filtros se fornecidos
  if (params?.client_id) {
    query = query.eq('client_id', params.client_id);
  }
  if (params?.consultor_id) {
    query = query.eq('consultor_id', params.consultor_id);
  }
  if (params?.status) {
    query = query.eq('status', params.status);
  }
  
  const limit = params?.limit || 100;
  query = query.limit(limit);

  const { data, error } = await query;
  
  if (error) {
    console.error('Supabase getConversations:', error);
    throw new Error('DB: ' + error.message);
  }

  return data || [];
}

// Função para buscar mensagens de uma conversa
export async function getMessages(conversation_id: string, limit = 50): Promise<ChatMessage[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado');

  const { data, error } = await supabase
    .from('chat_messages')
    .select(`
      id,
      conversation_id,
      sender_id,
      sender_type,
      message,
      message_type,
      file_url,
      read_at,
      created_at,
      profiles!sender_id(
        full_name,
        avatar_url
      )
    `)
    .eq('conversation_id', conversation_id)
    .order('created_at', { ascending: true })
    .limit(limit);

  if (error) {
    console.error('Erro ao buscar mensagens:', error);
    throw new Error('DB: ' + error.message);
  }

  return data || [];
}

// Função para criar nova conversa
export async function createConversation(params: {
  client_id: string;
  subject?: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  initial_message?: string;
}): Promise<ChatConversation> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado');

  const { data, error } = await supabase
    .from('chat_conversations')
    .insert({
      client_id: params.client_id,
      subject: params.subject || 'Nova Conversa',
      priority: params.priority || 'normal',
      status: 'waiting'
    })
    .select()
    .single();

  if (error) {
    console.error('Erro ao criar conversa:', error);
    throw new Error('Erro ao criar conversa: ' + error.message);
  }

  // Enviar mensagem inicial se fornecida
  if (params.initial_message) {
    await sendMessage({
      conversation_id: data.id,
      sender_id: params.client_id,
      sender_type: 'client',
      message: params.initial_message
    });
  }

  return data;
}

// Função para enviar mensagem
export async function sendMessage(params: {
  conversation_id: string;
  sender_id: string;
  sender_type: 'client' | 'consultor' | 'admin';
  message: string;
  message_type?: 'text' | 'file' | 'image';
  file_url?: string;
}): Promise<ChatMessage> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado');

  const { data, error } = await supabase
    .from('chat_messages')
    .insert({
      conversation_id: params.conversation_id,
      sender_id: params.sender_id,
      sender_type: params.sender_type,
      message: params.message,
      message_type: params.message_type || 'text',
      file_url: params.file_url
    })
    .select()
    .single();

  if (error) {
    console.error('Erro ao enviar mensagem:', error);
    throw new Error('Erro ao enviar mensagem: ' + error.message);
  }

  // Atualizar timestamp da conversa
  await supabase
    .from('chat_conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', params.conversation_id);

  return data;
}

// Função para marcar mensagens como lidas
export async function markMessagesRead(conversation_id: string, user_id: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado');

  const { error } = await supabase
    .from('chat_messages')
    .update({ read_at: new Date().toISOString() })
    .eq('conversation_id', conversation_id)
    .neq('sender_id', user_id)
    .is('read_at', null);

  if (error) {
    console.error('Erro ao marcar como lido:', error);
    throw new Error('Erro ao marcar como lido: ' + error.message);
  }
}

class ChatRealtimeManager {
  private channels: Map<string, RealtimeChannel> = new Map();
  private messageCallbacks: Map<string, (message: ChatMessage) => void> = new Map();
  private presenceCallbacks: Map<string, (presence: UserPresence[]) => void> = new Map();
  private conversationCallbacks: Map<string, (conversation: ChatConversation) => void> = new Map();

  // Subscrever mensagens em tempo real
  subscribeToMessages(conversation_id: string, callback: (message: ChatMessage) => void): () => void {
    const channelName = `chat-messages-${conversation_id}`;
    
    // Remover canal existente se houver
    if (this.channels.has(channelName)) {
      const existingChannel = this.channels.get(channelName);
      existingChannel?.unsubscribe();
      this.channels.delete(channelName);
      this.messageCallbacks.delete(channelName);
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversation_id}`
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;
          callback(newMessage);
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`Conectado ao canal de mensagens: ${channelName}`);
        }
      });

    this.channels.set(channelName, channel);
    this.messageCallbacks.set(channelName, callback);

    return () => {
      channel.unsubscribe();
      this.channels.delete(channelName);
      this.messageCallbacks.delete(channelName);
    };
  }

  // Subscrever mudanças em conversas
  subscribeToConversations(callback: (conversation: ChatConversation) => void): () => void {
    const channelName = 'chat-conversations';
    
    // Remover canal existente se houver
    if (this.channels.has(channelName)) {
      const existingChannel = this.channels.get(channelName);
      existingChannel?.unsubscribe();
      this.channels.delete(channelName);
      this.conversationCallbacks.delete(channelName);
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_conversations'
        },
        (payload) => {
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            const conversation = payload.new as ChatConversation;
            callback(conversation);
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Conectado ao canal de conversas');
        }
      });

    this.channels.set(channelName, channel);
    this.conversationCallbacks.set(channelName, callback);

    return () => {
      channel.unsubscribe();
      this.channels.delete(channelName);
      this.conversationCallbacks.delete(channelName);
    };
  }

  // Subscrever presença de usuários
  subscribeToPresence(callback: (presence: UserPresence[]) => void): () => void {
    const channelName = 'user-presence';
    
    // Remover canal existente se houver
    if (this.channels.has(channelName)) {
      const existingChannel = this.channels.get(channelName);
      existingChannel?.unsubscribe();
      this.channels.delete(channelName);
      this.presenceCallbacks.delete(channelName);
    }

    const channel = supabase
      .channel(channelName)
      .on('presence', { event: 'sync' }, () => {
        const newState = channel.presenceState();
        const presenceList: UserPresence[] = [];
        
        Object.keys(newState).forEach((userId) => {
          const presence = newState[userId][0] as UserPresence;
          presenceList.push(presence);
        });
        
        callback(presenceList);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('Usuário entrou:', key);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('Usuário saiu:', key);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Conectado ao canal de presença');
        }
      });

    this.channels.set(channelName, channel);
    this.presenceCallbacks.set(channelName, callback);

    return () => {
      channel.unsubscribe();
      this.channels.delete(channelName);
      this.presenceCallbacks.delete(channelName);
    };
  }

  // Atualizar presença do usuário
  async updateUserPresence(user_id: string, status: 'online' | 'offline' | 'away', push_token?: string): Promise<void> {
    try {
      const channelName = 'user-presence';
      let channel = this.channels.get(channelName);
      
      if (!channel) {
        channel = supabase.channel(channelName);
        await new Promise((resolve) => {
          channel!.subscribe((status) => {
            if (status === 'SUBSCRIBED') {
              resolve(true);
            }
          });
        });
        this.channels.set(channelName, channel);
      }

      if (channel.state === 'joined') {
        await channel.track({
          user_id,
          status,
          last_seen: new Date().toISOString(),
          push_token,
          updated_at: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Erro ao atualizar presença:', error);
    }
  }

  // Desconectar todos os canais
  disconnect(): void {
    this.channels.forEach((channel) => {
      channel.unsubscribe();
    });
    this.channels.clear();
    this.messageCallbacks.clear();
    this.presenceCallbacks.clear();
    this.conversationCallbacks.clear();
  }

  // Métodos delegados para as funções
  async getConversations(params?: any) {
    return getConversations(params);
  }

  async getMessages(conversation_id: string) {
    return getMessages(conversation_id);
  }

  async createConversation(params: any) {
    return createConversation(params);
  }

  async sendMessage(params: any) {
    return sendMessage(params);
  }

  async markMessagesRead(conversation_id: string, user_id: string) {
    return markMessagesRead(conversation_id, user_id);
  }
}

// Instância singleton
export const chatRealtimeManager = new ChatRealtimeManager();

// Hook para usar o chat real-time
export function useChatRealtime() {
  return chatRealtimeManager;
}
