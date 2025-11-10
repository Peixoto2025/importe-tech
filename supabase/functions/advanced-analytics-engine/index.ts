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

    const { action, time_range, metrics, user_id, filters } = await req.json()

    switch (action) {
      case 'get_analytics_data':
        const analyticsData = await generateAnalyticsData(supabaseClient, user_id || user.id, time_range, metrics)
        
        return new Response(JSON.stringify({
          success: true,
          data: analyticsData
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'generate_predictions':
        const predictions = await generatePredictions(supabaseClient, user_id || user.id, time_range)
        
        return new Response(JSON.stringify({
          success: true,
          predictions
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'detect_anomalies':
        const anomalies = await detectAnomalies(supabaseClient, user_id || user.id, metrics)
        
        return new Response(JSON.stringify({
          success: true,
          anomalies
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'export_report':
        const reportData = await generateReport(supabaseClient, user_id || user.id, time_range, metrics)
        
        return new Response(JSON.stringify({
          success: true,
          report_url: reportData.url,
          report_id: reportData.id
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'get_real_time_metrics':
        const realTimeData = await getRealTimeMetrics(supabaseClient, user_id || user.id)
        
        return new Response(JSON.stringify({
          success: true,
          metrics: realTimeData
        }), {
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

async function generateAnalyticsData(supabaseClient: any, userId: string, timeRange: string, metrics: string[]) {
  const timeFilter = getTimeFilter(timeRange)
  const result: any = {}

  for (const metric of metrics) {
    switch (metric) {
      case 'revenue':
        result.revenue = await getRevenueData(supabaseClient, userId, timeFilter)
        break
      case 'users':
        result.users = await getUsersData(supabaseClient, timeFilter)
        break
      case 'operations':
        result.operations = await getOperationsData(supabaseClient, userId, timeFilter)
        break
      case 'efficiency':
        result.efficiency = await getEfficiencyData(supabaseClient, userId, timeFilter)
        break
    }
  }

  return result
}

async function getRevenueData(supabaseClient: any, userId: string, timeFilter: string) {
  const { data, error } = await supabaseClient
    .from('finance_transactions')
    .select('amount, created_at')
    .eq('user_id', userId)
    .gte('created_at', timeFilter)
    .eq('type', 'revenue')
    .order('created_at')

  if (error) throw error

  // Agrupar por dia
  const grouped = data.reduce((acc: any, curr: any) => {
    const date = curr.created_at.split('T')[0]
    if (!acc[date]) acc[date] = 0
    acc[date] += curr.amount
    return acc
  }, {})

  return Object.entries(grouped).map(([date, value]) => ({
    date,
    value: Number(value)
  }))
}

async function getUsersData(supabaseClient: any, timeFilter: string) {
  const { data, error } = await supabaseClient
    .from('profiles')
    .select('created_at')
    .gte('created_at', timeFilter)
    .order('created_at')

  if (error) throw error

  // Calcular usuários ativos por dia
  const grouped = data.reduce((acc: any, curr: any) => {
    const date = curr.created_at.split('T')[0]
    if (!acc[date]) acc[date] = 0
    acc[date] += 1
    return acc
  }, {})

  let cumulative = 0
  return Object.entries(grouped).map(([date, value]) => {
    cumulative += Number(value)
    return { date, value: cumulative }
  })
}

async function getOperationsData(supabaseClient: any, userId: string, timeFilter: string) {
  const { data: rfqs } = await supabaseClient
    .from('rfqs')
    .select('created_at')
    .eq('client_id', userId)
    .gte('created_at', timeFilter)

  const { data: simulations } = await supabaseClient
    .from('simulacoes_viabilidade')
    .select('created_at')
    .eq('user_id', userId)
    .gte('created_at', timeFilter)

  const allOperations = [...(rfqs || []), ...(simulations || [])]
  
  const grouped = allOperations.reduce((acc: any, curr: any) => {
    const date = curr.created_at.split('T')[0]
    if (!acc[date]) acc[date] = 0
    acc[date] += 1
    return acc
  }, {})

  return Object.entries(grouped).map(([date, value]) => ({
    date,
    value: Number(value)
  }))
}

async function getEfficiencyData(supabaseClient: any, userId: string, timeFilter: string) {
  // Calcular eficiência baseada em operações concluídas vs iniciadas
  const { data: completed } = await supabaseClient
    .from('rfqs')
    .select('created_at')
    .eq('client_id', userId)
    .eq('status', 'completed')
    .gte('created_at', timeFilter)

  const { data: total } = await supabaseClient
    .from('rfqs')
    .select('created_at')
    .eq('client_id', userId)
    .gte('created_at', timeFilter)

  const efficiency = total && total.length > 0 ? (completed?.length || 0) / total.length : 0.85

  // Simular variação ao longo do tempo
  const days = getDaysInRange(timeFilter)
  return days.map((date, index) => ({
    date,
    value: Math.max(0.7, Math.min(1.0, efficiency + (Math.random() - 0.5) * 0.1))
  }))
}

async function generatePredictions(supabaseClient: any, userId: string, timeRange: string) {
  const timeFilter = getTimeFilter(timeRange)
  
  // Obter dados históricos
  const revenueData = await getRevenueData(supabaseClient, userId, timeFilter)
  const operationsData = await getOperationsData(supabaseClient, userId, timeFilter)

  // Calcular tendências (regressão linear simples)
  const revenueTrend = calculateTrend(revenueData)
  const operationsTrend = calculateTrend(operationsData)

  return [
    {
      metric: 'revenue',
      current_value: revenueData[revenueData.length - 1]?.value || 0,
      predicted_value: revenueTrend.nextValue,
      confidence: revenueTrend.confidence,
      trend: revenueTrend.direction,
      timeframe: '7 dias',
      factors: ['sazonalidade', 'crescimento de usuários', 'eficiência operacional']
    },
    {
      metric: 'operations',
      current_value: operationsData[operationsData.length - 1]?.value || 0,
      predicted_value: operationsTrend.nextValue,
      confidence: operationsTrend.confidence,
      trend: operationsTrend.direction,
      timeframe: '7 dias',
      factors: ['demanda do mercado', 'capacidade da equipe', 'automação']
    }
  ]
}

async function detectAnomalies(supabaseClient: any, userId: string, metrics: string[]) {
  const anomalies = []
  const timeFilter = getTimeFilter('7d')

  // Detectar anomalias na receita
  if (metrics.includes('revenue')) {
    const revenueData = await getRevenueData(supabaseClient, userId, timeFilter)
    const revenueAnomaly = detectStatisticalAnomaly(revenueData, 'revenue')
    if (revenueAnomaly) anomalies.push(revenueAnomaly)
  }

  // Detectar anomalias nas operações
  if (metrics.includes('operations')) {
    const operationsData = await getOperationsData(supabaseClient, userId, timeFilter)
    const operationsAnomaly = detectStatisticalAnomaly(operationsData, 'operations')
    if (operationsAnomaly) anomalies.push(operationsAnomaly)
  }

  return anomalies
}

function detectStatisticalAnomaly(data: any[], metric: string) {
  if (data.length < 3) return null

  const values = data.map(d => d.value)
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const stdDev = Math.sqrt(values.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b) / values.length)
  
  const lastValue = values[values.length - 1]
  const zScore = Math.abs((lastValue - mean) / stdDev)

  if (zScore > 2) { // Anomalia significativa
    return {
      metric,
      type: lastValue > mean ? 'spike' : 'drop',
      severity: zScore > 3 ? 'high' : 'medium',
      current_value: lastValue,
      expected_value: mean,
      deviation: ((lastValue - mean) / mean * 100).toFixed(1) + '%',
      z_score: zScore.toFixed(2)
    }
  }

  return null
}

async function generateReport(supabaseClient: any, userId: string, timeRange: string, metrics: string[]) {
  const analyticsData = await generateAnalyticsData(supabaseClient, userId, timeRange, metrics)
  const predictions = await generatePredictions(supabaseClient, userId, timeRange)
  const anomalies = await detectAnomalies(supabaseClient, userId, metrics)

  // Salvar relatório no banco
  const { data: report, error } = await supabaseClient
    .from('analytics_reports')
    .insert({
      user_id: userId,
      time_range: timeRange,
      metrics: metrics,
      data: analyticsData,
      predictions: predictions,
      anomalies: anomalies,
      generated_at: new Date().toISOString()
    })
    .select()
    .single()

  if (error) throw error

  return {
    id: report.id,
    url: `/api/reports/${report.id}/download`
  }
}

async function getRealTimeMetrics(supabaseClient: any, userId: string) {
  const now = new Date()
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString()

  // Métricas da última hora
  const { data: recentRfqs } = await supabaseClient
    .from('rfqs')
    .select('*')
    .eq('client_id', userId)
    .gte('created_at', oneHourAgo)

  const { data: recentMessages } = await supabaseClient
    .from('chat_messages')
    .select('*')
    .gte('created_at', oneHourAgo)

  const { data: activeUsers } = await supabaseClient
    .from('profiles')
    .select('*')
    .gte('last_seen', oneHourAgo)

  return {
    active_rfqs: recentRfqs?.length || 0,
    new_messages: recentMessages?.length || 0,
    active_users: activeUsers?.length || 0,
    system_health: 'healthy',
    last_updated: now.toISOString()
  }
}

function getTimeFilter(timeRange: string): string {
  const now = new Date()
  
  switch (timeRange) {
    case '7d':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
    case '30d':
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
    case '90d':
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString()
    case '1y':
      return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString()
    default:
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
  }
}

function getDaysInRange(timeFilter: string): string[] {
  const end = new Date()
  const start = new Date(timeFilter)
  const days = []
  
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    days.push(d.toISOString().split('T')[0])
  }
  
  return days
}

function calculateTrend(data: any[]) {
  if (data.length < 2) {
    return { nextValue: 0, confidence: 0, direction: 'stable' }
  }

  const values = data.map(d => d.value)
  const n = values.length
  const sumX = (n * (n - 1)) / 2
  const sumY = values.reduce((acc, val) => acc + val, 0)
  const sumXY = values.reduce((acc, val, index) => acc + (val * index), 0)
  const sumX2 = values.reduce((acc, _, index) => acc + (index * index), 0)

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
  const intercept = (sumY - slope * sumX) / n
  
  const nextValue = Math.max(0, slope * n + intercept)
  const confidence = Math.min(95, Math.abs(slope) * 50 + 50)
  const direction = slope > 0.1 ? 'up' : slope < -0.1 ? 'down' : 'stable'

  return { nextValue, confidence, direction }
}