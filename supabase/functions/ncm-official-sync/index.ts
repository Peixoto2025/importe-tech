import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface NCMOfficialData {
  codigo: string;
  descricao: string;
  aliquota_ii: number;
  aliquota_ipi: number;
  fonte: string;
  status: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { codigo } = await req.json()
    const cleanCode = codigo.replace(/\D/g, '').padEnd(8, '0')

    console.log(`🔍 Buscando NCM oficial: ${cleanCode}`)

    // Estratégia 1: ComexStat (MDIC)
    let officialData = await fetchFromComexStat(cleanCode)
    
    // Estratégia 2: Siscomex Portal Único
    if (!officialData) {
      officialData = await fetchFromSiscomex(cleanCode)
    }

    // Estratégia 3: Receita Federal (Consulta NCM)
    if (!officialData) {
      officialData = await fetchFromRFB(cleanCode)
    }

    // Se encontrou dados oficiais, atualiza na base
    if (officialData) {
      await updateSupabaseNCM(supabaseClient, officialData)
      
      return new Response(
        JSON.stringify({
          success: true,
          data: officialData,
          fonte: 'oficial',
          message: `NCM ${cleanCode} atualizado com dados oficiais`
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      )
    }

    // Fallback: busca na base Supabase
    console.log(`⚠️ APIs oficiais indisponíveis, usando dados Supabase`)
    
    const { data: supabaseData, error } = await supabaseClient
      .from('v_ncm_full')
      .select('*')
      .eq('codigo_ncm', cleanCode)
      .single()

    if (error || !supabaseData) {
      // Busca parcial
      const { data: partialData } = await supabaseClient
        .from('v_ncm_full')
        .select('*')
        .ilike('codigo_ncm', `${cleanCode.substring(0, 6)}%`)
        .limit(1)
        .single()

      if (partialData) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              codigo: partialData.codigo_ncm,
              descricao: partialData.descricao,
              aliquota_ii: partialData.aliquota_ii || 10,
              aliquota_ipi: partialData.aliquota_ipi || 5,
              aliquota_pis: partialData.aliquota_pis || 2.1,
              aliquota_cofins: partialData.aliquota_cofins || 9.65,
              fonte: 'supabase',
              status: 'fallback'
            },
            fonte: 'supabase',
            message: 'Dados da base local Supabase (NF-e)'
          }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )
      }
    }

    if (supabaseData) {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            codigo: supabaseData.codigo_ncm,
            descricao: supabaseData.descricao,
            aliquota_ii: supabaseData.aliquota_ii || 10,
            aliquota_ipi: supabaseData.aliquota_ipi || 5,
            aliquota_pis: supabaseData.aliquota_pis || 2.1,
            aliquota_cofins: supabaseData.aliquota_cofins || 9.65,
            fonte: 'supabase',
            status: 'fallback'
          },
          fonte: 'supabase',
          message: 'Dados da base local Supabase (NF-e)'
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      )
    }

    return new Response(
      JSON.stringify({
        success: false,
        error: 'NCM não encontrado em nenhuma fonte',
        codigo: cleanCode
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 404 
      }
    )

  } catch (error) {
    console.error('❌ Erro na busca NCM:', error)
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        message: 'Erro interno na busca de NCM'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})

async function fetchFromComexStat(codigo: string): Promise<NCMOfficialData | null> {
  try {
    console.log(`🌐 Tentando ComexStat para NCM: ${codigo}`)
    
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)

    const response = await fetch(`https://api.comexstat.mdic.gov.br/public/ncm/${codigo}`, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ImportEasy-NCM-Sync/1.0'
      }
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      console.log(`⚠️ ComexStat erro: ${response.status}`)
      return null
    }

    const data = await response.json()
    const ncmData = data.data?.[0]

    if (!ncmData) {
      console.log(`⚠️ ComexStat: NCM ${codigo} não encontrado`)
      return null
    }

    console.log(`✅ ComexStat: NCM ${codigo} encontrado`)
    return {
      codigo: ncmData.ncm,
      descricao: ncmData.description,
      aliquota_ii: ncmData.import_duty || 10,
      aliquota_ipi: ncmData.ipi_rate || 5,
      fonte: 'comexstat',
      status: 'online'
    }
  } catch (error) {
    console.log(`❌ ComexStat erro: ${error.message}`)
    return null
  }
}

async function fetchFromSiscomex(codigo: string): Promise<NCMOfficialData | null> {
  try {
    console.log(`🌐 Tentando Siscomex para NCM: ${codigo}`)
    
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)

    const response = await fetch(`https://portalunico.siscomex.gov.br/classif/api/public/ncm/pesquisar?codigo=${codigo}`, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ImportEasy-NCM-Sync/1.0'
      }
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      console.log(`⚠️ Siscomex erro: ${response.status}`)
      return null
    }

    const data = await response.json()
    const ncmItem = data.resultados?.[0]

    if (!ncmItem) {
      console.log(`⚠️ Siscomex: NCM ${codigo} não encontrado`)
      return null
    }

    console.log(`✅ Siscomex: NCM ${codigo} encontrado`)
    return {
      codigo: ncmItem.codigo,
      descricao: ncmItem.descricao,
      aliquota_ii: ncmItem.tarifaImportacao || 10,
      aliquota_ipi: ncmItem.ipi || 5,
      fonte: 'siscomex',
      status: 'online'
    }
  } catch (error) {
    console.log(`❌ Siscomex erro: ${error.message}`)
    return null
  }
}

async function fetchFromRFB(codigo: string): Promise<NCMOfficialData | null> {
  try {
    console.log(`🌐 Tentando RFB para NCM: ${codigo}`)
    
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)

    // API da Receita Federal para consulta NCM
    const response = await fetch(`https://portalunico.siscomex.gov.br/classif/api/public/nomenclatura/download/json`, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json'
      }
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      console.log(`⚠️ RFB erro: ${response.status}`)
      return null
    }

    const data = await response.json()
    const ncmItem = data.Nomenclaturas?.find((item: any) => item.Codigo === codigo)

    if (!ncmItem) {
      console.log(`⚠️ RFB: NCM ${codigo} não encontrado`)
      return null
    }

    console.log(`✅ RFB: NCM ${codigo} encontrado`)
    return {
      codigo: ncmItem.Codigo,
      descricao: ncmItem.Descricao,
      aliquota_ii: ncmItem.AliquotaII || 10,
      aliquota_ipi: ncmItem.AliquotaIPI || 5,
      fonte: 'rfb',
      status: 'online'
    }
  } catch (error) {
    console.log(`❌ RFB erro: ${error.message}`)
    return null
  }
}

async function updateSupabaseNCM(supabaseClient: any, ncmData: NCMOfficialData) {
  try {
    console.log(`💾 Atualizando NCM ${ncmData.codigo} na base Supabase`)
    
    const { error } = await supabaseClient
      .from('ref_ncm_desc')
      .upsert({
        codigo_ncm: ncmData.codigo,
        descricao: ncmData.descricao,
        aliquota_ii: ncmData.aliquota_ii,
        aliquota_ipi: ncmData.aliquota_ipi,
        fonte_oficial: ncmData.fonte,
        atualizado_em: new Date().toISOString(),
        status: 'ativo'
      })

    if (error) {
      console.error(`❌ Erro ao atualizar NCM ${ncmData.codigo}:`, error)
    } else {
      console.log(`✅ NCM ${ncmData.codigo} atualizado com sucesso`)
    }
  } catch (error) {
    console.error(`❌ Erro crítico ao atualizar NCM:`, error)
  }
}