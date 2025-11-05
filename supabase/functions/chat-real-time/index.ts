import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ChatMessage {
  id?: string
  conversation_id: string
  sender_id: string
  sender_type: 'client' | 'consultor' | 'admin'
  message: string
  message_type: 'text' | 'file' | 'system'
  created_at?: string
  read_at?: string
}

interface Conversation {
  id?: string
  client_id: string
  consultor_id?: string
  status: 'waiting' | 'active' | 'closed'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  subject?: string
  created_at?: string
  updated_at?: string
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { action, ...data } = await req.json()

    switch (action) {
      case 'create_conversation':
        return await createConversation(supabaseClient, data)
      case 'send_message':
        return await sendMessage(supabaseClient, data)
      case 'get_conversations':
        return await getConversations(supabaseClient, data)
      case 'get_messages':
        return await getMessages(supabaseClient, data)
      case 'assign_consultor':
        return await assignConsultor(supabaseClient, data)
      case 'update_conversation_status':
        return await updateConversationStatus(supabaseClient, data)
      case 'mark_messages_read':
        return await markMessagesRead(supabaseClient, data)
      case 'get_unread_count':
        return await getUnreadCount(supabaseClient, data)
      default:
        return new Response(JSON.stringify({ error: 'Ação inválida' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })
    }
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})

