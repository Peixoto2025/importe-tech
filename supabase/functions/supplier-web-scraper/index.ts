import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CompanyInfo {
  name?: string
  description?: string
  email?: string
  phone?: string
  address?: string
  certifications?: string[]
  socialMedia?: {
    linkedin?: string
    facebook?: string
    instagram?: string
  }
  products?: string[]
  established?: string
  employees?: string
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { url, supplierId } = await req.json()
    
    if (!url) {
      throw new Error('URL é obrigatória')
    }

    // Buscar conteúdo da página
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })
    
    if (!response.ok) {
      throw new Error(`Erro ao acessar o site: ${response.status}`)
    }

    const html = await response.text()
    
    // Análise básica do HTML para extrair informações
    const companyInfo: CompanyInfo = {}
    
    // Extrair título da página
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    if (titleMatch) {
      companyInfo.name = titleMatch[1].trim()
    }
    
    // Extrair descrição meta
    const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i)
    if (descMatch) {
      companyInfo.description = descMatch[1].trim()
    }
    
    // Buscar emails
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
    const emails = html.match(emailRegex)
    if (emails && emails.length > 0) {
      companyInfo.email = emails[0]
    }
    
    // Buscar telefones
    const phoneRegex = /(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)(?:\d{4,5}[-\s]?\d{4})/g
    const phones = html.match(phoneRegex)
    if (phones && phones.length > 0) {
      companyInfo.phone = phones[0]
    }
    
    // Buscar LinkedIn
    const linkedinMatch = html.match(/linkedin\.com\/(?:company\/|in\/)[a-zA-Z0-9-]+/i)
    if (linkedinMatch) {
      companyInfo.socialMedia = { 
        ...companyInfo.socialMedia, 
        linkedin: `https://${linkedinMatch[0]}` 
      }
    }
    
    // Buscar certificações comuns
    const certificationKeywords = [
      'ISO 9001', 'ISO 14001', 'ISO 45001', 'OHSAS 18001',
      'INMETRO', 'CE', 'FDA', 'GMP', 'ANVISA', 'HACCP'
    ]
    
    const foundCertifications = certificationKeywords.filter(cert => 
      html.toLowerCase().includes(cert.toLowerCase())
    )
    
    if (foundCertifications.length > 0) {
      companyInfo.certifications = foundCertifications
    }
    
    // Buscar palavras-chave de produtos
    const productKeywords = [
      'manufacturing', 'fabricação', 'produção', 'exportação',
      'importação', 'distribuição', 'atacado', 'varejo'
    ]
    
    const foundProducts = productKeywords.filter(product => 
      html.toLowerCase().includes(product.toLowerCase())
    )
    
    if (foundProducts.length > 0) {
      companyInfo.products = foundProducts
    }

    // Se temos um supplierId, atualizar no banco
    if (supplierId) {
      const authHeader = req.headers.get('Authorization')!
      const supabaseClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } }
      )

      const updateData: any = {}
      if (companyInfo.name) updateData.company = companyInfo.name
      if (companyInfo.description) updateData.description = companyInfo.description
      if (companyInfo.email) updateData.email = companyInfo.email
      if (companyInfo.phone) updateData.phone = companyInfo.phone
      if (companyInfo.certifications) updateData.certifications = companyInfo.certifications
      
      await supabaseClient
        .from('suppliers')
        .update(updateData)
        .eq('id', supplierId)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        data: companyInfo,
        extractedFields: Object.keys(companyInfo).length
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Erro na extração:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})