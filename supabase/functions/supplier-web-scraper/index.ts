import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { url, marketplace = 'website', extractionType = 'dados', includeProducts = false, maxProducts = 10 } = await req.json()

    if (!url) {
      return new Response(
        JSON.stringify({ success: false, error: 'URL_REQUIRED', message: 'URL é obrigatória' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validação rápida de URL
    try {
      new URL(url)
    } catch {
      return new Response(
        JSON.stringify({ success: false, error: 'INVALID_URL', message: 'URL inválida' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log(`Extração ultra-rápida: ${url}`)

    // Timeout reduzido para 3 segundos
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 3000)

    let response: Response
    try {
      response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; FastBot/1.0)'
        }
      })
      clearTimeout(timeoutId)
    } catch (error) {
      clearTimeout(timeoutId)
      return new Response(
        JSON.stringify({ success: false, error: 'TIMEOUT', message: 'Site muito lento (3s)' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!response.ok) {
      return new Response(
        JSON.stringify({ success: false, error: 'HTTP_ERROR', message: `Erro ${response.status}` }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const html = await response.text()
    
    if (html.length < 200) {
      return new Response(
        JSON.stringify({ success: false, error: 'EMPTY_PAGE', message: 'Página vazia' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Extração super otimizada - apenas dados essenciais
    const extractedData: any = {}

    // Nome da empresa - busca ultra-rápida
    const titleMatch = html.match(/<title[^>]*>([^<]+)/i)
    if (titleMatch) {
      let name = titleMatch[1].split('-')[0].split('|')[0].trim()
      if (name.length > 3 && name.length < 100) {
        extractedData.name = name
      }
    }

    // Email - regex super otimizada
    const emailMatch = html.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4})/i)
    if (emailMatch && !emailMatch[1].includes('example') && !emailMatch[1].includes('noreply')) {
      extractedData.email = emailMatch[1]
    }

    // Telefone - apenas padrões mais comuns
    const phoneMatch = html.match(/\+86[\s-]?1[3-9]\d{9}|\+55[\s-]?\d{2}[\s-]?\d{4,5}[\s-]?\d{4}/i)
    if (phoneMatch) {
      extractedData.phone = phoneMatch[0]
    }

    // Descrição - meta description apenas
    const descMatch = html.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/i)
    if (descMatch && descMatch[1].length > 20) {
      extractedData.description = descMatch[1].substring(0, 200)
    }

    // País - detecção instantânea
    const lowerHtml = html.toLowerCase()
    if (lowerHtml.includes('china') || lowerHtml.includes('中国')) {
      extractedData.country = 'China'
    } else if (lowerHtml.includes('brasil') || lowerHtml.includes('brazil')) {
      extractedData.country = 'Brasil'
    }

    // Cidade chinesa - apenas principais
    const cityMatch = html.match(/(Shenzhen|Guangzhou|Shanghai|Beijing|Ningbo|Yiwu)/i)
    if (cityMatch) {
      extractedData.city = cityMatch[1]
    }

    // Certificações - busca ultra-rápida
    const certs = []
    if (lowerHtml.includes('iso')) certs.push('ISO 9001')
    if (lowerHtml.includes('ce ') || lowerHtml.includes('ce,')) certs.push('CE')
    if (lowerHtml.includes('fda')) certs.push('FDA')
    if (certs.length > 0) extractedData.certifications = certs

    // LinkedIn - busca rápida
    const linkedinMatch = html.match(/linkedin\.com\/company\/([^"'\s<>]+)/i)
    if (linkedinMatch) {
      extractedData.linkedin = `https://linkedin.com/company/${linkedinMatch[1]}`
    }

    // WhatsApp - busca rápida
    const whatsappMatch = html.match(/wa\.me\/(\d+)/i)
    if (whatsappMatch) {
      extractedData.whatsapp = `https://wa.me/${whatsappMatch[1]}`
    }

    // Produtos - apenas se solicitado e extração ultra-rápida
    if (includeProducts && extractionType !== 'dados') {
      const products = extractProductsUltraFast(html, maxProducts)
      if (products.length > 0) {
        extractedData.products = products
      }
    }

    const fieldsCount = Object.keys(extractedData).length

    console.log(`Extração concluída em <3s: ${fieldsCount} campos`)

    return new Response(
      JSON.stringify({ 
        success: true, 
        data: extractedData,
        extractionType,
        marketplace,
        extractedFields: fieldsCount
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Erro:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: 'EXTRACTION_ERROR', 
        message: 'Erro na extração' 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

// Extração ultra-rápida de produtos
function extractProductsUltraFast(html: string, maxProducts: number): any[] {
  const products: any[] = []
  
  try {
    // Busca super rápida por títulos
    const matches = html.match(/<h[2-4][^>]*>([^<]{10,60})</gi) || []
    
    for (let i = 0; i < Math.min(matches.length, maxProducts); i++) {
      const title = matches[i].replace(/<[^>]+>/g, '').trim()
      
      // Filtro rápido
      if (title.length > 10 && title.length < 60 && 
          !title.includes('About') && !title.includes('Contact')) {
        
        products.push({
          name: title,
          price: '',
          image: '',
          url: '',
          moq: ''
        })
      }
    }
    
    // Fallback rápido se não encontrou
    if (products.length === 0) {
      const altMatches = html.match(/title="([^"]{15,50})"/gi) || []
      for (let i = 0; i < Math.min(altMatches.length, maxProducts); i++) {
        const title = altMatches[i].replace(/title="/gi, '').replace(/"/g, '').trim()
        if (title.length > 15) {
          products.push({
            name: title,
            price: '',
            image: '',
            url: '',
            moq: ''
          })
        }
      }
    }
    
  } catch (error) {
    console.error('Erro produtos:', error)
  }
  
  return products.slice(0, maxProducts)
}