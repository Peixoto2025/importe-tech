import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { period = '30d' } = req.query;
    
    // Calcular data de início baseada no período
    const daysAgo = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysAgo);

    // Consultar dados PTAX
    const { data: ptaxData, error: ptaxError } = await supabase
      .from('mi_fx_ptax')
      .select('*')
      .gte('data_cotacao', startDate.toISOString().split('T')[0])
      .order('data_cotacao', { ascending: false });

    if (ptaxError) throw ptaxError;

    // Consultar RFQ responses para análise de preços
    const { data: rfqResponses, error: rfqError } = await supabase
      .from('rfq_responses')
      .select(`
        id,
        price,
        currency,
        created_at,
        rfq_id,
        supplier_id,
        rfqs!inner(created_at, status)
      `)
      .gte('created_at', startDate.toISOString());

    if (rfqError) throw rfqError;

    // Consultar dados de simulações para análise de custos
    const { data: simulacoes, error: simError } = await supabase
      .from('simulacoes_viabilidade')
      .select(`
        id,
        valor_fob,
        valor_cif,
        total_impostos,
        custo_total,
        created_at,
        moeda
      `)
      .gte('created_at', startDate.toISOString());

    if (simError) throw simError;

    // Processar dados PTAX
    const ptaxStats = {
      current: ptaxData?.[0]?.valor_venda || 0,
      average: ptaxData?.length > 0 ? 
        ptaxData.reduce((sum, p) => sum + (p.valor_venda || 0), 0) / ptaxData.length : 0,
      min: ptaxData?.length > 0 ? Math.min(...ptaxData.map(p => p.valor_venda || 0)) : 0,
      max: ptaxData?.length > 0 ? Math.max(...ptaxData.map(p => p.valor_venda || 0)) : 0,
      variation: 0
    };

    if (ptaxData?.length >= 2) {
      const latest = ptaxData[0]?.valor_venda || 0;
      const previous = ptaxData[1]?.valor_venda || 0;
      ptaxStats.variation = previous > 0 ? ((latest - previous) / previous) * 100 : 0;
    }

    // Processar dados de RFQ (preços de fornecedores)
    const rfqStats = {
      total_quotes: rfqResponses?.length || 0,
      avg_price: rfqResponses?.length > 0 ? 
        rfqResponses.reduce((sum, r) => sum + (r.price || 0), 0) / rfqResponses.length : 0,
      price_range: {
        min: rfqResponses?.length > 0 ? Math.min(...rfqResponses.map(r => r.price || 0)) : 0,
        max: rfqResponses?.length > 0 ? Math.max(...rfqResponses.map(r => r.price || 0)) : 0
      }
    };

    // Processar dados de simulações (custos de importação)
    const costStats = {
      total_simulations: simulacoes?.length || 0,
      avg_total_cost: simulacoes?.length > 0 ? 
        simulacoes.reduce((sum, s) => sum + (s.custo_total || 0), 0) / simulacoes.length : 0,
      avg_taxes: simulacoes?.length > 0 ? 
        simulacoes.reduce((sum, s) => sum + (s.total_impostos || 0), 0) / simulacoes.length : 0,
      cost_breakdown: {
        fob: simulacoes?.reduce((sum, s) => sum + (s.valor_fob || 0), 0) || 0,
        cif: simulacoes?.reduce((sum, s) => sum + (s.valor_cif || 0), 0) || 0,
        taxes: simulacoes?.reduce((sum, s) => sum + (s.total_impostos || 0), 0) || 0
      }
    };

    // Dados históricos PTAX (últimos 30 dias)
    const ptaxHistory = ptaxData?.slice(0, 30).reverse().map(p => ({
      date: p.data_cotacao,
      value: p.valor_venda,
      variation: 0
    })) || [];

    // Calcular variação diária
    for (let i = 1; i < ptaxHistory.length; i++) {
      const current = ptaxHistory[i].value;
      const previous = ptaxHistory[i - 1].value;
      ptaxHistory[i].variation = previous > 0 ? ((current - previous) / previous) * 100 : 0;
    }

    // Análise de tendências de preços por período
    const priceAnalysis = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));
      
      const dayQuotes = rfqResponses?.filter(r => {
        const createdAt = new Date(r.created_at);
        return createdAt >= dayStart && createdAt <= dayEnd;
      }) || [];

      const daySimulations = simulacoes?.filter(s => {
        const createdAt = new Date(s.created_at);
        return createdAt >= dayStart && createdAt <= dayEnd;
      }) || [];

      priceAnalysis.push({
        date: dayStart.toISOString().split('T')[0],
        quotes_count: dayQuotes.length,
        avg_quote_price: dayQuotes.length > 0 ? 
          dayQuotes.reduce((sum, q) => sum + (q.price || 0), 0) / dayQuotes.length : 0,
        simulations_count: daySimulations.length,
        avg_total_cost: daySimulations.length > 0 ? 
          daySimulations.reduce((sum, s) => sum + (s.custo_total || 0), 0) / daySimulations.length : 0
      });
    }

    const response = {
      ptax: ptaxStats,
      rfq_prices: rfqStats,
      import_costs: costStats,
      ptax_history: ptaxHistory,
      price_analysis: priceAnalysis,
      period,
      last_updated: new Date().toISOString()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Analytics prices error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}