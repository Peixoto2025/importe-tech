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
      case 'dashboard_metrics':
        return await getDashboardMetrics(supabaseClient, user.id)
      
      case 'supplier_performance':
        const supplierId = url.searchParams.get('supplier_id')
        return await getSupplierPerformance(supabaseClient, user.id, supplierId)
      
      case 'price_trends':
        const product = url.searchParams.get('product')
        const period = url.searchParams.get('period') || '30d'
        return await getPriceTrends(supabaseClient, user.id, product, period)
      
      case 'market_analysis':
        const category = url.searchParams.get('category')
        return await getMarketAnalysis(supabaseClient, user.id, category)
      
      case 'negotiation_reports':
        const dateFrom = url.searchParams.get('date_from')
        const dateTo = url.searchParams.get('date_to')
        return await getNegotiationReports(supabaseClient, user.id, dateFrom, dateTo)
      
      case 'update_metrics':
        if (req.method === 'POST') {
          return await updateSupplierMetrics(supabaseClient, user.id)
        }
        break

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

async function getDashboardMetrics(supabase: any, userId: string) {
  // Métricas gerais do dashboard
  const [
    suppliersCount,
    rfqsCount,
    activeNegotiations,
    avgResponseTime,
    topPerformers
  ] = await Promise.all([
    // Total de fornecedores
    supabase
      .from('suppliers')
      .select('id', { count: 'exact' })
      .eq('user_id', userId),
    
    // Total de RFQs
    supabase
      .from('rfqs')
      .select('id', { count: 'exact' })
      .eq('user_id', userId),
    
    // Negociações ativas
    supabase
      .from('rfqs')
      .select('id', { count: 'exact' })
      .eq('user_id', userId)
      .eq('status', 'active'),
    
    // Tempo médio de resposta
    supabase
      .from('supplier_metrics')
      .select('average_response_time_hours')
      .eq('user_id', userId),
    
    // Top performers
    supabase
      .from('supplier_metrics')
      .select(`
        supplier_id,
        success_rate,
        delivery_rate,
        quality_rating,
        suppliers!inner(name, logo_url)
      `)
      .eq('user_id', userId)
      .order('success_rate', { ascending: false })
      .limit(5)
  ])

  // Calcular tempo médio de resposta
  const avgTime = avgResponseTime.data?.reduce((acc: number, curr: any) => 
    acc + (curr.average_response_time_hours || 0), 0
  ) / (avgResponseTime.data?.length || 1)

  // Dados para gráficos de tendência (últimos 30 dias)
  const { data: rfqTrends } = await supabase
    .from('rfqs')
    .select('created_at, status')
    .eq('user_id', userId)
    .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
    .order('created_at')

  // Agrupar RFQs por data
  const trendData = rfqTrends?.reduce((acc: any, rfq: any) => {
    const date = new Date(rfq.created_at).toISOString().split('T')[0]
    acc[date] = (acc[date] || 0) + 1
    return acc
  }, {})

  const metrics = {
    overview: {
      total_suppliers: suppliersCount.count || 0,
      total_rfqs: rfqsCount.count || 0,
      active_negotiations: activeNegotiations.count || 0,
      avg_response_time: Math.round(avgTime) || 0
    },
    top_performers: topPerformers.data || [],
    rfq_trends: Object.entries(trendData || {}).map(([date, count]) => ({
      date,
      count
    }))
  }

  return new Response(
    JSON.stringify(metrics),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function getSupplierPerformance(supabase: any, userId: string, supplierId?: string) {
  let query = supabase
    .from('supplier_metrics')
    .select(`
      *,
      suppliers!inner(name, logo_url, country, specialties)
    `)
    .eq('user_id', userId)

  if (supplierId) {
    query = query.eq('supplier_id', supplierId)
  }

  const { data: metrics } = await query.order('success_rate', { ascending: false })

  // Performance histórica por fornecedor
  const performanceData = metrics?.map((metric: any) => ({
    supplier: {
      id: metric.supplier_id,
      name: metric.suppliers.name,
      logo_url: metric.suppliers.logo_url,
      country: metric.suppliers.country,
      specialties: metric.suppliers.specialties
    },
    performance: {
      success_rate: metric.success_rate,
      delivery_rate: metric.delivery_rate,
      quality_rating: metric.quality_rating,
      response_time_hours: metric.average_response_time_hours,
      total_rfqs: metric.total_rfqs,
      total_value: metric.total_value_quoted
    },
    trends: {
      price_competitiveness: calculatePriceCompetitiveness(metric),
      reliability_score: calculateReliabilityScore(metric),
      overall_score: calculateOverallScore(metric)
    }
  }))

  return new Response(
    JSON.stringify({ suppliers: performanceData }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function getPriceTrends(supabase: any, userId: string, product?: string, period: string = '30d') {
  const days = period === '7d' ? 7 : period === '90d' ? 90 : period === '1y' ? 365 : 30
  const dateFrom = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  let query = supabase
    .from('price_history')
    .select('*')
    .eq('user_id', userId)
    .gte('quote_date', dateFrom)
    .order('quote_date')

  if (product) {
    query = query.eq('product_name', product)
  }

  const { data: priceHistory } = await query

  // Agrupar por produto e data
  const trends = priceHistory?.reduce((acc: any, item: any) => {
    const key = item.product_name
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push({
      date: item.quote_date,
      price: item.unit_price,
      supplier: item.supplier_id,
      quantity: item.quantity
    })
    return acc
  }, {})

  // Calcular estatísticas por produto
  const productStats = Object.entries(trends || {}).map(([product, prices]: [string, any]) => {
    const sortedPrices = prices.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
    const firstPrice = sortedPrices[0]?.price || 0
    const lastPrice = sortedPrices[sortedPrices.length - 1]?.price || 0
    const avgPrice = prices.reduce((sum: number, p: any) => sum + p.price, 0) / prices.length
    const minPrice = Math.min(...prices.map((p: any) => p.price))
    const maxPrice = Math.max(...prices.map((p: any) => p.price))
    
    return {
      product,
      current_price: lastPrice,
      avg_price: avgPrice,
      min_price: minPrice,
      max_price: maxPrice,
      price_change: firstPrice > 0 ? ((lastPrice - firstPrice) / firstPrice * 100) : 0,
      trend: lastPrice > firstPrice ? 'rising' : lastPrice < firstPrice ? 'falling' : 'stable',
      data_points: sortedPrices
    }
  })

  return new Response(
    JSON.stringify({ trends: productStats }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function getMarketAnalysis(supabase: any, userId: string, category?: string) {
  // Análise de mercado por categoria
  let query = supabase
    .from('price_history')
    .select(`
      product_name,
      category,
      unit_price,
      currency,
      quote_date,
      suppliers!inner(name, country)
    `)
    .eq('user_id', userId)

  if (category) {
    query = query.eq('category', category)
  }

  const { data: marketData } = await query

  // Análise por categoria
  const categoryAnalysis = marketData?.reduce((acc: any, item: any) => {
    const cat = item.category || 'Uncategorized'
    if (!acc[cat]) {
      acc[cat] = {
        products: new Set(),
        suppliers: new Set(),
        prices: [],
        countries: new Set()
      }
    }
    
    acc[cat].products.add(item.product_name)
    acc[cat].suppliers.add(item.suppliers.name)
    acc[cat].prices.push(item.unit_price)
    acc[cat].countries.add(item.suppliers.country)
    
    return acc
  }, {})

  // Converter para formato final
  const analysis = Object.entries(categoryAnalysis || {}).map(([category, data]: [string, any]) => {
    const prices = data.prices.sort((a: number, b: number) => a - b)
    const median = prices[Math.floor(prices.length / 2)]
    
    return {
      category,
      total_products: data.products.size,
      total_suppliers: data.suppliers.size,
      countries: Array.from(data.countries),
      price_range: {
        min: Math.min(...prices),
        max: Math.max(...prices),
        avg: prices.reduce((sum: number, p: number) => sum + p, 0) / prices.length,
        median
      },
      market_share: (data.products.size / (marketData?.length || 1) * 100).toFixed(1)
    }
  })

  return new Response(
    JSON.stringify({ market_analysis: analysis }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function getNegotiationReports(supabase: any, userId: string, dateFrom?: string, dateTo?: string) {
  const from = dateFrom || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const to = dateTo || new Date().toISOString()

  const { data: negotiations } = await supabase
    .from('rfqs')
    .select(`
      *,
      rfq_responses!inner(
        id,
        supplier_id,
        quoted_price,
        status,
        submitted_at,
        suppliers!inner(name, country)
      )
    `)
    .eq('user_id', userId)
    .gte('created_at', from)
    .lte('created_at', to)

  const reports = negotiations?.map((rfq: any) => {
    const responses = rfq.rfq_responses
    const totalResponses = responses.length
    const avgPrice = responses.reduce((sum: number, r: any) => sum + r.quoted_price, 0) / totalResponses
    const bestPrice = Math.min(...responses.map((r: any) => r.quoted_price))
    const savings = avgPrice - bestPrice
    const savingsPercent = avgPrice > 0 ? (savings / avgPrice * 100) : 0

    return {
      rfq_id: rfq.id,
      title: rfq.title,
      created_at: rfq.created_at,
      status: rfq.status,
      total_responses: totalResponses,
      avg_quoted_price: avgPrice,
      best_price: bestPrice,
      potential_savings: savings,
      savings_percentage: savingsPercent,
      suppliers_countries: [...new Set(responses.map((r: any) => r.suppliers.country))],
      response_time_avg: calculateAverageResponseTime(rfq.created_at, responses)
    }
  })

  // Estatísticas resumidas
  const summary = {
    total_negotiations: reports?.length || 0,
    total_savings: reports?.reduce((sum: number, r: any) => sum + r.potential_savings, 0) || 0,
    avg_responses_per_rfq: reports?.reduce((sum: number, r: any) => sum + r.total_responses, 0) / (reports?.length || 1) || 0,
    success_rate: reports?.filter((r: any) => r.status === 'completed').length / (reports?.length || 1) * 100 || 0
  }

  return new Response(
    JSON.stringify({ reports, summary }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function updateSupplierMetrics(supabase: any, userId: string) {
  // Recalcular métricas de todos os fornecedores
  const { data: suppliers } = await supabase
    .from('suppliers')
    .select('id')
    .eq('user_id', userId)

  for (const supplier of suppliers || []) {
    await calculateAndUpdateMetrics(supabase, userId, supplier.id)
  }

  return new Response(
    JSON.stringify({ success: true, updated_suppliers: suppliers?.length || 0 }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function calculateAndUpdateMetrics(supabase: any, userId: string, supplierId: string) {
  // Buscar dados para cálculo de métricas
  const [rfqsData, responsesData] = await Promise.all([
    supabase
      .from('rfq_suppliers')
      .select('rfq_id, created_at')
      .eq('supplier_id', supplierId),
    
    supabase
      .from('rfq_responses')
      .select('quoted_price, submitted_at, status, rfq_suppliers!inner(rfq_id)')
      .eq('supplier_id', supplierId)
  ])

  const totalRfqs = rfqsData.data?.length || 0
  const responses = responsesData.data || []
  const successfulQuotes = responses.filter((r: any) => r.status === 'accepted').length
  const successRate = totalRfqs > 0 ? (successfulQuotes / totalRfqs * 100) : 0

  // Calcular tempo médio de resposta
  const responseTimes = responses.map((r: any) => {
    const rfq = rfqsData.data?.find((rfq: any) => rfq.rfq_id === r.rfq_suppliers.rfq_id)
    if (rfq && r.submitted_at) {
      const rfqTime = new Date(rfq.created_at).getTime()
      const responseTime = new Date(r.submitted_at).getTime()
      return (responseTime - rfqTime) / (1000 * 60 * 60) // em horas
    }
    return 0
  }).filter(time => time > 0)

  const avgResponseTime = responseTimes.length > 0 
    ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length 
    : 0

  // Calcular valores médios
  const totalValue = responses.reduce((sum: number, r: any) => sum + (r.quoted_price || 0), 0)
  const avgValue = responses.length > 0 ? totalValue / responses.length : 0

  // Atualizar ou inserir métricas
  await supabase
    .from('supplier_metrics')
    .upsert({
      supplier_id: supplierId,
      user_id: userId,
      total_rfqs: totalRfqs,
      successful_quotes: successfulQuotes,
      success_rate: successRate,
      average_response_time_hours: Math.round(avgResponseTime),
      total_value_quoted: totalValue,
      average_quote_value: avgValue,
      calculated_at: new Date().toISOString(),
      period_start: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      period_end: new Date().toISOString().split('T')[0]
    })
}

function calculatePriceCompetitiveness(metric: any): number {
  // Lógica para calcular competitividade de preço
  const avgQuoteValue = metric.average_quote_value || 0
  const industryAvg = 10000 // Valor base hipotético
  return Math.max(0, Math.min(100, (1 - (avgQuoteValue / industryAvg)) * 100))
}

function calculateReliabilityScore(metric: any): number {
  // Pontuação baseada em taxa de entrega e qualidade
  const deliveryRate = metric.delivery_rate || 0
  const qualityRating = metric.quality_rating || 0
  return (deliveryRate * 0.6 + qualityRating * 20 * 0.4)
}

function calculateOverallScore(metric: any): number {
  // Score geral baseado em todas as métricas
  const successRate = metric.success_rate || 0
  const deliveryRate = metric.delivery_rate || 0
  const qualityRating = (metric.quality_rating || 0) * 20
  const responseTime = Math.max(0, 100 - (metric.average_response_time_hours || 0))
  
  return (successRate * 0.3 + deliveryRate * 0.3 + qualityRating * 0.2 + responseTime * 0.2)
}

function calculateAverageResponseTime(rfqCreatedAt: string, responses: any[]): number {
  const rfqTime = new Date(rfqCreatedAt).getTime()
  const times = responses
    .filter(r => r.submitted_at)
    .map(r => (new Date(r.submitted_at).getTime() - rfqTime) / (1000 * 60 * 60))
  
  return times.length > 0 ? times.reduce((sum, time) => sum + time, 0) / times.length : 0
}