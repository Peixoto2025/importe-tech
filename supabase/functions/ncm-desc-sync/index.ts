import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('Iniciando sincronização de NCM descriptions...')
    
    // Buscar dados oficiais da Receita Federal
    const url = 'https://portalunico.siscomex.gov.br/classif/api/publico/nomenclatura/download/json'
    const res = await fetch(url)
    
    if (!res.ok) {
      console.error('Erro ao buscar dados da Receita:', res.status)
      return new Response(JSON.stringify({ error: 'Falha ao buscar dados oficiais' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const json = await res.json() as any[]
    console.log(`Recebidos ${json.length} registros da Receita Federal`)

    // Conectar ao Supabase
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Preparar dados para inserção
    const rows = json
      .filter(x => x.codigo && x.descricao)
      .map(x => ({
        ncm: x.codigo?.slice(0, 8),
        descricao: x.descricao?.trim(),
        atualizado_em: new Date().toISOString()
      }))
      .filter(x => x.ncm && x.ncm.length === 8)

    console.log(`Processando ${rows.length} registros válidos...`)

    let processedCount = 0
    let errorCount = 0

    // Inserir em lotes de 500
    for (let i = 0; i < rows.length; i += 500) {
      const chunk = rows.slice(i, i + 500)
      
      const { error } = await supabase
        .from('ref_ncm_desc')
        .upsert(chunk, { onConflict: 'ncm' })

      if (error) {
        console.error(`Erro no lote ${Math.floor(i/500) + 1}:`, error)
        errorCount++
      } else {
        processedCount += chunk.length
        console.log(`Lote ${Math.floor(i/500) + 1} processado: ${chunk.length} registros`)
      }
    }

    return new Response(JSON.stringify({
      success: true,
      message: 'Sincronização concluída',
      stats: {
        total_received: json.length,
        valid_records: rows.length,
        processed: processedCount,
        errors: errorCount
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Erro na sincronização:', error)
    return new Response(JSON.stringify({
      error: 'Erro interno na sincronização',
      details: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})