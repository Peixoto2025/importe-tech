
'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
} from 'recharts';

interface PriceTrend {
  product_category: string;
  ncm_code: string;
  price_history: Array<{
    date: string;
    price: number;
    volume: number;
    supplier_count: number;
  }>;
  current_price: number;
  price_change_30d: number;
  price_change_90d: number;
  volatility_index: number;
  market_trend: 'alta' | 'baixa' | 'estavel';
}

interface MarketInsight {
  category: string;
  trend_direction: 'up' | 'down' | 'stable';
  impact_factor: number;
  recommendation: string;
  confidence_level: number;
}

/* -------------------------------------------------------------------------- */
/* Mock data (would be fetched from an API in a real app)                      */
/* -------------------------------------------------------------------------- */
const mockPriceTrends: PriceTrend[] = [
  {
    product_category: 'Componentes Eletrônicos',
    ncm_code: '85414090',
    price_history: [
      { date: '2024-01', price: 12.5, volume: 1500, supplier_count: 8 },
      { date: '2024-02', price: 12.8, volume: 1620, supplier_count: 9 },
      { date: '2024-03', price: 13.2, volume: 1750, supplier_count: 10 },
      { date: '2024-04', price: 12.95, volume: 1680, supplier_count: 9 },
      { date: '2024-05', price: 13.45, volume: 1820, supplier_count: 11 },
      { date: '2024-06', price: 13.7, volume: 1900, supplier_count: 12 },
    ],
    current_price: 13.7,
    price_change_30d: 5.8,
    price_change_90d: 9.6,
    volatility_index: 0.15,
    market_trend: 'alta',
  },
  {
    product_category: 'Matéria Prima Industrial',
    ncm_code: '72131000',
    price_history: [
      { date: '2024-01', price: 850, volume: 2500, supplier_count: 15 },
      { date: '2024-02', price: 825, volume: 2650, supplier_count: 16 },
      { date: '2024-03', price: 810, volume: 2800, supplier_count: 18 },
      { date: '2024-04', price: 795, volume: 2950, supplier_count: 17 },
      { date: '2024-05', price: 78, volume: 3100, supplier_count: 19 },
      { date: '2024-06', price: 765, volume: 3250, supplier_count: 20 },
    ],
    current_price: 765,
    price_change_30d: -1.9,
    price_change_90d: -5.6,
    volatility_index: 0.08,
    market_trend: 'baixa',
  },
  {
    product_category: 'Equipamentos de Segurança',
    ncm_code: '90200000',
    price_history: [
      { date: '2024-01', price: 45.3, volume: 800, supplier_count: 6 },
      { date: '2024-02', price: 45.5, volume: 820, supplier_count: 6 },
      { date: '2024-03', price: 45.2, volume: 850, supplier_count: 7 },
      { date: '2024-04', price: 45.4, volume: 830, supplier_count: 7 },
      { date: '2024-05', price: 45.6, volume: 870, supplier_count: 8 },
      { date: '2024-06', price: 45.35, volume: 890, supplier_count: 8 },
    ],
    current_price: 45.35,
    price_change_30d: -0.5,
    price_change_90d: 0.1,
    volatility_index: 0.02,
    market_trend: 'estavel',
  },
];

const marketInsights: MarketInsight[] = [
  {
    category: 'Componentes Eletrônicos',
    trend_direction: 'up',
    impact_factor: 8.5,
    recommendation:
      'Considere compras antecipadas devido ao aumento da demanda global',
    confidence_level: 0.85,
  },
  {
    category: 'Matéria Prima Industrial',
    trend_direction: 'down',
    impact_factor: 6.2,
    recommendation: 'Momento favorável para negociações de longo prazo',
    confidence_level: 0.78,
  },
  {
    category: 'Equipamentos de Segurança',
    trend_direction: 'stable',
    impact_factor: 2.1,
    recommendation: 'Preços estáveis, mantenha estratégia atual',
    confidence_level: 0.92,
  },
];

const volatilityData = [
  { category: 'Eletrônicos', volatilidade: 15, risco: 'Alto' },
  { category: 'Industrial', volatilidade: 8, risco: 'Médio' },
  { category: 'Segurança', volatilidade: 2, risco: 'Baixo' },
  { category: 'Químicos', volatilidade: 12, risco: 'Alto' },
  { category: 'Textil', volatilidade: 6, risco: 'Baixo' },
];

