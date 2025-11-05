import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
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
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    const { query, embedding, conversation_id } = await req.json()

    if (!query || !embedding) {
      return new Response(
        JSON.stringify({ error: 'Query e embedding são obrigatórios' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Buscar chunks similares usando busca vetorial
    const { data: chunks, error: searchError } = await supabase
      .rpc('match_chunks', {
        query_embedding: embedding,
        match_threshold: 0.7,
        match_count: 5
      })

    if (searchError) {
      console.error('Erro na busca vetorial:', searchError)
      return new Response(
        JSON.stringify({ error: 'Erro na busca de conhecimento' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Buscar informações dos documentos relacionados
    const docIds = [...new Set(chunks?.map(chunk => chunk.doc_id) || [])]
    const { data: docs, error: docsError } = await supabase
      .from('docs')
      .select('id, title, url, source')
      .in('id', docIds)

    if (docsError) {
      console.error('Erro ao buscar documentos:', docsError)
    }

    // Criar mapa de documentos para facilitar o lookup
    const docsMap = new Map()
    docs?.forEach(doc => docsMap.set(doc.id, doc))

    // Preparar contexto com chunks e suas fontes
    const context = chunks?.map(chunk => ({
      content: chunk.content,
      similarity: chunk.similarity,
      doc: docsMap.get(chunk.doc_id)
    })) || []

    // Log da busca para análise
    await supabase
      .from('chat_search_logs')
      .insert({
        query,
        chunks_found: chunks?.length || 0,
        conversation_id,
        executed_at: new Date().toISOString()
      })

    return new Response(
      JSON.stringify({
        context,
        sources: docs || [],
        chunks_count: chunks?.length || 0
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Erro no chat RAG:', error)
    return new Response(
      JSON.stringify({ error: 'Erro interno do servidor' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})