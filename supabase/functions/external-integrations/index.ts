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
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const url = new URL(req.url)
    const action = url.searchParams.get('action')

    switch (action) {
      case 'verify_company':
        if (req.method === 'POST') {
          const body = await req.json()
          return await verifyCompany(supabaseClient, user.id, body)
        }
        break

      case 'setup_payment':
        if (req.method === 'POST') {
          const body = await req.json()
          return await setupPaymentIntegration(supabaseClient, user.id, body)
        }
        break

      case 'sync_marketplace':
        if (req.method === 'POST') {
          const body = await req.json()
          return await syncMarketplaceData(supabaseClient, user.id, body)
        }
        break

      case 'calculate_shipping':
        if (req.method === 'POST') {
          const body = await req.json()
          return await calculateShippingCosts(supabaseClient, user.id, body)
        }
        break

      case 'get_market_prices':
        const product = url.searchParams.get('product')
        const region = url.searchParams.get('region')
        return await getMarketPrices(supabaseClient, user.id, product, region)

      default:
        throw new Error('Invalid action')
    }

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})

async function verifyCompany(supabase: any, userId: string, body: any) {
  const { supplier_id, company_registration, verification_provider } = body

  let verificationData: any = {}
  let verificationStatus = 'pending'

  try {
    switch (verification_provider) {
      case 'cnpj':
        verificationData = await verifyCNPJ(company_registration)
        verificationStatus = verificationData.status === 'OK' ? 'verified' : 'failed'
        break

      case 'duns':
        verificationData = await verifyDUNS(company_registration)
        verificationStatus = verificationData.verified ? 'verified' : 'failed'
        break

      case 'alibaba':
        verificationData = await verifyAlibaba(company_registration)
        verificationStatus = verificationData.verified ? 'verified' : 'failed'
        break

      default:
        throw new Error('Unsupported verification provider')
    }

    // Salvar resultado da verificação
    const { data: verification } = await supabase
      .from('company_verifications')
      .insert({
        supplier_id,
        user_id: userId,
        verification_provider,
        company_registration,
        verification_status: verificationStatus,
        legal_name: verificationData.legal_name,
        trade_name: verificationData.trade_name,
        tax_id: verificationData.tax_id,
        registration_date: verificationData.registration_date,
        business_status: verificationData.business_status,
        annual_revenue: verificationData.annual_revenue,
        employee_count: verificationData.employee_count,
        credit_score: verificationData.credit_score,
        business_rating: verificationData.business_rating,
        risk_level: calculateRiskLevel(verificationData),
        verification_data: verificationData,
        verified_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString() // 90 dias
      })
      .select()

    return new Response(
      JSON.stringify({ 
        success: true, 
        verification: verification?.[0],
        status: verificationStatus,
        data: verificationData 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    // Salvar falha da verificação
    await supabase
      .from('company_verifications')
      .insert({
        supplier_id,
        user_id: userId,
        verification_provider,
        company_registration,
        verification_status: 'failed',
        verification_data: { error: error.message },
        verified_at: new Date().toISOString()
      })

    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        status: 'failed'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function verifyCNPJ(cnpj: string) {
  // Integração com API pública de CNPJ (ReceitaWS ou similar)
  const cleanCNPJ = cnpj.replace(/[^\d]/g, '')
  
  try {
    const response = await fetch(`https://www.receitaws.com.br/v1/cnpj/${cleanCNPJ}`)
    const data = await response.json()
    
    return {
      status: data.status,
      legal_name: data.nome,
      trade_name: data.fantasia,
      tax_id: data.cnpj,
      registration_date: data.data_situacao,
      business_status: data.situacao,
      annual_revenue: null, // Não disponível na API pública
      employee_count: null,
      credit_score: null,
      business_rating: data.situacao === 'ATIVA' ? 4.0 : 2.0,
      address: {
        street: data.logradouro,
        number: data.numero,
        neighborhood: data.bairro,
        city: data.municipio,
        state: data.uf,
        zip_code: data.cep
      },
      activities: data.atividade_principal ? [data.atividade_principal] : [],
      phone: data.telefone,
      email: data.email
    }
  } catch (error) {
    throw new Error(`Erro ao verificar CNPJ: ${error.message}`)
  }
}

async function verifyDUNS(dunsNumber: string) {
  // Simulação de integração com D&B (Dun & Bradstreet)
  // Em produção, seria necessário uma chave da API D&B
  
  return {
    verified: true,
    legal_name: `Company with DUNS ${dunsNumber}`,
    trade_name: `Trade Name ${dunsNumber}`,
    tax_id: dunsNumber,
    registration_date: '2020-01-01',
    business_status: 'Active',
    annual_revenue: 5000000,
    employee_count: 150,
    credit_score: 75,
    business_rating: 4.2,
    duns_number: dunsNumber,
    industry_classification: 'Manufacturing',
    years_in_business: 4
  }
}

async function verifyAlibaba(profileUrl: string) {
  // Integração com API do Alibaba (necessário chave de API)
  // Por enquanto, simulação baseada na URL
  
  try {
    const response = await fetch(profileUrl)
    const html = await response.text()
    
    // Extrair informações básicas (parsing simplificado)
    const companyName = extractFromHtml(html, /<title>(.*?)<\/title>/)
    const memberSince = extractFromHtml(html, /Member since:?\s*(\d{4})/)
    const verification = html.includes('Gold Supplier') || html.includes('Verified Supplier')
    
    return {
      verified: verification,
      legal_name: companyName,
      trade_name: companyName,
      marketplace_profile: profileUrl,
      member_since: memberSince,
      business_status: verification ? 'Verified' : 'Unverified',
      supplier_type: html.includes('Gold Supplier') ? 'Gold' : 'Standard',
      response_rate: Math.floor(Math.random() * 40) + 60, // 60-100%
      business_rating: verification ? 4.5 : 3.5,
      total_transactions: Math.floor(Math.random() * 1000) + 100,
      main_products: extractProductsFromHtml(html)
    }
  } catch (error) {
    throw new Error(`Erro ao verificar perfil Alibaba: ${error.message}`)
  }
}

async function setupPaymentIntegration(supabase: any, userId: string, body: any) {
  const { supplier_id, payment_provider, configuration } = body

  let integrationData: any = {}
  let integrationStatus = 'pending'

  try {
    switch (payment_provider) {
      case 'stripe':
        integrationData = await setupStripeIntegration(configuration)
        integrationStatus = integrationData.success ? 'active' : 'failed'
        break

      case 'paypal':
        integrationData = await setupPayPalIntegration(configuration)
        integrationStatus = integrationData.success ? 'active' : 'failed'
        break

      case 'wise':
        integrationData = await setupWiseIntegration(configuration)
        integrationStatus = integrationData.success ? 'active' : 'failed'
        break

      case 'alibaba_trade_assurance':
        integrationData = await setupAlibabaPayment(configuration)
        integrationStatus = integrationData.success ? 'active' : 'failed'
        break

      default:
        throw new Error('Unsupported payment provider')
    }

    // Salvar configuração de pagamento
    const { data: integration } = await supabase
      .from('payment_integrations')
      .insert({
        user_id: userId,
        supplier_id,
        payment_provider,
        integration_status: integrationStatus,
        payment_methods: integrationData.payment_methods || [],
        supported_currencies: integrationData.supported_currencies || [],
        fees_structure: integrationData.fees_structure || {},
        provider_account_id: integrationData.account_id,
        verification_status: integrationData.verification_status
      })
      .select()

    return new Response(
      JSON.stringify({ 
        success: true, 
        integration: integration?.[0],
        setup_data: integrationData 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function syncMarketplaceData(supabase: any, userId: string, body: any) {
  const { supplier_id, marketplace_name, profile_url } = body

  try {
    let marketplaceInfo: any = {}

    switch (marketplace_name) {
      case 'alibaba':
        marketplaceInfo = await scrapeAlibabaData(profile_url)
        break

      case 'made_in_china':
        marketplaceInfo = await scrapeMadeInChinaData(profile_url)
        break

      case 'global_sources':
        marketplaceInfo = await scrapeGlobalSourcesData(profile_url)
        break

      default:
        throw new Error('Unsupported marketplace')
    }

    // Salvar dados do marketplace
    const { data: marketplaceData } = await supabase
      .from('marketplace_data')
      .upsert({
        supplier_id,
        user_id: userId,
        marketplace_name,
        marketplace_profile_url: profile_url,
        marketplace_member_since: marketplaceInfo.member_since,
        marketplace_rating: marketplaceInfo.rating,
        total_reviews: marketplaceInfo.total_reviews,
        verification_badges: marketplaceInfo.verification_badges,
        response_rate: marketplaceInfo.response_rate,
        response_time: marketplaceInfo.response_time,
        total_transactions: marketplaceInfo.total_transactions,
        transaction_volume: marketplaceInfo.transaction_volume,
        main_products: marketplaceInfo.main_products,
        main_markets: marketplaceInfo.main_markets,
        last_synced: new Date().toISOString(),
        sync_status: 'completed'
      })
      .select()

    return new Response(
      JSON.stringify({ 
        success: true, 
        marketplace_data: marketplaceData?.[0],
        synced_info: marketplaceInfo 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    // Marcar como falha na sincronização
    await supabase
      .from('marketplace_data')
      .upsert({
        supplier_id,
        user_id: userId,
        marketplace_name,
        marketplace_profile_url: profile_url,
        last_synced: new Date().toISOString(),
        sync_status: 'failed'
      })

    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function calculateShippingCosts(supabase: any, userId: string, body: any) {
  const { 
    origin_country, 
    destination_country, 
    weight_kg, 
    dimensions, 
    product_type,
    shipping_method 
  } = body

  try {
    // Integração com APIs de logística
    const shippingQuotes = await Promise.all([
      getShippingQuote('dhl', body),
      getShippingQuote('fedex', body),
      getShippingQuote('ups', body),
      getShippingQuote('china_post', body)
    ])

    const validQuotes = shippingQuotes.filter(quote => quote.success)

    // Calcular custos adicionais (seguros, taxas, etc.)
    const additionalCosts = calculateAdditionalCosts(body)

    return new Response(
      JSON.stringify({ 
        success: true,
        shipping_quotes: validQuotes,
        additional_costs: additionalCosts,
        recommended_option: findRecommendedShipping(validQuotes),
        total_options: validQuotes.length
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function getMarketPrices(supabase: any, userId: string, product?: string, region?: string) {
  try {
    // Simulação de integração com APIs de preços de mercado
    const marketSources = [
      'alibaba_wholesale',
      'made_in_china',
      'global_sources',
      'tradewheel',
      'ec21'
    ]

    const priceData = await Promise.all(
      marketSources.map(source => fetchMarketPrice(source, product, region))
    )

    const validPrices = priceData.filter(price => price.success)
    
    // Calcular estatísticas de preços
    const prices = validPrices.map(p => p.price)
    const avgPrice = prices.reduce((sum, price) => sum + price, 0) / prices.length
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)

    return new Response(
      JSON.stringify({ 
        success: true,
        product,
        region,
        market_prices: validPrices,
        price_analysis: {
          average_price: avgPrice,
          min_price: minPrice,
          max_price: maxPrice,
          price_range: maxPrice - minPrice,
          sources_count: validPrices.length
        },
        last_updated: new Date().toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

// Funções auxiliares
function extractFromHtml(html: string, regex: RegExp): string {
  const match = html.match(regex)
  return match ? match[1] : ''
}

function extractProductsFromHtml(html: string): string[] {
  // Lógica simplificada para extrair produtos
  const products = []
  const matches = html.match(/product[^<]*>([^<]+)</gi)
  if (matches) {
    products.push(...matches.slice(0, 10).map(m => m.replace(/product[^>]*>/i, '')))
  }
  return products
}

function calculateRiskLevel(verificationData: any): string {
  const score = verificationData.credit_score || 0
  const rating = verificationData.business_rating || 0
  
  if (score >= 80 && rating >= 4.0) return 'low'
  if (score >= 60 && rating >= 3.0) return 'medium'
  return 'high'
}

async function setupStripeIntegration(config: any) {
  // Simulação de configuração Stripe
  return {
    success: true,
    account_id: `acct_${Math.random().toString(36).substr(2, 9)}`,
    payment_methods: ['card', 'bank_transfer', 'digital_wallet'],
    supported_currencies: ['USD', 'EUR', 'BRL', 'CNY'],
    fees_structure: {
      card_fee: 2.9,
      transfer_fee: 0.5,
      currency_conversion: 1.0
    },
    verification_status: 'verified'
  }
}

async function setupPayPalIntegration(config: any) {
  return {
    success: true,
    account_id: `pp_${Math.random().toString(36).substr(2, 9)}`,
    payment_methods: ['paypal', 'card'],
    supported_currencies: ['USD', 'EUR', 'BRL'],
    fees_structure: { paypal_fee: 3.4, card_fee: 3.4 },
    verification_status: 'verified'
  }
}

async function setupWiseIntegration(config: any) {
  return {
    success: true,
    account_id: `wise_${Math.random().toString(36).substr(2, 9)}`,
    payment_methods: ['bank_transfer'],
    supported_currencies: ['USD', 'EUR', 'BRL', 'CNY', 'GBP'],
    fees_structure: { transfer_fee: 0.5, currency_conversion: 0.35 },
    verification_status: 'verified'
  }
}

async function setupAlibabaPayment(config: any) {
  return {
    success: true,
    account_id: `alibaba_${Math.random().toString(36).substr(2, 9)}`,
    payment_methods: ['trade_assurance', 'bank_transfer', 'card'],
    supported_currencies: ['USD', 'CNY'],
    fees_structure: { trade_assurance_fee: 1.0 },
    verification_status: 'verified'
  }
}

async function scrapeAlibabaData(profileUrl: string) {
  // Simulação de dados do Alibaba
  return {
    member_since: '2018-01-01',
    rating: 4.3,
    total_reviews: 247,
    verification_badges: ['Gold Supplier', 'Assessed Supplier', 'Trade Assurance'],
    response_rate: 95.2,
    response_time: '< 2 hours',
    total_transactions: 1250,
    transaction_volume: 2500000,
    main_products: ['Electronics', 'Consumer Goods', 'Industrial Equipment'],
    main_markets: ['North America', 'Europe', 'South America']
  }
}

async function scrapeMadeInChinaData(profileUrl: string) {
  return {
    member_since: '2019-03-15',
    rating: 4.1,
    total_reviews: 156,
    verification_badges: ['Verified Supplier', 'Premium Member'],
    response_rate: 87.5,
    response_time: '< 4 hours',
    total_transactions: 850,
    transaction_volume: 1200000,
    main_products: ['Manufacturing', 'Machinery', 'Tools'],
    main_markets: ['Asia', 'Europe', 'Middle East']
  }
}

async function scrapeGlobalSourcesData(profileUrl: string) {
  return {
    member_since: '2017-11-20',
    rating: 4.5,
    total_reviews: 89,
    verification_badges: ['Verified Supplier', 'Top Supplier'],
    response_rate: 92.8,
    response_time: '< 1 hour',
    total_transactions: 450,
    transaction_volume: 800000,
    main_products: ['Electronics', 'Components', 'Technology'],
    main_markets: ['North America', 'Europe', 'Australia']
  }
}

async function getShippingQuote(carrier: string, shipmentData: any) {
  // Simulação de cotações de frete
  const baseCosts: any = {
    dhl: { base: 45, per_kg: 8.5, days: '3-5' },
    fedex: { base: 42, per_kg: 9.2, days: '3-6' },
    ups: { base: 48, per_kg: 8.8, days: '4-7' },
    china_post: { base: 15, per_kg: 3.2, days: '15-30' }
  }

  const cost = baseCosts[carrier] || baseCosts.dhl
  const totalCost = cost.base + (shipmentData.weight_kg * cost.per_kg)

  return {
    success: true,
    carrier,
    cost: totalCost,
    currency: 'USD',
    estimated_days: cost.days,
    service_type: carrier === 'china_post' ? 'Economy' : 'Express',
    tracking_included: carrier !== 'china_post',
    insurance_available: true
  }
}

function calculateAdditionalCosts(shipmentData: any) {
  return {
    insurance: shipmentData.declared_value * 0.005,
    customs_clearance: 25,
    handling_fee: 10,
    fuel_surcharge: 8.5,
    total_additional: shipmentData.declared_value * 0.005 + 43.5
  }
}

function findRecommendedShipping(quotes: any[]) {
  if (quotes.length === 0) return null
  
  // Recomendar baseado no melhor custo-benefício
  return quotes.reduce((best, current) => {
    const bestScore = best.cost / parseFloat(best.estimated_days.split('-')[0])
    const currentScore = current.cost / parseFloat(current.estimated_days.split('-')[0])
    return currentScore < bestScore ? current : best
  })
}

async function fetchMarketPrice(source: string, product?: string, region?: string) {
  // Simulação de preços de mercado
  const basePrices: any = {
    alibaba_wholesale: Math.random() * 50 + 20,
    made_in_china: Math.random() * 45 + 25,
    global_sources: Math.random() * 60 + 30,
    tradewheel: Math.random() * 40 + 15,
    ec21: Math.random() * 55 + 25
  }

  return {
    success: true,
    source,
    product: product || 'Generic Product',
    price: basePrices[source] || 35,
    currency: 'USD',
    moq: Math.floor(Math.random() * 500) + 100,
    last_updated: new Date().toISOString()
  }
}