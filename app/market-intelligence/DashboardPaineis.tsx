'use client';

import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface KPIData {
  total_imports_value: number;
  total_weight: number;
  unique_ncms: number;
  unique_countries: number;
  growth_rate: number;
  avg_price_kg: number;
}

interface ChartData {
  monthly_trends: Array<{
    mes: string;
    valor: number;
    variacao: number;
  }>;
  top_ncms: Array<{
    ncm: string;
    descricao: string;
    valor: number;
    participacao: number;
  }>;
  top_countries: Array<{
    pais: string;
    valor: number;
    participacao: number;
  }>;
}

interface DashboardData {
  kpis: KPIData;
  charts: ChartData;
  last_update: string;
}

interface Filters {
  ncm?: string;
  pais?: string;
  uf?: string;
  periodo_inicio?: string;
  periodo_fim?: string;
}

export default function DashboardPaineis() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>({});
  const [activeKPI, setActiveKPI] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, [filters]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/functions/v1/comex-data-ingestion?action=get_dashboard_data', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
        }
      });

      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatWeight = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M kg`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K kg`;
    }
    return `${value.toFixed(0)} kg`;
  };

  const getVariationColor = (variation: number) => {
    if (variation > 0) return 'text-green-600';
    if (variation < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getVariationIcon = (variation: number) => {
    if (variation > 0) return 'ri-arrow-up-line';
    if (variation < 0) return 'ri-arrow-down-line';
    return 'ri-subtract-line';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="p-6">
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-8 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <Card>
        <div className="p-8 text-center">
          <i className="ri-database-2-line text-4xl text-gray-400 mb-4 block"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Dados não disponíveis</h3>
          <p className="text-gray-500 mb-4">Execute a ingestão de dados para visualizar os painéis</p>
          <Button onClick={loadDashboardData}>
            <i className="ri-refresh-line mr-2"></i>
            Recarregar
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtros Avançados */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtros Avançados</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">NCM</label>
              <input
                type="text"
                placeholder="Ex: 85171231"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={filters.ncm || ''}
                onChange={(e) => setFilters({...filters, ncm: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">País</label>
              <select 
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={filters.pais || ''}
                onChange={(e) => setFilters({...filters, pais: e.target.value})}
              >
                <option value="">Todos os países</option>
                <option value="China">China</option>
                <option value="Estados Unidos">Estados Unidos</option>
                <option value="Coreia do Sul">Coreia do Sul</option>
                <option value="Alemanha">Alemanha</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">UF</label>
              <select 
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={filters.uf || ''}
                onChange={(e) => setFilters({...filters, uf: e.target.value})}
              >
                <option value="">Todos os estados</option>
                <option value="SP">São Paulo</option>
                <option value="RJ">Rio de Janeiro</option>
                <option value="PR">Paraná</option>
                <option value="SC">Santa Catarina</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Período Início</label>
              <input
                type="month"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={filters.periodo_inicio || ''}
                onChange={(e) => setFilters({...filters, periodo_inicio: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Período Fim</label>
              <input
                type="month"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                value={filters.periodo_fim || ''}
                onChange={(e) => setFilters({...filters, periodo_fim: e.target.value})}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* KPIs Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card 
          className={`cursor-pointer transition-all ${activeKPI === 'value' ? 'ring-2 ring-blue-500' : ''}`}
          onClick={() => setActiveKPI(activeKPI === 'value' ? null : 'value')}
        >
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Valor Total Importado</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(dashboardData.kpis.total_imports_value)}
                </p>
                <div className={`flex items-center mt-1 ${getVariationColor(dashboardData.kpis.growth_rate)}`}>
                  <i className={`${getVariationIcon(dashboardData.kpis.growth_rate)} mr-1`}></i>
                  <span className="text-sm">{Math.abs(dashboardData.kpis.growth_rate).toFixed(1)}% MoM</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <i className="ri-money-dollar-circle-line text-xl text-blue-600"></i>
              </div>
            </div>
          </div>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${activeKPI === 'weight' ? 'ring-2 ring-green-500' : ''}`}
          onClick={() => setActiveKPI(activeKPI === 'weight' ? null : 'weight')}
        >
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Peso Total</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatWeight(dashboardData.kpis.total_weight)}
                </p>
                <div className="flex items-center mt-1 text-green-600">
                  <i className="ri-arrow-up-line mr-1"></i>
                  <span className="text-sm">8.3% MoM</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <i className="ri-scales-3-line text-xl text-green-600"></i>
              </div>
            </div>
          </div>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${activeKPI === 'ncms' ? 'ring-2 ring-purple-500' : ''}`}
          onClick={() => setActiveKPI(activeKPI === 'ncms' ? null : 'ncms')}
        >
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">NCMs Únicos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData.kpis.unique_ncms.toLocaleString()}
                </p>
                <div className="flex items-center mt-1 text-purple-600">
                  <i className="ri-arrow-up-line mr-1"></i>
                  <span className="text-sm">5.7% MoM</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <i className="ri-hash text-xl text-purple-600"></i>
              </div>
            </div>
          </div>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${activeKPI === 'countries' ? 'ring-2 ring-orange-500' : ''}`}
          onClick={() => setActiveKPI(activeKPI === 'countries' ? null : 'countries')}
        >
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Países Origem</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData.kpis.unique_countries}
                </p>
                <div className="flex items-center mt-1 text-orange-600">
                  <i className="ri-arrow-right-line mr-1"></i>
                  <span className="text-sm">Estável</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <i className="ri-global-line text-xl text-orange-600"></i>
              </div>
            </div>
          </div>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${activeKPI === 'price' ? 'ring-2 ring-red-500' : ''}`}
          onClick={() => setActiveKPI(activeKPI === 'price' ? null : 'price')}
        >
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Preço Médio/kg</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(dashboardData.kpis.avg_price_kg)}
                </p>
                <div className="flex items-center mt-1 text-red-600">
                  <i className="ri-arrow-down-line mr-1"></i>
                  <span className="text-sm">3.2% MoM</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <i className="ri-price-tag-3-line text-xl text-red-600"></i>
              </div>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Última Atualização</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Date(dashboardData.last_update).toLocaleString('pt-BR')}
                </p>
                <div className="flex items-center mt-1 text-blue-600">
                  <i className="ri-time-line mr-1"></i>
                  <span className="text-sm">Dados em tempo real</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <i className="ri-refresh-line text-xl text-blue-600"></i>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Gráficos e Análises */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Tendência Mensal de Importações">
          <div className="space-y-4">
            {dashboardData.charts.monthly_trends.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">
                    {new Date(item.mes + '-01').toLocaleDateString('pt-BR', { 
                      year: 'numeric', 
                      month: 'long' 
                    })}
                  </p>
                  <p className="text-sm text-gray-600">{formatCurrency(item.valor)}</p>
                </div>
                <div className={`flex items-center ${getVariationColor(item.variacao)}`}>
                  <i className={`${getVariationIcon(item.variacao)} mr-1`}></i>
                  <span className="font-medium">{Math.abs(item.variacao).toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Top NCMs por Valor">
          <div className="space-y-4">
            {dashboardData.charts.top_ncms.map((item, index) => (
              <div key={index} className="p-3 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium text-gray-900">{item.ncm}</p>
                    <p className="text-sm text-gray-600">{item.descricao}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(item.valor)}</p>
                    <p className="text-sm text-blue-600">{item.participacao.toFixed(1)}%</p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${item.participacao}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Países de Origem - Participação">
          <div className="space-y-4">
            {dashboardData.charts.top_countries.map((item, index) => (
              <div key={index} className="p-3 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-6 h-4 bg-gray-300 rounded mr-3"></div>
                    <div>
                      <p className="font-medium text-gray-900">{item.pais}</p>
                      <p className="text-sm text-gray-600">{formatCurrency(item.valor)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{item.participacao.toFixed(1)}%</p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ width: `${item.participacao}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Comparativo Year-over-Year">
          <div className="text-center py-8">
            <i className="ri-line-chart-line text-4xl text-gray-400 mb-4 block"></i>
            <p className="text-gray-500 mb-4">Gráfico YoY será carregado aqui</p>
            <p className="text-sm text-gray-400">Aguardando dados de anos anteriores</p>
          </div>
        </Card>
      </div>
    </div>
  );
}