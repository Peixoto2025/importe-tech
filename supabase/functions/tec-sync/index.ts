import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import * as XLSX from 'https://esm.sh/xlsx@0.18.5'

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  try {
    console.log('Iniciando sincronização TEC...')
    
    // URL oficial do Anexo II - TEC (ajustar conforme documento oficial)
    const url = 'https://www.gov.br/produtividade-e-comercio-exterior/pt-br/assuntos/comercio-exterior/negociacoes-internacionais/mercosul/tarifa-externa-comum-tec/anexo-ii.xlsx'
    
    console.log('Baixando arquivo TEC:', url)
    const response = await fetch(url)
    
    if (!response.ok) {
      console.error('Erro ao baixar arquivo TEC:', response.status)
      return new Response(`Erro ao baixar arquivo: ${response.status}`, { status: 500 })
    }

    // Processar Excel
    const buffer = new Uint8Array(await response.arrayBuffer())
    const workbook = XLSX.read(buffer, { type: 'array' })
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const data = XLSX.utils.sheet_to_json<any>(sheet, { defval: '' })

    console.log(`Processando ${data.length} registros TEC...`)

    // Conectar Supabase
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    let processed = 0
    let errors = 0

    // Processar em lotes para evitar timeout
    for (let i = 0; i < data.length; i += 100) {
      const batch = data.slice(i, i + 100)
      const records = []

      for (const row of batch) {
        try {
          // Extrair NCM (8 dígitos)
          const ncm = (row.NCM || row['Código NCM'] || row.Codigo || '').toString()
            .replace(/\D/g, '').slice(0, 8)
          
          // Extrair alíquota II (TEC)
          const tecStr = (row['TEC (%)'] || row.TEC || row['Alíquota'] || '').toString()
            .replace(',', '.')
          const ii = parseFloat(tecStr)
          
          // Flags BK e BIT
          const bk = String(row.BK || '').toUpperCase() === 'BK'
          const bit = String(row.BIT || '').toUpperCase() === 'BIT'

          if (!ncm || ncm.length !== 8 || isNaN(ii)) {
            continue
          }

          records.push({
            ncm,
            ii: ii / 100, // Converter % para decimal
            bk,
            bit,
            fonte: 'CAMEX/TEC'
          })
        } catch (err) {
          console.error('Erro ao processar linha:', err)
          errors++
        }
      }

      if (records.length > 0) {
        const { error } = await supabase
          .from('ref_tec')
          .upsert(records, { onConflict: 'ncm' })

        if (error) {
          console.error('Erro ao inserir lote:', error)
          errors += records.length
        } else {
          processed += records.length
        }
      }
    }

    const result = {
      status: 'success',
      message: 'Sincronização TEC concluída',
      processed,
      errors,
      total: data.length
    }

    console.log('Resultado final:', result)
    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Erro na sincronização TEC:', error)
    return new Response(JSON.stringify({
      status: 'error',
      message: 'Erro interno na sincronização',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}