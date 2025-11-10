import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ChatMessage {
  id?: string
  conversation_id: string
  sender_id: string
  sender_type: 'client' | 'consultor' | 'admin' | 'ia'
  message: string
  message_type: 'text' | 'file' | 'system'
  file_url?: string
  created_at?: string
  read_at?: string
}

interface Conversation {
  id?: string
  client_id?: string
  user_id?: string
  subject: string
  type: 'client' | 'consultor' | 'ia'
  status: 'waiting' | 'active' | 'closed'
  priority: 'low' | 'normal' | 'high' | 'urgent'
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
      case 'assign_to':
        return await assignTo(supabaseClient, data)
      case 'close_conversation':
        return await closeConversation(supabaseClient, data)
      case 'mark_messages_read':
        return await markMessagesRead(supabaseClient, data)
      case 'get_unread_count':
        return await getUnreadCount(supabaseClient, data)
      case 'upload_file':
        return await uploadFile(supabaseClient, data)
      default:
        return new Response(JSON.stringify({ error: 'Ação inválida' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })
    }
  } catch (error) {
    console.error('Erro na função chat-real-time:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})

async function createConversation(supabase: any, data: any) {
  const { client_id, user_id, subject, type = 'client', priority = 'normal', initial_message } = data

  // Verificar se já existe conversa ativa do mesmo tipo
  const { data: existingConv } = await supabase
    .from('chat_conversations')
    .select('id')
    .eq(client_id ? 'client_id' : 'user_id', client_id || user_id)
    .eq('type', type)
    .eq('status', 'active')
    .single()

  if (existingConv) {
    return new Response(JSON.stringify({ 
      conversation: existingConv,
      message: 'Conversa existente encontrada' 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }

  // Criar nova conversa
  const conversationData: any = {
    subject,
    type,
    priority,
    status: 'waiting',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }

  if (client_id) conversationData.client_id = client_id
  if (user_id) conversationData.user_id = user_id

  const { data: conversation, error: convError } = await supabase
    .from('chat_conversations')
    .insert(conversationData)
    .select()
    .single()

  if (convError) throw convError

  // Enviar mensagem inicial se fornecida
  if (initial_message) {
    await supabase
      .from('chat_messages')
      .insert({
        conversation_id: conversation.id,
        sender_id: client_id || user_id,
        sender_type: type === 'ia' ? 'client' : type,
        message: initial_message,
        message_type: 'text',
        created_at: new Date().toISOString()
      })

    // Para IA, responder automaticamente
    if (type === 'ia') {
      await generateIAResponse(supabase, conversation.id, initial_message)
    }
  }

  return new Response(JSON.stringify({ conversation }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function sendMessage(supabase: any, data: any) {
  const { conversation_id, sender_id, sender_type, message, message_type = 'text', attachments = [] } = data

  // Inserir mensagem principal
  const messageData = {
    conversation_id,
    sender_id,
    sender_type,
    message,
    message_type,
    created_at: new Date().toISOString()
  }

  const { data: newMessage, error: msgError } = await supabase
    .from('chat_messages')
    .insert(messageData)
    .select()
    .single()

  if (msgError) throw msgError

  // Processar anexos
  for (const attachment of attachments) {
    await supabase
      .from('documents_meta')
      .insert({
        conversation_id,
        filename: attachment.filename,
        file_url: attachment.file_url,
        file_type: attachment.file_type,
        uploaded_by: sender_id,
        created_at: new Date().toISOString()
      })
  }

  // Atualizar timestamp da conversa
  await supabase
    .from('chat_conversations')
    .update({ 
      updated_at: new Date().toISOString(),
      status: 'active'
    })
    .eq('id', conversation_id)

  // Verificar se é conversa com IA e gerar resposta
  const { data: conversation } = await supabase
    .from('chat_conversations')
    .select('type')
    .eq('id', conversation_id)
    .single()

  if (conversation?.type === 'ia' && sender_type !== 'ia') {
    setTimeout(() => generateIAResponse(supabase, conversation_id, message), 1000)
  }

  return new Response(JSON.stringify({ message: newMessage }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function getConversations(supabase: any, data: any) {
  const { user_id, user_type, type, status, limit = 50 } = data

  let query = supabase
    .from('chat_conversations')
    .select(`
      *,
      client:profiles!chat_conversations_client_id_fkey(id, name, email, avatar_url),
      user:profiles!chat_conversations_user_id_fkey(id, name, email, avatar_url),
      last_message:chat_messages(message, created_at, sender_type, message_type)
    `)
    .order('updated_at', { ascending: false })
    .limit(limit)

  // Filtrar por usuário baseado no tipo
  if (user_type === 'admin') {
    // Admin vê todas as conversas (aplicar RLS)
  } else if (user_type === 'client') {
    query = query.eq('client_id', user_id)
  } else {
    query = query.eq('user_id', user_id)
  }

  if (type) {
    query = query.eq('type', type)
  }

  if (status) {
    query = query.eq('status', status)
  }

  const { data: conversations, error } = await query

  if (error) throw error

  // Adicionar contagem de mensagens não lidas
  for (let conv of conversations || []) {
    const { count } = await supabase
      .from('chat_messages')
      .select('*', { count: 'exact', head: true })
      .eq('conversation_id', conv.id)
      .is('read_at', null)
      .neq('sender_id', user_id)

    conv.unread_count = count || 0
    conv.last_message = conv.last_message?.[0] || null
  }

  return new Response(JSON.stringify({ conversations: conversations || [] }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function getMessages(supabase: any, data: any) {
  const { conversation_id, limit = 50, cursor } = data

  let query = supabase
    .from('chat_messages')
    .select(`
      *,
      sender:profiles!chat_messages_sender_id_fkey(id, name, avatar_url)
    `)
    .eq('conversation_id', conversation_id)
    .order('created_at', { ascending: true })

  if (cursor) {
    query = query.gt('created_at', cursor)
  }

  query = query.limit(limit)

  const { data: messages, error } = await query

  if (error) throw error

  return new Response(JSON.stringify({ messages: messages || [] }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function assignTo(supabase: any, data: any) {
  const { conversation_id, admin_id } = data

  const { error } = await supabase
    .from('chat_conversations')
    .update({
      assigned_to: admin_id,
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
      sender_id: admin_id,
      sender_type: 'system',
      message: 'Conversa atribuída a um consultor',
      message_type: 'system',
      created_at: new Date().toISOString()
    })

  return new Response(JSON.stringify({ success: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function closeConversation(supabase: any, data: any) {
  const { conversation_id, closed_by } = data

  const { error } = await supabase
    .from('chat_conversations')
    .update({
      status: 'closed',
      closed_by,
      closed_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq('id', conversation_id)

  if (error) throw error

  return new Response(JSON.stringify({ success: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function markMessagesRead(supabase: any, data: any) {
  const { conversation_id, user_id } = data

  const { error } = await supabase
    .from('chat_messages')
    .update({ read_at: new Date().toISOString() })
    .eq('conversation_id', conversation_id)
    .neq('sender_id', user_id)
    .is('read_at', null)

  if (error) throw error

  return new Response(JSON.stringify({ success: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function getUnreadCount(supabase: any, data: any) {
  const { user_id } = data

  const { count, error } = await supabase
    .from('chat_messages')
    .select('*', { count: 'exact', head: true })
    .neq('sender_id', user_id)
    .is('read_at', null)

  if (error) throw error

  return new Response(JSON.stringify({ unread_count: count || 0 }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function uploadFile(supabase: any, data: any) {
  const { file_data, filename, conversation_id, uploaded_by } = data

  try {
    // Upload para Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('chat-files')
      .upload(`${conversation_id}/${Date.now()}-${filename}`, file_data)

    if (uploadError) throw uploadError

    // Obter URL pública
    const { data: urlData } = supabase.storage
      .from('chat-files')
      .getPublicUrl(uploadData.path)

    return new Response(JSON.stringify({ 
      file_url: urlData.publicUrl,
      filename 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (error) {
    throw new Error(`Erro no upload: ${error.message}`)
  }
}

async function generateIAResponse(supabase: any, conversation_id: string, userMessage: string) {
  // Sistema de IA simples baseado em palavras-chave
  const responses = {
    'ncm': 'Para classificar produtos no NCM, você precisa identificar o material principal e a função do produto. Posso ajudar com códigos específicos se você me disser qual produto está importando.',
    'imposto': 'Os principais impostos na importação são: II (Imposto de Importação), IPI, PIS/COFINS e ICMS. O valor varia conforme o NCM do produto. Quer que eu calcule para um produto específico?',
    'radar': 'Para obter o RADAR, você precisa estar com CNPJ ativo e ter as certidões negativas em dia. Existem 3 modalidades: Expresso (até US$ 50k), Limitado (até US$ 150k) e Ilimitado. Qual modalidade você precisa?',
    'documento': 'Os documentos básicos para importação são: Invoice Comercial, Packing List, Bill of Lading (BL) e Certificado de Origem. Alguns produtos exigem certificações específicas (Anatel, Anvisa, Inmetro).',
    'prazo': 'O prazo médio de importação é de 45-60 dias via marítima e 20-30 dias via aérea. Isso inclui produção, transporte e desembaraço aduaneiro. Posso detalhar cada etapa se precisar.',
    'default': 'Sou especialista em importação e posso ajudar com: NCM, impostos, RADAR, documentação, prazos, procedimentos aduaneiros e muito mais. Sobre o que você gostaria de saber?'
  }

  const lowerMessage = userMessage.toLowerCase()
  let response = responses.default

  for (const [keyword, keywordResponse] of Object.entries(responses)) {
    if (keyword !== 'default' && lowerMessage.includes(keyword)) {
      response = keywordResponse
      break
    }
  }

  // Inserir resposta da IA
  await supabase
    .from('chat_messages')
    .insert({
      conversation_id,
      sender_id: 'ia-assistant',
      sender_type: 'ia',
      message: response,
      message_type: 'text',
      created_at: new Date().toISOString()
    })
}