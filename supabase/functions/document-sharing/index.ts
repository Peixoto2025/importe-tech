import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Verificar usuário autenticado
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { method } = req
    const url = new URL(req.url)
    const action = url.searchParams.get('action')

    switch (method) {
      case 'POST':
        if (action === 'share') {
          return await handleDocumentShare(req, supabaseClient, user)
        } else if (action === 'create-public-link') {
          return await handleCreatePublicLink(req, supabaseClient, user)
        }
        break
      
      case 'GET':
        if (action === 'public-view') {
          return await handlePublicView(req, supabaseClient)
        }
        break
      
      case 'DELETE':
        if (action === 'revoke-link') {
          return await handleRevokePublicLink(req, supabaseClient, user)
        }
        break
    }

    return new Response(
      JSON.stringify({ error: 'Action not found' }),
      { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function handleDocumentShare(req: Request, supabaseClient: any, user: any) {
  const { documentId, email, message, expiresIn } = await req.json()

  if (!documentId || !email) {
    return new Response(
      JSON.stringify({ error: 'Document ID and email are required' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  // Verificar se o documento pertence ao usuário
  const { data: document, error: docError } = await supabaseClient
    .from('user_documents')
    .select('*')
    .eq('id', documentId)
    .eq('user_id', user.id)
    .single()

  if (docError || !document) {
    return new Response(
      JSON.stringify({ error: 'Document not found or unauthorized' }),
      { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  // Gerar URL assinada para o documento
  const expirationTime = expiresIn || 24 * 60 * 60 // 24 horas por padrão
  const { data: signedUrlData, error: urlError } = await supabaseClient.storage
    .from('documents')
    .createSignedUrl(document.file_path, expirationTime)

  if (urlError) {
    return new Response(
      JSON.stringify({ error: 'Failed to generate signed URL' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  // Aqui você integraria com um serviço de email real
  // Por enquanto, vamos simular o envio
  console.log('Enviando email para:', email)
  console.log('Documento:', document.file_name)
  console.log('URL:', signedUrlData.signedUrl)
  console.log('Mensagem:', message)

  // Log do compartilhamento
  const { error: logError } = await supabaseClient
    .from('document_shares')
    .insert({
      document_id: documentId,
      shared_by: user.id,
      shared_with_email: email,
      message: message,
      expires_at: new Date(Date.now() + expirationTime * 1000).toISOString(),
      signed_url: signedUrlData.signedUrl
    })

  return new Response(
    JSON.stringify({ 
      success: true, 
      message: 'Document shared successfully',
      expiresAt: new Date(Date.now() + expirationTime * 1000).toISOString()
    }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function handleCreatePublicLink(req: Request, supabaseClient: any, user: any) {
  const { documentId, expiresIn, password } = await req.json()

  if (!documentId) {
    return new Response(
      JSON.stringify({ error: 'Document ID is required' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  // Verificar documento
  const { data: document, error: docError } = await supabaseClient
    .from('user_documents')
    .select('*')
    .eq('id', documentId)
    .eq('user_id', user.id)
    .single()

  if (docError || !document) {
    return new Response(
      JSON.stringify({ error: 'Document not found or unauthorized' }),
      { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  // Gerar token único para link público
  const publicToken = crypto.randomUUID()
  const expirationTime = expiresIn || 7 * 24 * 60 * 60 // 7 dias por padrão

  // Salvar link público
  const { data: publicLink, error: linkError } = await supabaseClient
    .from('document_public_links')
    .insert({
      document_id: documentId,
      created_by: user.id,
      public_token: publicToken,
      password_hash: password ? await hashPassword(password) : null,
      expires_at: new Date(Date.now() + expirationTime * 1000).toISOString(),
      view_count: 0,
      is_active: true
    })
    .select()
    .single()

  if (linkError) {
    return new Response(
      JSON.stringify({ error: 'Failed to create public link' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  const publicUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/document-sharing?action=public-view&token=${publicToken}`

  return new Response(
    JSON.stringify({ 
      success: true,
      publicUrl,
      token: publicToken,
      expiresAt: publicLink.expires_at
    }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function handlePublicView(req: Request, supabaseClient: any) {
  const url = new URL(req.url)
  const token = url.searchParams.get('token')
  const password = url.searchParams.get('password')

  if (!token) {
    return new Response('Token required', { status: 400 })
  }

  // Buscar link público
  const { data: publicLink, error: linkError } = await supabaseClient
    .from('document_public_links')
    .select(`
      *,
      user_documents (
        file_name,
        file_path,
        mime_type,
        file_size
      )
    `)
    .eq('public_token', token)
    .eq('is_active', true)
    .gte('expires_at', new Date().toISOString())
    .single()

  if (linkError || !publicLink) {
    return new Response('Link not found or expired', { status: 404 })
  }

  // Verificar senha se necessário
  if (publicLink.password_hash && (!password || !await verifyPassword(password, publicLink.password_hash))) {
    return new Response('Password required', { status: 401 })
  }

  // Incrementar contador de visualizações
  await supabaseClient
    .from('document_public_links')
    .update({ view_count: publicLink.view_count + 1 })
    .eq('id', publicLink.id)

  // Gerar URL assinada para o documento
  const { data: signedUrlData, error: urlError } = await supabaseClient.storage
    .from('documents')
    .createSignedUrl(publicLink.user_documents.file_path, 3600) // 1 hora

  if (urlError) {
    return new Response('Failed to access document', { status: 500 })
  }

  // Retornar documento ou redirecionar
  return Response.redirect(signedUrlData.signedUrl)
}

async function handleRevokePublicLink(req: Request, supabaseClient: any, user: any) {
  const { token } = await req.json()

  if (!token) {
    return new Response(
      JSON.stringify({ error: 'Token is required' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  const { error } = await supabaseClient
    .from('document_public_links')
    .update({ is_active: false })
    .eq('public_token', token)
    .eq('created_by', user.id)

  if (error) {
    return new Response(
      JSON.stringify({ error: 'Failed to revoke link' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  return new Response(
    JSON.stringify({ success: true, message: 'Link revoked successfully' }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password)
  return passwordHash === hash
}