async function createConversation(supabase: any, data: any) {
  const { client_id, subject, priority = 'normal', initial_message } = data

  // Criar conversa
  const { data: conversation, error: convError } = await supabase
    .from('chat_conversations')
    .insert({
      client_id,
      subject,
      priority,
      status: 'waiting',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .select()
    .single()

  if (convError) throw convError

  // Enviar mensagem inicial
  if (initial_message) {
    const { error: msgError } = await supabase
      .from('chat_messages')
      .insert({
        conversation_id: conversation.id,
        sender_id: client_id,
        sender_type: 'client',
        message: initial_message,
        message_type: 'text',
        created_at: new Date().toISOString()
      })

    if (msgError) throw msgError
  }

  // Notificar consultores disponíveis
  await notifyAvailableConsultors(supabase, conversation)

  return new Response(JSON.stringify({ conversation }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function sendMessage(supabase: any, data: any) {
  const { conversation_id, sender_id, sender_type, message, message_type = 'text' } = data

  // Inserir mensagem
  const { data: newMessage, error: msgError } = await supabase
    .from('chat_messages')
    .insert({
      conversation_id,
      sender_id,
      sender_type,
      message,
      message_type,
      created_at: new Date().toISOString()
    })
    .select()
    .single()

  if (msgError) throw msgError

  // Atualizar timestamp da conversa
  await supabase
    .from('chat_conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', conversation_id)

  // Enviar notificação em tempo real via webhook/push
  await sendRealTimeNotification(supabase, conversation_id, newMessage)

  return new Response(JSON.stringify({ message: newMessage }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function getConversations(supabase: any, data: any) {
  const { consultor_id, status, limit = 50 } = data

  let query = supabase
    .from('chat_conversations')
    .select(`
      *,
      client:profiles!chat_conversations_client_id_fkey(name, email, avatar_url),
      consultor:profiles!chat_conversations_consultor_id_fkey(name, email, avatar_url),
      last_message:chat_messages(message, created_at, sender_type)
    `)
    .order('updated_at', { ascending: false })
    .limit(limit)

  if (consultor_id) {
    query = query.eq('consultor_id', consultor_id)
  }

  if (status) {
    query = query.eq('status', status)
  }

  const { data: conversations, error } = await query

  if (error) throw error

  // Adicionar contagem de mensagens não lidas
  for (let conv of conversations) {
    const { count } = await supabase
      .from('chat_messages')
      .select('*', { count: 'exact', head: true })
      .eq('conversation_id', conv.id)
      .is('read_at', null)
      .neq('sender_type', consultor_id ? 'consultor' : 'client')

    conv.unread_count = count || 0
  }

  return new Response(JSON.stringify({ conversations }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function getMessages(supabase: any, data: any) {
  const { conversation_id, limit = 50, offset = 0 } = data

  const { data: messages, error } = await supabase
    .from('chat_messages')
    .select(`
      *,
      sender:profiles!chat_messages_sender_id_fkey(name, avatar_url)
    `)
    .eq('conversation_id', conversation_id)
    .order('created_at', { ascending: true })
    .range(offset, offset + limit - 1)

  if (error) throw error

  return new Response(JSON.stringify({ messages }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function assignConsultor(supabase: any, data: any) {
  const { conversation_id, consultor_id } = data

  const { error } = await supabase
    .from('chat_conversations')
    .update({
      consultor_id,
      status: 'active',
      updated_at: new Date().toISOString()
    })
    .eq('id', conversation_id)

  if (error) throw error

  // Enviar mensagem do sistema
  await supabase
    .from('chat_messages')
    .insert({
      conversation_id,
      sender_id: consultor_id,
      sender_type: 'system',
      message: 'Consultor entrou na conversa',
      message_type: 'system',
      created_at: new Date().toISOString()
    })

  return new Response(JSON.stringify({ success: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function updateConversationStatus(supabase: any, data: any) {
  const { conversation_id, status } = data

  const { error } = await supabase
    .from('chat_conversations')
    .update({
      status,
      updated_at: new Date().toISOString()
    })
    .eq('id', conversation_id)

  if (error) throw error

  return new Response(JSON.stringify({ success: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function markMessagesRead(supabase: any, data: any) {
  const { conversation_id, user_id, user_type } = data

  const { error } = await supabase
    .from('chat_messages')
    .update({ read_at: new Date().toISOString() })
    .eq('conversation_id', conversation_id)
    .neq('sender_type', user_type)
    .is('read_at', null)

  if (error) throw error

  return new Response(JSON.stringify({ success: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function getUnreadCount(supabase: any, data: any) {
  const { user_id, user_type } = data

  const { count, error } = await supabase
    .from('chat_messages')
    .select('*', { count: 'exact', head: true })
    .neq('sender_type', user_type)
    .is('read_at', null)

  if (error) throw error

  return new Response(JSON.stringify({ unread_count: count || 0 }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function notifyAvailableConsultors(supabase: any, conversation: any) {
  // Buscar consultores online
  const { data: consultors } = await supabase
    .from('profiles')
    .select('id, name, email, push_token')
    .eq('role', 'consultor')
    .eq('status', 'online')

  // Enviar notificações push/email
  for (let consultor of consultors || []) {
    await sendNotification(consultor, {
      title: 'Nova conversa de cliente',
      body: `Cliente iniciou conversa: ${conversation.subject}`,
      data: { conversation_id: conversation.id, type: 'new_chat' }
    })
  }
}

async function sendRealTimeNotification(supabase: any, conversation_id: string, message: any) {
  // Buscar participantes da conversa
  const { data: conversation } = await supabase
    .from('chat_conversations')
    .select('client_id, consultor_id')
    .eq('id', conversation_id)
    .single()

  if (!conversation) return

  // Determinar quem deve receber a notificação
  const recipient_id = message.sender_type === 'client' 
    ? conversation.consultor_id 
    : conversation.client_id

  if (recipient_id) {
    const { data: recipient } = await supabase
      .from('profiles')
      .select('push_token, email')
      .eq('id', recipient_id)
      .single()

    if (recipient?.push_token) {
      await sendNotification(recipient, {
        title: 'Nova mensagem no chat',
        body: message.message.substring(0, 100),
        data: { conversation_id, message_id: message.id, type: 'new_message' }
      })
    }
  }
}

async function sendNotification(user: any, notification: any) {
  // Implementar envio de notificação push
  // Pode usar Firebase FCM, OneSignal, ou outro serviço
  try {
    if (user.push_token) {
      // Exemplo com fetch para serviço de push notification
      await fetch('https://api.push-service.com/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${Deno.env.get('PUSH_SERVICE_KEY')}`
        },
        body: JSON.stringify({
          to: user.push_token,
          ...notification
        })
      })
    }
  } catch (error) {
    console.error('Erro ao enviar notificação:', error)
  }
}