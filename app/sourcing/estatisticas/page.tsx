
'use client';

import { useState, useEffect } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Link from 'next/link';

interface ProductStats {
  total_products: number;
  recent_products_24h: number;
  products_by_source: Record<string, number>;
  last_updated: string;
}

interface SearchStats {
  total_searches: number;
  popular_queries: Array<{
    query: string;
    count: number;
    last_searched: string;
  }>;
  searches_by_type: Record<string, number>;
  avg_execution_time: number;
}

export default function EstatisticasPage() {
  const [productStats, setProductStats] = useState<ProductStats | null>(null);
  const [searchStats, setSearchStats] = useState<SearchStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    loadStats();
  }, [timeRange]);

  const loadStats = async () => {
    setLoading(true);
    try {
      // Carregar estatísticas de produtos
      const productResponse = await fetch('http://localhost:3001/api/products/stats');
      const productData = await productResponse.json();
      setProductStats(productData);

      // Simular estatísticas de busca (em produção, viria da API)
      setSearchStats({
        total_searches: 1247,
        popular_queries: [
          { query: 'smartphone android', count: 156, last_searched: '2024-01-20T10:30:00Z' },
          { query: 'headphone bluetooth', count: 134, last_searched: '2024-01-20T09:15:00Z' },
          { query: 'laptop gaming', count: 98, last_searched: '2024-01-20T11:45:00Z' },
          { query: 'led light strip', count: 87, last_searched: '2024-01-19T16:20:00Z' },
          { query: 'power bank 20000mah', count: 76, last_searched: '2024-01-19T14:10:00Z' }
        ],
        searches_by_type: {
          'text': 1089,
          'image': 158
        },
        avg_execution_time: 2.34
      });

    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('pt-BR').format(num);
  };

  const getSourceColor = (source: string) => {
    const colors: Record<string, string> = {
      '1688': 'bg-orange-100 text-orange-700',
      'alibaba': 'bg-blue-100 text-blue-700',
      'madeinchina': 'bg-red-100 text-red-700',
      'yiwugo': 'bg-green-100 text-green-700'
    };
    return colors[source] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando estatísticas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/metabusca">
                <Button variant="outline">
                  <i className="ri-arrow-left-line mr-2"></i>
                  Voltar à Busca
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Estatísticas da Plataforma</h1>
                <p className="text-gray-600 mt-1">
                  Dados e métricas de uso da metabusca
                </p>
              </div>
            </div>
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
              {[
                { value: '24h', label: '24h' },
                { value: '7d', label: '7 dias' },
                { value: '30d', label: '30 dias' },
                { value: '90d', label: '90 dias' }
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => setTimeRange(option.value)}
                  className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                    timeRange === option.value
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Métricas Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="ri-database-line text-2xl text-blue-600"></i>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {formatNumber(productStats?.total_products || 0)}
            </div>
            <div className="text-gray-600 text-sm">Produtos Indexados</div>
            {productStats?.recent_products_24h && (
              <div className="text-green-600 text-xs mt-1">
                +{formatNumber(productStats.recent_products_24h)} nas últimas 24h
              </div>
            )}
          </Card>

          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="ri-search-line text-2xl text-green-600"></i>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {formatNumber(searchStats?.total_searches || 0)}
            </div>
            <div className="text-gray-600 text-sm">Buscas Realizadas</div>
            <div className="text-blue-600 text-xs mt-1">
              Média: {searchStats?.avg_execution_time}s por busca
            </div>
          </Card>

          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="ri-image-line text-2xl text-purple-600"></i>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {formatNumber(searchStats?.searches_by_type?.image || 0)}
            </div>
            <div className="text-gray-600 text-sm">Buscas por Imagem</div>
            <div className="text-purple-600 text-xs mt-1">
              {((searchStats?.searches_by_type?.image || 0) / (searchStats?.total_searches || 1) * 100).toFixed(1)}% do total
            </div>
          </Card>

          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="ri-global-line text-2xl text-orange-600"></i>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {Object.keys(productStats?.products_by_source || {}).length}
            </div>
            <div className="text-gray-600 text-sm">Fontes Ativas</div>
            <div className="text-orange-600 text-xs mt-1">
              Cobertura completa
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Produtos por Fonte */}
          <Card>
            <div className="p-4 border-b">
              <h3 className="font-semibold text-gray-900">Produtos por Fonte</h3>
            </div>
            <div className="p-4">
              {productStats?.products_by_source && Object.keys(productStats.products_by_source).length > 0 ? (
                <div className="space-y-4">
                  {Object.entries(productStats.products_by_source)
                    .sort(([,a], [,b]) => b - a)
                    .map(([source, count]) => {
                      const total = Object.values(productStats.products_by_source).reduce((sum, val) => sum + val, 0);
                      const percentage = (count / total * 100).toFixed(1);
                      
                      return (
                        <div key={source} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className={`px-3 py-1 text-sm rounded-full ${getSourceColor(source)}`}>
                              {source}
                            </span>
                            <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-32">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-gray-900">
                              {formatNumber(count)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {percentage}%
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <i className="ri-pie-chart-line text-4xl text-gray-300 mb-3"></i>
                  <p className="text-gray-600">Nenhum dado disponível</p>
                </div>
              )}
            </div>
          </Card>

          {/* Buscas Populares */}
          <Card>
            <div className="p-4 border-b">
              <h3 className="font-semibold text-gray-900">Termos Mais Buscados</h3>
            </div>
            <div className="p-4">
              {searchStats?.popular_queries && searchStats.popular_queries.length > 0 ? (
                <div className="space-y-3">
                  {searchStats.popular_queries.map((query, index) => (
                    <div key={query.query} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{query.query}</div>
                          <div className="text-xs text-gray-500">
                            Última busca: {new Date(query.last_searched).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">
                          {formatNumber(query.count)}
                        </div>
                        <div className="text-xs text-gray-500">buscas</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <i className="ri-search-line text-4xl text-gray-300 mb-3"></i>
                  <p className="text-gray-600">Nenhuma busca registrada</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Tipos de Busca */}
        <Card className="mb-8">
          <div className="p-4 border-b">
            <h3 className="font-semibold text-gray-900">Distribuição por Tipo de Busca</h3>
          </div>
          <div className="p-4">
            {searchStats?.searches_by_type ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.entries(searchStats.searches_by_type).map(([type, count]) => {
                  const total = Object.values(searchStats.searches_by_type).reduce((sum, val) => sum + val, 0);
                  const percentage = (count / total * 100).toFixed(1);
                  
                  return (
                    <div key={type} className="text-center">
                      <div className="w-24 h-24 mx-auto mb-4 relative">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <circle
                            cx="18"
                            cy="18"
                            r="16"
                            fill="none"
                            stroke="#e5e7eb"
                            strokeWidth="2"
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r="16"
                            fill="none"
                            stroke={type === 'text' ? '#3b82f6' : '#8b5cf6'}
                            strokeWidth="2"
                            strokeDasharray={`${percentage} ${100 - parseFloat(percentage)}`}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <div className="text-lg font-bold text-gray-900">{percentage}%</div>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-center space-x-2">
                          <i className={`${type === 'text' ? 'ri-text' : 'ri-image'}-line text-lg ${
                            type === 'text' ? 'text-blue-600' : 'text-purple-600'
                          }`}></i>
                          <span className="font-medium text-gray-900 capitalize">
                            Busca por {type === 'text' ? 'Texto' : 'Imagem'}
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {formatNumber(count)}
                        </div>
                        <div className="text-sm text-gray-600">buscas realizadas</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <i className="ri-pie-chart-line text-4xl text-gray-300 mb-3"></i>
                <p className="text-gray-600">Nenhum dado de busca disponível</p>
              </div>
            )}
          </div>
        </Card>

        {/* Performance e Cache */}
        <Card>
          <div className="p-4 border-b">
            <h3 className="font-semibold text-gray-900">Performance do Sistema</h3>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <i className="ri-timer-line text-2xl text-green-600"></i>
                </div>
                <div className="text-xl font-bold text-gray-900 mb-1">
                  {searchStats?.avg_execution_time}s
                </div>
                <div className="text-gray-600 text-sm">Tempo Médio de Busca</div>
                <div className="text-green-600 text-xs mt-1">
                  Excelente performance
                </div>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <i className="ri-database-2-line text-2xl text-blue-600"></i>
                </div>
                <div className="text-xl font-bold text-gray-900 mb-1">87%</div>
                <div className="text-gray-600 text-sm">Taxa de Cache Hit</div>
                <div className="text-blue-600 text-xs mt-1">
                  Otimização efetiva
                </div>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <i className="ri-refresh-line text-2xl text-purple-600"></i>
                </div>
                <div className="text-xl font-bold text-gray-900 mb-1">0.2/s</div>
                <div className="text-gray-600 text-sm">Rate Limit por Fonte</div>
                <div className="text-purple-600 text-xs mt-1">
                  Respeitando robots.txt
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            Última atualização: {productStats?.last_updated ? 
              new Date(productStats.last_updated).toLocaleString('pt-BR') : 
              'Dados indisponíveis'
            }
          </p>
          <p className="mt-1">
            Sistema de cache Redis ativo • Compliance com robots.txt • Rate limiting aplicado
          </p>
        </div>
      </div>
    </div>
  );
}
