import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import * as XLSX from 'https://esm.sh/xlsx@0.18.5'

export default async function handler(req: Request) {
  try {
    // URL oficial da TIPI da Receita Federal
    const url = 'https://www.gov.br/receitafederal/dados/tipi.xlsx'
    
    console.log('Baixando TIPI da RFB...')
    const response = await fetch(url)
    
    if (!response.ok) {
      console.error('Erro ao baixar TIPI:', response.status)
      return new Response(JSON.stringify({ 
        error: 'Falha ao baixar arquivo TIPI',
        status: response.status 
      }), { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Converte para buffer
    const buffer = new Uint8Array(await response.arrayBuffer())
    
    // Lê o arquivo Excel
    const workbook = XLSX.read(buffer, { type: 'array' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    
    // Converte para JSON
    const data = XLSX.utils.sheet_to_json<any>(worksheet, { defval: '' })
    console.log(`Processando ${data.length} registros...`)

    // Conecta no Supabase
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    let processed = 0
    let errors = 0

    // Processa em lotes para evitar timeout
    for (let i = 0; i < data.length; i += 100) {
      const batch = data.slice(i, i + 100)
      const records = []

      for (const row of batch) {
        // Tenta diferentes campos possíveis para NCM
        const ncmRaw = (row.NCM || row['Código'] || row['CODIGO'] || row.Codigo || '').toString()
        const ncm = ncmRaw.replace(/\D/g, '').slice(0, 8)
        
        // Tenta diferentes campos possíveis para IPI
        const ipiRaw = (row.IPI || row['Alíquota'] || row['ALIQUOTA'] || row.Aliquota || '').toString()
        const ipi = parseFloat(ipiRaw.replace(',', '.').replace('%', ''))

        if (ncm && ncm.length === 8 && !isNaN(ipi)) {
          records.push({
            ncm,
            ipi: ipi / 100, // Converte percentual para decimal se necessário
            fonte: 'TIPI RFB',
            atualizado_em: new Date().toISOString()
          })
        }
      }

      if (records.length > 0) {
        const { error } = await supabase
          .from('ref_tipi')
          .upsert(records, { onConflict: 'ncm' })

        if (error) {
          console.error('Erro no lote:', error)
          errors++
        } else {
          processed += records.length
        }
      }
    }

    console.log(`Sincronização concluída: ${processed} registros processados, ${errors} erros`)

    return new Response(JSON.stringify({
      success: true,
      message: 'TIPI sincronizada com sucesso',
      total_records: data.length,
      processed_records: processed,
      errors
    }), {
      headers: { 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Erro na sincronização TIPI:', error)
    return new Response(JSON.stringify({
      error: 'Erro interno na sincronização',
      details: error.message
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}