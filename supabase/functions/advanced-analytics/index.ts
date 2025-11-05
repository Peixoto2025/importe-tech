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

    const { action, timeRange, filters, metricType, data: analyticsData } = await req.json()

    switch (action) {
      case 'get_dashboard_metrics':
        const dashboardData = await getDashboardMetrics(supabaseClient, user.id, timeRange, filters)
        return new Response(JSON.stringify({ success: true, data: dashboardData }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'get_supplier_performance':
        const supplierMetrics = await getSupplierPerformance(supabaseClient, user.id, timeRange, filters)
        return new Response(JSON.stringify({ success: true, data: supplierMetrics }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'get_rfq_analytics':
        const rfqAnalytics = await getRFQAnalytics(supabaseClient, user.id, timeRange, filters)
        return new Response(JSON.stringify({ success: true, data: rfqAnalytics }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'get_cost_trends':
        const costTrends = await getCostTrends(supabaseClient, user.id, timeRange, filters)
        return new Response(JSON.stringify({ success: true, data: costTrends }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'generate_insights':
        const insights = await generateAIInsights(supabaseClient, user.id, metricType)
        return new Response(JSON.stringify({ success: true, insights }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'save_custom_metric':
        const { error: saveError } = await supabaseClient
          .from('data_analytics')
          .insert({
            user_id: user.id,
            metric_type: analyticsData.type,
            metric_name: analyticsData.name,
            metric_value: analyticsData.value,
            category: analyticsData.category,
            tags: analyticsData.tags || []
          })
        
        if (saveError) throw saveError

        return new Response(JSON.stringify({ 
          success: true, 
          message: 'Métrica personalizada salva com sucesso' 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'export_report':
        const reportData = await generateCustomReport(supabaseClient, user.id, filters)
        return new Response(JSON.stringify({ success: true, data: reportData }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'get_predictive_analytics':
        const predictions = await getPredictiveAnalytics(supabaseClient, user.id, timeRange)
        return new Response(JSON.stringify({ success: true, predictions }), {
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

async function getDashboardMetrics(supabaseClient: any, userId: string, timeRange: string, filters: any) {
  const dateFilter = getDateFilter(timeRange)
  
  // Métricas principais
  const [suppliersCount, activeRFQs, totalNegotiations, avgResponseTime] = await Promise.all([
    supabaseClient.from('suppliers').select('id', { count: 'exact' }).eq('user_id', userId),
    supabaseClient.from('rfqs').select('id', { count: 'exact' }).eq('user_id', userId).eq('status', 'active'),
    supabaseClient.from('rfqs').select('id', { count: 'exact' }).eq('user_id', userId).gte('created_at', dateFilter),
    calculateAverageResponseTime(supabaseClient, userId, dateFilter)
  ])

  // Tendências temporais
  const rfqTrends = await getRFQTrends(supabaseClient, userId, timeRange)
  const supplierDistribution = await getSupplierDistribution(supabaseClient, userId)
  const topPerformers = await getTopPerformers(supabaseClient, userId, 5)

  return {
    overview: {
      totalSuppliers: suppliersCount.count || 0,
      activeRFQs: activeRFQs.count || 0,
      totalNegotiations: totalNegotiations.count || 0,
      avgResponseTime: avgResponseTime || 0
    },
    trends: rfqTrends,
    distribution: supplierDistribution,
    topPerformers
  }
}

async function getSupplierPerformance(supabaseClient: any, userId: string, timeRange: string, filters: any) {
  const { data: suppliers, error } = await supabaseClient
    .from('suppliers')
    .select(`
      id,
      company_name,
      country,
      created_at,
      rfq_suppliers!inner(
        rfq_id,
        status,
        sent_at,
        rfq_responses(
          id,
          total_price,
          delivery_time,
          created_at
        )
      )
    `)
    .eq('user_id', userId)

  if (error) throw error

  const performance = suppliers.map(supplier => {
    const rfqs = supplier.rfq_suppliers || []
    const responses = rfqs.flatMap(rfq => rfq.rfq_responses || [])
    
    const responseRate = rfqs.length > 0 ? (responses.length / rfqs.length) * 100 : 0
    const avgPrice = responses.length > 0 ? responses.reduce((sum, r) => sum + (r.total_price || 0), 0) / responses.length : 0
    const avgDeliveryTime = responses.length > 0 ? responses.reduce((sum, r) => sum + (r.delivery_time || 0), 0) / responses.length : 0
    
    // Score baseado em múltiplos fatores
    const score = calculateSupplierScore(responseRate, avgPrice, avgDeliveryTime, responses.length)

    return {
      id: supplier.id,
      name: supplier.company_name,
      country: supplier.country,
      responseRate: Math.round(responseRate),
      avgPrice: Math.round(avgPrice),
      avgDeliveryTime: Math.round(avgDeliveryTime),
      totalResponses: responses.length,
      score: Math.round(score),
      lastActivity: responses.length > 0 ? responses[responses.length - 1].created_at : supplier.created_at
    }
  })

  return performance.sort((a, b) => b.score - a.score)
}

async function getRFQAnalytics(supabaseClient: any, userId: string, timeRange: string, filters: any) {
  const dateFilter = getDateFilter(timeRange)
  
  const { data: rfqs, error } = await supabaseClient
    .from('rfqs')
    .select(`
      id,
      title,
      status,
      created_at,
      deadline,
      rfq_suppliers(
        id,
        status,
        sent_at,
        rfq_responses(
          id,
          total_price,
          delivery_time
        )
      )
    `)
    .eq('user_id', userId)
    .gte('created_at', dateFilter)

  if (error) throw error

  const analytics = {
    totalRFQs: rfqs.length,
    byStatus: {},
    avgResponseTime: 0,
    avgResponsesPerRFQ: 0,
    costSavings: 0,
    trends: []
  }

  // Análise por status
  const statusCount = rfqs.reduce((acc, rfq) => {
    acc[rfq.status] = (acc[rfq.status] || 0) + 1
    return acc
  }, {})
  analytics.byStatus = statusCount

  // Cálculo de métricas avançadas
  const responseTimes = []
  const responseCounts = []
  let totalSavings = 0

  rfqs.forEach(rfq => {
    const suppliers = rfq.rfq_suppliers || []
    const responses = suppliers.flatMap(s => s.rfq_responses || [])
    
    responseCounts.push(responses.length)
    
    if (responses.length > 1) {
      const prices = responses.map(r => r.total_price).filter(p => p > 0)
      if (prices.length > 1) {
        const maxPrice = Math.max(...prices)
        const minPrice = Math.min(...prices)
        totalSavings += maxPrice - minPrice
      }
    }
  })

  analytics.avgResponsesPerRFQ = responseCounts.length > 0 ? 
    Math.round(responseCounts.reduce((sum, count) => sum + count, 0) / responseCounts.length) : 0
  analytics.costSavings = Math.round(totalSavings)

  return analytics
}

async function getCostTrends(supabaseClient: any, userId: string, timeRange: string, filters: any) {
  const { data: responses, error } = await supabaseClient
    .from('rfq_responses')
    .select(`
      total_price,
      created_at,
      rfq_suppliers!inner(
        rfqs!inner(
          user_id,
          title
        )
      )
    `)
    .eq('rfq_suppliers.rfqs.user_id', userId)
    .order('created_at')

  if (error) throw error

  // Agrupar por mês/semana dependendo do range
  const trends = groupDataByPeriod(responses, timeRange)
  
  return {
    trends,
    summary: {
      totalValue: responses.reduce((sum, r) => sum + (r.total_price || 0), 0),
      avgValue: responses.length > 0 ? responses.reduce((sum, r) => sum + (r.total_price || 0), 0) / responses.length : 0,
      count: responses.length
    }
  }
}

async function generateAIInsights(supabaseClient: any, userId: string, metricType: string) {
  // Simular insights baseados em IA
  const insights = [
    {
      type: 'performance',
      title: 'Fornecedores de Alto Desempenho',
      description: 'Identifiquei 3 fornecedores com taxa de resposta acima de 90% e preços competitivos.',
      action: 'Considere priorizá-los nas próximas negociações.',
      priority: 'high'
    },
    {
      type: 'cost',
      title: 'Oportunidade de Economia',
      description: 'Análise mostra potencial de economia de 15% em componentes eletrônicos.',
      action: 'Revise contratos com fornecedores atuais ou explore novas opções.',
      priority: 'medium'
    },
    {
      type: 'trend',
      title: 'Tendência de Preços',
      description: 'Preços de matérias-primas subiram 8% no último trimestre.',
      action: 'Considere negociar contratos de longo prazo para estabilizar custos.',
      priority: 'medium'
    }
  ]

  return insights
}

async function getPredictiveAnalytics(supabaseClient: any, userId: string, timeRange: string) {
  // Análise preditiva simplificada
  const predictions = {
    priceForecast: {
      trend: 'upward',
      confidence: 0.78,
      expectedChange: 5.2,
      period: '3 meses'
    },
    demandForecast: {
      trend: 'stable',
      confidence: 0.85,
      expectedChange: 2.1,
      period: '2 meses'
    },
    supplierReliability: [
      { supplierId: '1', name: 'Fornecedor A', reliability: 0.92, trend: 'improving' },
      { supplierId: '2', name: 'Fornecedor B', reliability: 0.78, trend: 'stable' },
      { supplierId: '3', name: 'Fornecedor C', reliability: 0.65, trend: 'declining' }
    ]
  }

  return predictions
}

// Funções auxiliares
function getDateFilter(timeRange: string): string {
  const now = new Date()
  let days = 30

  switch (timeRange) {
    case '7d': days = 7; break
    case '30d': days = 30; break
    case '90d': days = 90; break
    case '1y': days = 365; break
    default: days = 30
  }

  const date = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
  return date.toISOString()
}

async function calculateAverageResponseTime(supabaseClient: any, userId: string, dateFilter: string): Promise<number> {
  // Implementar cálculo real baseado nos dados
  return Math.round(Math.random() * 48 + 12) // 12-60 horas simulado
}

async function getRFQTrends(supabaseClient: any, userId: string, timeRange: string) {
  // Simular dados de tendência
  const trends = []
  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
  
  for (let i = days; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    
    trends.push({
      date: date.toISOString().split('T')[0],
      rfqs: Math.floor(Math.random() * 10) + 1,
      responses: Math.floor(Math.random() * 25) + 5
    })
  }
  
  return trends
}

async function getSupplierDistribution(supabaseClient: any, userId: string) {
  const { data: suppliers } = await supabaseClient
    .from('suppliers')
    .select('country')
    .eq('user_id', userId)

  const distribution = suppliers?.reduce((acc, supplier) => {
    const country = supplier.country || 'Não informado'
    acc[country] = (acc[country] || 0) + 1
    return acc
  }, {}) || {}

  return Object.entries(distribution).map(([country, count]) => ({
    country,
    count
  }))
}

async function getTopPerformers(supabaseClient: any, userId: string, limit: number) {
  // Implementar lógica real baseada em métricas de performance
  return [
    { name: 'TechCorp Ltd', score: 95, country: 'China' },
    { name: 'Global Manufacturing', score: 89, country: 'Taiwan' },
    { name: 'Innovation Electronics', score: 84, country: 'Coreia do Sul' },
    { name: 'Premium Components', score: 78, country: 'Japão' },
    { name: 'Quality First Inc', score: 72, country: 'Singapura' }
  ].slice(0, limit)
}

function calculateSupplierScore(responseRate: number, avgPrice: number, avgDeliveryTime: number, totalResponses: number): number {
  // Algoritmo simplificado de score
  const responseWeight = 0.3
  const priceWeight = 0.25
  const deliveryWeight = 0.25
  const volumeWeight = 0.2

  const responseScore = responseRate
  const priceScore = avgPrice > 0 ? Math.max(0, 100 - (avgPrice / 1000)) : 50
  const deliveryScore = avgDeliveryTime > 0 ? Math.max(0, 100 - avgDeliveryTime * 2) : 50
  const volumeScore = Math.min(100, totalResponses * 10)

  return (responseScore * responseWeight) + 
         (priceScore * priceWeight) + 
         (deliveryScore * deliveryWeight) + 
         (volumeScore * volumeWeight)
}

function groupDataByPeriod(data: any[], timeRange: string) {
  // Agrupar dados por período (dia/semana/mês)
  const grouped = data.reduce((acc, item) => {
    const date = new Date(item.created_at)
    const period = timeRange === '7d' ? 
      date.toISOString().split('T')[0] :
      `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`
    
    if (!acc[period]) {
      acc[period] = { period, values: [], count: 0 }
    }
    
    acc[period].values.push(item.total_price || 0)
    acc[period].count++
    
    return acc
  }, {})

  return Object.values(grouped).map((group: any) => ({
    period: group.period,
    avgValue: group.values.reduce((sum: number, val: number) => sum + val, 0) / group.values.length,
    count: group.count,
    totalValue: group.values.reduce((sum: number, val: number) => sum + val, 0)
  }))
}

async function generateCustomReport(supabaseClient: any, userId: string, filters: any) {
  // Gerar relatório customizado
  return {
    title: 'Relatório de Procurement',
    generatedAt: new Date().toISOString(),
    sections: [
      {
        title: 'Resumo Executivo',
        data: 'Análise consolidada do período...'
      },
      {
        title: 'Performance dos Fornecedores',
        data: 'Ranking e métricas detalhadas...'
      },
      {
        title: 'Análise de Custos',
        data: 'Tendências e oportunidades...'
      }
    ]
  }
}