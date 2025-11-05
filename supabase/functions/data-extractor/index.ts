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
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) throw new Error('Não autorizado')

    const { action, url, companyData, analyticsData } = await req.json()

    switch (action) {
      case 'extract_website_data':
        const websiteData = await extractWebsiteData(url)
        return new Response(JSON.stringify({ success: true, data: websiteData }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'save_company_data':
        const { error: companyError } = await supabaseClient
          .from('suppliers')
          .upsert({
            ...companyData,
            user_id: user.id,
            updated_at: new Date().toISOString()
          })
        
        if (companyError) throw companyError

        return new Response(JSON.stringify({ success: true, message: 'Dados da empresa salvos com sucesso' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'save_analytics':
        const { error: analyticsError } = await supabaseClient
          .from('data_analytics')
          .insert({
            user_id: user.id,
            metric_type: analyticsData.type,
            metric_name: analyticsData.name,
            metric_value: analyticsData.value,
            category: analyticsData.category,
            tags: analyticsData.tags
          })
        
        if (analyticsError) throw analyticsError

        return new Response(JSON.stringify({ success: true, message: 'Dados analíticos salvos' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      default:
        throw new Error('Ação não reconhecida')
    }
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})

async function extractWebsiteData(url: string) {
  try {
    const response = await fetch(url)
    const html = await response.text()
    
    const data = {
      title: extractBetween(html, '<title>', '</title>'),
      description: extractMetaContent(html, 'description'),
      keywords: extractMetaContent(html, 'keywords'),
      company: extractContactInfo(html),
      emails: extractEmails(html),
      phones: extractPhones(html),
      socialMedia: extractSocialMedia(html),
      certifications: extractCertifications(html),
      products: extractProducts(html),
      location: extractLocation(html)
    }

    return data
  } catch (error) {
    throw new Error(`Erro ao extrair dados do site: ${error.message}`)
  }
}

function extractBetween(text: string, start: string, end: string): string {
  const startIndex = text.toLowerCase().indexOf(start.toLowerCase())
  if (startIndex === -1) return ''
  
  const endIndex = text.toLowerCase().indexOf(end.toLowerCase(), startIndex + start.length)
  if (endIndex === -1) return ''
  
  return text.substring(startIndex + start.length, endIndex).trim()
}

function extractMetaContent(html: string, name: string): string {
  const regex = new RegExp(`<meta[^>]*name=['"]${name}['"][^>]*content=['"]([^'"]*)['"]/?>`, 'i')
  const match = html.match(regex)
  return match ? match[1] : ''
}

function extractContactInfo(html: string) {
  const companyRegex = /<h1[^>]*>([^<]+)</i
  const match = html.match(companyRegex)
  return match ? match[1].trim() : ''
}

function extractEmails(html: string): string[] {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g
  return html.match(emailRegex) || []
}

function extractPhones(html: string): string[] {
  const phoneRegex = /(\+?\d{1,4}[\s-]?)?\(?\d{2,3}\)?[\s-]?\d{3,4}[\s-]?\d{4,5}/g
  return html.match(phoneRegex) || []
}

function extractSocialMedia(html: string) {
  const socialLinks = {
    facebook: html.match(/facebook\.com\/[a-zA-Z0-9_.]+/)?.[0] || '',
    linkedin: html.match(/linkedin\.com\/[a-zA-Z0-9_.\/]+/)?.[0] || '',
    twitter: html.match(/twitter\.com\/[a-zA-Z0-9_.]+/)?.[0] || '',
    instagram: html.match(/instagram\.com\/[a-zA-Z0-9_.]+/)?.[0] || ''
  }
  return socialLinks
}

function extractCertifications(html: string): string[] {
  const certRegex = /\b(ISO\s*\d+|CE\s*mark|FCC|ROHS|UL|FDA|GMP)\b/gi
  return html.match(certRegex) || []
}

function extractProducts(html: string): string[] {
  const productSections = html.match(/<div[^>]*class="[^"]*product[^"]*"[^>]*>[\s\S]*?<\/div>/gi) || []
  return productSections.slice(0, 10).map(section => 
    section.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().substring(0, 100)
  )
}

function extractLocation(html: string): string {
  const locationRegex = /\b([A-Z][a-z]+,\s*[A-Z][a-z]+|[A-Z][a-z]+\s*-\s*[A-Z]{2})\b/g
  const matches = html.match(locationRegex)
  return matches ? matches[0] : ''
}