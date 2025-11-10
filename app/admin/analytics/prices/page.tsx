
'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';

interface PriceStats {
  ptax: {
    current: number;
    average: number;
    min: number;
    max: number;
    variation: number;
  };
  rfq_prices: {
    total_quotes: number;
    avg_price: number;
    price_range: {
      min: number;
      max: number;
    };
  };
  import_costs: {
    total_simulations: number;
    avg_total_cost: number;
    avg_taxes: number;
    cost_breakdown: {
      fob: number;
      cif: number;
      taxes: number;
    };
  };
  ptax_history: Array<{
    date: string;
    value: number;
    variation: number;
  }>;
  price_analysis: Array<{
    date: string;
    quotes_count: number;
    avg_quote_price: number;
    simulations_count: number;
    avg_total_cost: number;
  }>;
  period: string;
  last_updated: string;
}

export default function PricesAnalytics() {
  const [data, setData] = useState<PriceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30d');
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/analytics/prices?period=${period}`);
      if (!response.ok) {
        throw new Error('Erro ao carregar dados');
      }
      
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [period]);

  const formatCurrency = (value: number, currency = 'BRL') => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currency
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-medium">Erro ao carregar dados</h3>
          <p className="text-red-600 text-sm mt-1">{error}</p>
          <button 
            onClick={fetchData}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics - Preços</h1>
        
        <div className="flex gap-2">
          {['7d', '30d', '90d'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                period === p
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {p === '7d' ? '7 dias' : p === '30d' ? '30 dias' : '90 dias'}
            </button>
          ))}
        </div>
      </div>

      {/* Cards PTAX */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Câmbio (PTAX)</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cotação Atual</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(data.ptax.current, 'USD')}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="ri-money-dollar-circle-line text-green-600 text-xl"></i>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Média do Período</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(data.ptax.average, 'USD')}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="ri-bar-chart-line text-blue-600 text-xl"></i>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Variação</p>
                <p className={`text-2xl font-bold ${
                  data.ptax.variation >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatPercentage(data.ptax.variation)}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                data.ptax.variation >= 0 ? 'bg-green-100' : 'bg-red-100'
              }`}>
                <i className={`text-xl ${
                  data.ptax.variation >= 0 
                    ? 'ri-arrow-up-line text-green-600' 
                    : 'ri-arrow-down-line text-red-600'
                }`}></i>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Amplitude</p>
                <p className="text-sm text-gray-900">
                  {formatCurrency(data.ptax.min, 'USD')} - {formatCurrency(data.ptax.max, 'USD')}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <i className="ri-line-chart-line text-purple-600 text-xl"></i>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Cards RFQ e Custos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cotações RFQ</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total de Cotações</span>
              <span className="text-lg font-bold text-gray-900">{data.rfq_prices.total_quotes}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Preço Médio</span>
              <span className="text-lg font-bold text-gray-900">
                {formatCurrency(data.rfq_prices.avg_price, 'USD')}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Faixa de Preços</span>
              <span className="text-sm text-gray-900">
                {formatCurrency(data.rfq_prices.price_range.min, 'USD')} - {formatCurrency(data.rfq_prices.price_range.max, 'USD')}
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Custos de Importação</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total de Simulações</span>
              <span className="text-lg font-bold text-gray-900">{data.import_costs.total_simulations}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Custo Total Médio</span>
              <span className="text-lg font-bold text-gray-900">
                {formatCurrency(data.import_costs.avg_total_cost)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Impostos Médios</span>
              <span className="text-lg font-bold text-gray-900">
                {formatCurrency(data.import_costs.avg_taxes)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Histórico PTAX */}
      <Card className="p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Histórico PTAX (Últimos 30 dias)</h3>
        <div className="space-y-2">
          {data.ptax_history.slice(0, 10).map((day, index) => (
            <div key={day.date} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
              <span className="text-sm text-gray-600">
                {new Date(day.date).toLocaleDateString('pt-BR')}
              </span>
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(day.value, 'USD')}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  day.variation >= 0 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {formatPercentage(day.variation)}
                </span>
              </div>
            </div>
          ))}
          {data.ptax_history.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">
              Nenhum dado histórico disponível
            </p>
          )}
        </div>
      </Card>

      {/* Análise de Tendências */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Análise de Preços - Últimos 7 Dias</h3>
        <div className="space-y-4">
          {data.price_analysis.map((day, index) => (
            <div key={day.date} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-gray-900">
                  {new Date(day.date).toLocaleDateString('pt-BR', { 
                    weekday: 'long',
                    day: '2-digit', 
                    month: '2-digit' 
                  })}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Cotações RFQ</span>
                  <p className="font-medium">{day.quotes_count}</p>
                </div>
                <div>
                  <span className="text-gray-600">Preço Médio RFQ</span>
                  <p className="font-medium">{formatCurrency(day.avg_quote_price, 'USD')}</p>
                </div>
                <div>
                  <span className="text-gray-600">Simulações</span>
                  <p className="font-medium">{day.simulations_count}</p>
                </div>
                <div>
                  <span className="text-gray-600">Custo Médio</span>
                  <p className="font-medium">{formatCurrency(day.avg_total_cost)}</p>
                </div>
              </div>
            </div>
          ))}
          {data.price_analysis.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">
              Nenhum dado de análise disponível
            </p>
          )}
        </div>
      </Card>

      {/* Informações de Atualização */}
      <div className="mt-6 text-center">
        <p className="text-xs text-gray-500">
          Última atualização: {new Date(data.last_updated).toLocaleString('pt-BR')}
        </p>
      </div>
    </div>
  );
}
