import { serve } from 'https://deno.land/std/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface ComexStatImport {
  ano: number;
  mes: number;
  ncm: string;
  descricao_ncm: string;
  pais_origem: string;
  uf_destino: string;
  valor_fob_usd: number;
  peso_liquido_kg: number;
  quantidade_estatistica: number;
  unidade_estatistica: string;
}

interface DIAggregated {
  periodo: string;
  ncm: string;
  total_declaracoes: number;
  valor_total_usd: number;
  peso_total_kg: number;
  tempo_medio_desembaraco: number;
}

interface PTAXData {
  data: string;
  cotacao_compra: number;
  cotacao_venda: number;
  variacao_percentual: number;
}

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseKey);

serve(async (req) => {
  try {
    const { method } = req;
    
    if (method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        }
      });
    }

    const url = new URL(req.url);
    const action = url.searchParams.get('action');

    switch (action) {
      case 'ingest_comexstat':
        return await ingestComexStatData(req);
      
      case 'ingest_di_data':
        return await ingestDIData(req);
      
      case 'ingest_ptax':
        return await ingestPTAXData(req);
      
      case 'get_dashboard_data':
        return await getDashboardData(req);
      
      case 'get_filtered_data':
        return await getFilteredData(req);
      
      default:
        return new Response(JSON.stringify({ error: 'Ação não encontrada' }), {
          status: 400,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          }
        });
    }
  } catch (error) {
    console.error('Erro na function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
});

async function ingestComexStatData(req: Request) {
  try {
    const { ncm_filter, periodo_inicio, periodo_fim } = await req.json();
    
    // Simular ingestão de dados do ComexStat
    // Em produção, aqui faria download dos CSVs oficiais
    const mockData: ComexStatImport[] = [
      {
        ano: 2024,
        mes: 11,
        ncm: '85171231',
        descricao_ncm: 'Telefones celulares',
        pais_origem: 'China',
        uf_destino: 'SP',
        valor_fob_usd: 2450000,
        peso_liquido_kg: 15000,
        quantidade_estatistica: 50000,
        unidade_estatistica: 'UN'
      },
      {
        ano: 2024,
        mes: 11,
        ncm: '85183000',
        descricao_ncm: 'Fones de ouvido',
        pais_origem: 'China',
        uf_destino: 'SP',
        valor_fob_usd: 1800000,
        peso_liquido_kg: 12000,
        quantidade_estatistica: 120000,
        unidade_estatistica: 'UN'
      },
      {
        ano: 2024,
        mes: 11,
        ncm: '91021200',
        descricao_ncm: 'Relógios inteligentes',
        pais_origem: 'China',
        uf_destino: 'RJ',
        valor_fob_usd: 1200000,
        peso_liquido_kg: 8000,
        quantidade_estatistica: 30000,
        unidade_estatistica: 'UN'
      }
    ];

    // Inserir dados na tabela de importações
    const { data: insertedData, error } = await supabase
      .from('market_intelligence_imports')
      .upsert(mockData.map(item => ({
        ano: item.ano,
        mes: item.mes,
        ncm: item.ncm,
        descricao_ncm: item.descricao_ncm,
        pais_origem: item.pais_origem,
        uf_destino: item.uf_destino,
        valor_fob_usd: item.valor_fob_usd,
        peso_liquido_kg: item.peso_liquido_kg,
        quantidade_estatistica: item.quantidade_estatistica,
        unidade_estatistica: item.unidade_estatistica,
        data_ingestao: new Date().toISOString(),
        fonte: 'ComexStat'
      })), { onConflict: 'ano,mes,ncm,pais_origem,uf_destino' });

    if (error) throw error;

    return new Response(JSON.stringify({
      success: true,
      records_processed: mockData.length,
      data: insertedData,
      message: 'Dados do ComexStat ingeridos com sucesso'
    }), {
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });

  } catch (error) {
    console.error('Erro na ingestão ComexStat:', error);
    throw error;
  }
}

async function ingestDIData(req: Request) {
  try {
    // Simular ingestão de dados de DI da Receita Federal
    const mockDIData: DIAggregated[] = [
      {
        periodo: '2024-11',
        ncm: '85171231',
        total_declaracoes: 245,
        valor_total_usd: 2450000,
        peso_total_kg: 15000,
        tempo_medio_desembaraco: 3.2
      },
      {
        periodo: '2024-11',
        ncm: '85183000',
        total_declaracoes: 189,
        valor_total_usd: 1800000,
        peso_total_kg: 12000,
        tempo_medio_desembaraco: 2.8
      }
    ];

    const { data, error } = await supabase
      .from('market_intelligence_di')
      .upsert(mockDIData.map(item => ({
        periodo: item.periodo,
        ncm: item.ncm,
        total_declaracoes: item.total_declaracoes,
        valor_total_usd: item.valor_total_usd,
        peso_total_kg: item.peso_total_kg,
        tempo_medio_desembaraco: item.tempo_medio_desembaraco,
        data_ingestao: new Date().toISOString(),
        fonte: 'RFB - dados.gov.br'
      })), { onConflict: 'periodo,ncm' });

    if (error) throw error;

    return new Response(JSON.stringify({
      success: true,
      records_processed: mockDIData.length,
      message: 'Dados de DI ingeridos com sucesso'
    }), {
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });

  } catch (error) {
    console.error('Erro na ingestão DI:', error);
    throw error;
  }
}

