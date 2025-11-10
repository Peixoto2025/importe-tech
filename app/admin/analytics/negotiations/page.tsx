
'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';

interface NegotiationStats {
  totals: {
    open: number;
    in_progress: number;
    closed: number;
    total: number;
  };
  sla: {
    due_in_24h: number;
    overdue: number;
  };
  by_admin: Array<{
    admin_id: string;
    admin_name: string;
    count: number;
  }>;
  daily_data: Array<{
    date: string;
    total: number;
    open: number;
    closed: number;
  }>;
  period: string;
  last_updated: string;
}

export default function NegotiationsAnalytics() {
  const [data, setData] = useState<NegotiationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30d');
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/analytics/negotiations?period=${period}`);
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

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map(i => (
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
        <h1 className="text-2xl font-bold text-gray-900">Analytics - Negociações</h1>
        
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

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Negociações</p>
              <p className="text-3xl font-bold text-gray-900">{data.totals.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-file-list-3-line text-blue-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Em Aberto</p>
              <p className="text-3xl font-bold text-orange-600">{data.totals.open}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-orange-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Em Andamento</p>
              <p className="text-3xl font-bold text-blue-600">{data.totals.in_progress}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-loader-4-line text-blue-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Finalizadas</p>
              <p className="text-3xl font-bold text-green-600">{data.totals.closed}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
          </div>
        </Card>
      </div>

      {/* SLA e Alertas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas de SLA</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center gap-3">
                <i className="ri-alarm-warning-line text-yellow-600"></i>
                <span className="text-sm font-medium text-yellow-800">Vence em 24h</span>
              </div>
              <span className="text-lg font-bold text-yellow-600">{data.sla.due_in_24h}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex items-center gap-3">
                <i className="ri-error-warning-line text-red-600"></i>
                <span className="text-sm font-medium text-red-800">Em Atraso</span>
              </div>
              <span className="text-lg font-bold text-red-600">{data.sla.overdue}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Por Administrador</h3>
          <div className="space-y-3">
            {data.by_admin.slice(0, 5).map((admin, index) => (
              <div key={admin.admin_id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-xs font-medium text-gray-600">
                      {admin.admin_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {admin.admin_name}
                  </span>
                </div>
                <span className="text-sm font-bold text-gray-600">{admin.count}</span>
              </div>
            ))}
            {data.by_admin.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                Nenhum dado disponível
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Gráfico de Tendência */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Tendência dos Últimos 7 Dias</h3>
        <div className="space-y-4">
          {data.daily_data.map((day, index) => (
            <div key={day.date} className="flex items-center gap-4">
              <div className="w-20 text-sm text-gray-600">
                {new Date(day.date).toLocaleDateString('pt-BR', { 
                  day: '2-digit', 
                  month: '2-digit' 
                })}
              </div>
              <div className="flex-1 flex items-center gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: data.daily_data.length > 0 ? 
                        `${(day.total / Math.max(...data.daily_data.map(d => d.total))) * 100}%` : 
                        '0%' 
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900 w-8">
                  {day.total}
                </span>
              </div>
            </div>
          ))}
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