/* -------------------------------------------------------------------------- */
/* Utility – generate a simple HTML “PDF” (actually an .html file)            */
/* -------------------------------------------------------------------------- */
const generatePDFReport = (data: any) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Tendências de Preços</title>
        <style>
            * { margin:0; padding:0; box-sizing:border-box; }
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                   line-height:1.6; color:#1f2937; background:#fff; padding:40px; }
            .header { text-align:center; margin-bottom:40px; border-bottom:3px solid #3b82f6; padding-bottom:20px; }
            .header h1 { font-size:28px; color:#1e40af; margin-bottom:8px; font-weight:700; }
            .header p { color:#6b7280; font-size:14px; }
            .footer { text-align:center; margin-top:40px; padding-top:20px; border-top:2px solid #3b82f6;
                       color:#374151; font-size:12px; font-weight:600; }
            .footer .brand { color:#1e40af; font-weight:700; font-size:14px; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>📈 Tendências de Preços</h1>
            <p>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</p>
        </div>

        <!-- Conteúdo do relatório aqui -->

        <div class="footer">
            <p class="brand">Tendências de Preços gerado automaticamente pela Importe da China | Sistema de importação PRO.</p>
            <p style="margin-top:8px;">© ${new Date().getFullYear()} - Todos os direitos reservados</p>
        </div>
    </body>
    </html>
  `;

  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tendencias-precos-${Date.now()}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/* -------------------------------------------------------------------------- */
/* Main component                                                             */
/* -------------------------------------------------------------------------- */
export default function PriceTrendsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('6m');
  const [priceTrends, setPriceTrends] = useState<PriceTrend[]>(mockPriceTrends);

  /* ------------------------------------------------------------------------ */
  /* Export handling – currently only CSV is functional                        */
  /* ------------------------------------------------------------------------ */
  const handleExportTrends = (format: 'pdf' | 'csv' | 'excel') => {
    try {
      const data = priceTrends.map((item) => ({
        categoria: item.product_category,
        ncm: item.ncm_code,
        preco_atual: item.current_price,
        variacao_30d: item.price_change_30d,
        variacao_90d: item.price_change_90d,
        tendencia: item.market_trend,
      }));

      if (format === 'csv') {
        const csv = [
          'Categoria,NCM,Preço Atual,30d,90d,Tendência',
          ...data.map((row) =>
            `${row.categoria},${row.ncm},${row.preco_atual},${row.variacao_30d},${row.variacao_90d},${row.tendencia}`
          ),
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tendencias-precos-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        return;
      }

      if (format === 'pdf') {
        generatePDFReport(data);
        return;
      }

      // Placeholder for Excel export – could be implemented with SheetJS, etc.
      console.warn('Export format not implemented:', format);
    } catch (error) {
      console.error('Erro ao exportar dados:', error);
      // Aqui poderia aparecer um toast/alert ao usuário
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Helper UI functions                                                       */
  /* ------------------------------------------------------------------------ */
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'alta':
        return { icon: 'ri-arrow-up-line', color: 'text-red-600', bg: 'bg-red-100' };
      case 'baixa':
        return { icon: 'ri-arrow-down-line', color: 'text-green-600', bg: 'bg-green-100' };
      default:
        return { icon: 'ri-arrow-right-line', color: 'text-gray-600', bg: 'bg-gray-100' };
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Alto':
        return 'text-red-600 bg-red-100';
      case 'Médio':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-green-600 bg-green-100';
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Render                                                                    */
  /* ------------------------------------------------------------------------ */
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tendências de Preços</h1>
          <p className="text-gray-600">Análise de mercado e evolução de preços por categoria</p>
        </div>

        <div className="flex gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
          >
            <option value="all">Todas as Categorias</option>
            <option value="componentes">Componentes Eletrônicos</option>
            <option value="industrial">Matéria Prima Industrial</option>
            <option value="seguranca">Equipamentos de Segurança</option>
          </select>

          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
          >
            <option value="1m">Último mês</option>
            <option value="3m">Últimos 3 meses</option>
            <option value="6m">Últimos 6 meses</option>
            <option value="1y">Último ano</option>
          </select>

          <div className="flex gap-2">
            <Button
              onClick={() => handleExportTrends('pdf')}
              className="whitespace-nowrap bg-red-600 hover:bg-red-700"
            >
              <i className="ri-file-pdf-line w-4 h-4 mr-2"></i>
              PDF
            </Button>
            <Button
              onClick={() => handleExportTrends('csv')}
              className="whitespace-nowrap bg-green-600 hover:bg-green-700"
            >
              <i className="ri-file-text-line w-4 h-4 mr-2"></i>
              CSV
            </Button>
            <Button
              onClick={() => handleExportTrends('excel')}
              className="whitespace-nowrap bg-blue-600 hover:bg-blue-700"
            >
              <i className="ri-file-excel-2-line w-4 h-4 mr-2"></i>
              Excel
            </Button>
          </div>
        </div>
      </div>

      {/* Resumo de Tendências */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Categorias Monitoradas</p>
              <p className="text-3xl font-bold text-blue-600">{priceTrends.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-bar-chart-line text-blue-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Em Alta</p>
              <p className="text-3xl font-bold text-red-600">
                {priceTrends.filter((t) => t.market_trend === 'alta').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="ri-arrow-up-line text-red-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Em Baixa</p>
              <p className="text-3xl font-bold text-green-600">
                {priceTrends.filter((t) => t.market_trend === 'baixa').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-arrow-down-line text-green-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Estáveis</p>
              <p className="text-3xl font-bold text-gray-600">
                {priceTrends.filter((t) => t.market_trend === 'estavel').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <i className="ri-arrow-right-line text-gray-600 text-xl"></i>
            </div>
          </div>
        </Card>
      </div>

      {/* Gráficos de Tendências */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {priceTrends.map((trend, index) => {
          const trendStyle = getTrendIcon(trend.market_trend);
          return (
            <Card key={index} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{trend.product_category}</h3>
                  <p className="text-sm text-gray-600">NCM: {trend.ncm_code}</p>
                </div>
                <div className={`px-3 py-1 rounded-full ${trendStyle.bg} ${trendStyle.color} flex items-center gap-1`}>
                  <i className={`${trendStyle.icon} text-sm`}></i>
                  <span className="text-sm font-medium capitalize">{trend.market_trend}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">${trend.current_price.toFixed(2)}</p>
                  <p className="text-xs text-gray-600">Preço Atual</p>
                </div>
                <div className="text-center">
                  <p
                    className={`text-2xl font-bold ${trend.price_change_30d >= 0 ? 'text-red-600' : 'text-green-600'}`}
                  >
                    {trend.price_change_30d >= 0 ? '+' : ''}
                    {trend.price_change_30d.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-600">30 dias</p>
                </div>
                <div className="text-center">
                  <p
                    className={`text-2xl font-bold ${trend.volatility_index > 0.1 ? 'text-red-600' : 'text-green-600'}`}
                  >
                    {(trend.volatility_index * 100).toFixed(0)}%
                  </p>
                  <p className="text-xs text-gray-600">Volatilidade</p>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={trend.price_history}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Preço']}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke={
                      trend.market_trend === 'alta'
                        ? '#EF4444'
                        : trend.market_trend === 'baixa'
                        ? '#10B981'
                        : '#6B7280'
                    }
                    fill={
                      trend.market_trend === 'alta'
                        ? '#FECACA'
                        : trend.market_trend === 'baixa'
                        ? '#D1FAE5'
                        : '#F3F4F6'
                    }
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          );
        })}
      </div>

      {/* Análise de Volatilidade */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Índice de Volatilidade por Categoria</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={volatilityData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis />
            <Tooltip formatter={(value) => [`${value}%`, 'Volatilidade']} />
            <Bar dataKey="volatilidade" fill="#8B5CF6" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Insights de Mercado */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Insights de Mercado</h3>
        <div className="space-y-4">
          {marketInsights.map((insight, index) => {
            const directionStyle =
              insight.trend_direction === 'up'
                ? 'text-red-600'
                : insight.trend_direction === 'down'
                ? 'text-green-600'
                : 'text-gray-600';
            return (
              <div key={index} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-gray-900">{insight.category}</h4>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${directionStyle} bg-opacity-10`}
                      >
                        Impacto: {insight.impact_factor}/10
                      </span>
                    </div>
                    <p className="text-gray-700 mb-2">{insight.recommendation}</p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <span className="text-sm text-gray-600">Confiança:</span>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <i
                              key={star}
                              className={`ri-star-${
                                star <= Math.round(insight.confidence_level * 5) ? 'fill' : 'line'
                              } text-yellow-400 text-sm`}
                            ></i>
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">
                          ({(insight.confidence_level * 100).toFixed(0)}%)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Tabela de Comparação */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Comparativo de Preços</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Categoria
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">NCM</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Preço Atual
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Variação 30d
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Variação 90d
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Volatilidade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tendência
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {priceTrends.map((trend, index) => {
                const trendStyle = getTrendIcon(trend.market_trend);
                return (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{trend.product_category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {trend.ncm_code}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${trend.current_price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`text-sm font-medium ${
                          trend.price_change_30d >= 0 ? 'text-red-600' : 'text-green-600'
                        }`}
                      >
                        {trend.price_change_30d >= 0 ? '+' : ''}
                        {trend.price_change_30d.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`text-sm font-medium ${
                          trend.price_change_90d >= 0 ? 'text-red-600' : 'text-green-600'
                        }`}
                      >
                        {trend.price_change_90d >= 0 ? '+' : ''}
                        {trend.price_change_90d.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          trend.volatility_index > 0.1
                            ? 'bg-red-100 text-red-800'
                            : trend.volatility_index > 0.05
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {(trend.volatility_index * 100).toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${trendStyle.bg} ${trendStyle.color}`}
                      >
                        <i className={trendStyle.icon}></i>
                        <span className="capitalize">{trend.market_trend}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