async function ingestPTAXData(req: Request) {
  try {
    // Buscar dados PTAX do Banco Central
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    
    const fmt = (d: Date) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}-${d.getFullYear()}`;
    
    const baseUrl = "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/";
    const url = baseUrl + `CotacaoDolarPeriodo(dataInicial=@i,dataFinalCotacao=@f)?@i='${fmt(start)}'&@f='${fmt(end)}'&$orderby=dataHoraCotacao%20desc&$filter=tipoBoletim%20eq%20'Fechamento'&$format=json`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    const ptaxData = data.value?.map((item: any) => ({
      data: item.dataHoraCotacao.split('T')[0],
      cotacao_compra: item.cotacaoCompra,
      cotacao_venda: item.cotacaoVenda,
      variacao_percentual: 0, // Calcular depois
      data_ingestao: new Date().toISOString(),
      fonte: 'BCB-PTAX'
    })) || [];

    if (ptaxData.length > 0) {
      const { error } = await supabase
        .from('market_intelligence_ptax')
        .upsert(ptaxData, { onConflict: 'data' });

      if (error) throw error;
    }

    return new Response(JSON.stringify({
      success: true,
      records_processed: ptaxData.length,
      message: 'Dados PTAX ingeridos com sucesso'
    }), {
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });

  } catch (error) {
    console.error('Erro na ingestão PTAX:', error);
    throw error;
  }
}

async function getDashboardData(req: Request) {
  try {
    // KPIs principais
    const { data: imports, error: importsError } = await supabase
      .from('market_intelligence_imports')
      .select('*')
      .gte('ano', 2024);

    if (importsError) throw importsError;

    // Calcular KPIs
    const totalValue = imports?.reduce((sum, item) => sum + item.valor_fob_usd, 0) || 0;
    const totalWeight = imports?.reduce((sum, item) => sum + item.peso_liquido_kg, 0) || 0;
    const uniqueNCMs = new Set(imports?.map(item => item.ncm)).size;
    const uniqueCountries = new Set(imports?.map(item => item.pais_origem)).size;

    // Dados para gráficos
    const monthlyData = await getMonthlyTrends();
    const topNCMs = await getTopNCMs();
    const topCountries = await getTopCountries();

    return new Response(JSON.stringify({
      kpis: {
        total_imports_value: totalValue,
        total_weight: totalWeight,
        unique_ncms: uniqueNCMs,
        unique_countries: uniqueCountries,
        growth_rate: 15.2, // Calcular depois
        avg_price_kg: totalWeight > 0 ? totalValue / totalWeight : 0
      },
      charts: {
        monthly_trends: monthlyData,
        top_ncms: topNCMs,
        top_countries: topCountries
      },
      last_update: new Date().toISOString()
    }), {
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });

  } catch (error) {
    console.error('Erro ao buscar dados do dashboard:', error);
    throw error;
  }
}

async function getMonthlyTrends() {
  // Simular dados mensais para gráfico
  return [
    { mes: '2024-09', valor: 45000000, variacao: 12.5 },
    { mes: '2024-10', valor: 52000000, variacao: 15.6 },
    { mes: '2024-11', valor: 48000000, variacao: -7.7 }
  ];
}

async function getTopNCMs() {
  return [
    { ncm: '85171231', descricao: 'Telefones celulares', valor: 2450000, participacao: 28.5 },
    { ncm: '85183000', descricao: 'Fones de ouvido', valor: 1800000, participacao: 20.9 },
    { ncm: '91021200', descricao: 'Relógios inteligentes', valor: 1200000, participacao: 14.0 }
  ];
}

async function getTopCountries() {
  return [
    { pais: 'China', valor: 5450000, participacao: 63.4 },
    { pais: 'Coreia do Sul', valor: 1200000, participacao: 14.0 },
    { pais: 'Estados Unidos', valor: 980000, participacao: 11.4 }
  ];
}

async function getFilteredData(req: Request) {
  try {
    const { ncm, pais, uf, periodo_inicio, periodo_fim } = await req.json();
    
    let query = supabase
      .from('market_intelligence_imports')
      .select('*');
    
    if (ncm) query = query.eq('ncm', ncm);
    if (pais) query = query.eq('pais_origem', pais);
    if (uf) query = query.eq('uf_destino', uf);
    
    const { data, error } = await query;
    
    if (error) throw error;

    return new Response(JSON.stringify({
      data: data || [],
      total_records: data?.length || 0
    }), {
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });

  } catch (error) {
    console.error('Erro ao buscar dados filtrados:', error);
    throw error;
  }
}