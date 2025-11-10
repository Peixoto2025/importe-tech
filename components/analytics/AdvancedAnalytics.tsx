
'use client';

import { useState, useEffect } from 'react';
import { 
  AreaChart, 
  Area,
  LineChart, 
  Line,
  BarChart, 
  Bar,
  PieChart, 
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter
} from 'recharts';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface AnalyticsData {
  revenue: any[];
  users: any[];
  operations: any[];
  efficiency: any[];
  predictions: any[];
  alerts: any[];
}

interface AdvancedAnalyticsProps {
  userId?: string;
  timeRange?: string;
  autoRefresh?: boolean;
}

export default function AdvancedAnalytics({ 
  userId, 
  timeRange = '30d', 
  autoRefresh = true 
}: AdvancedAnalyticsProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState<string>('revenue');
  const [realTimeEnabled, setRealTimeEnabled] = useState(autoRefresh);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [predictions, setPredictions] = useState<any[]>([]);

  useEffect(() => {
    loadAnalyticsData();
    
    if (realTimeEnabled) {
      const interval = setInterval(loadAnalyticsData, 30000); // 30 segundos
      return () => clearInterval(interval);
    }
  }, [timeRange, realTimeEnabled]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      const response = await fetch('/api/analytics/advanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          time_range: timeRange,
          metrics: ['revenue', 'users', 'operations', 'efficiency', 'predictions']
        })
      });

      if (!response.ok) throw new Error('Erro ao carregar dados');

      const analyticsData = await response.json();
      setData(analyticsData);
      
      // Processar alertas inteligentes
      await processIntelligentAlerts(analyticsData);
      
      // Gerar previsões com IA
      await generatePredictions(analyticsData);
      
    } catch (error) {
      console.error('Erro ao carregar analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const processIntelligentAlerts = async (analyticsData: AnalyticsData) => {
    const newAlerts = [];

    // Detectar anomalias na receita
    if (analyticsData.revenue.length > 2) {
      const lastRevenue = analyticsData.revenue[analyticsData.revenue.length - 1].value;
      const avgRevenue = analyticsData.revenue.slice(-7).reduce((acc, curr) => acc + curr.value, 0) / 7;
      
      if (lastRevenue < avgRevenue * 0.8) {
        newAlerts.push({
          type: 'warning',
          title: 'Queda na Receita Detectada',
          message: `Receita está 20% abaixo da média dos últimos 7 dias`,
          severity: 'high',
          timestamp: new Date().toISOString()
        });
      }
    }

    // Detectar picos de operações
    if (analyticsData.operations.length > 0) {
      const lastOperations = analyticsData.operations[analyticsData.operations.length - 1].value;
      const avgOperations = analyticsData.operations.slice(-7).reduce((acc, curr) => acc + curr.value, 0) / 7;
      
      if (lastOperations > avgOperations * 1.5) {
        newAlerts.push({
          type: 'info',
          title: 'Pico de Operações',
          message: `Volume de operações 50% acima da média`,
          severity: 'medium',
          timestamp: new Date().toISOString()
        });
      }
    }

    // Detectar problemas de eficiência
    if (analyticsData.efficiency.length > 0) {
      const currentEfficiency = analyticsData.efficiency[analyticsData.efficiency.length - 1].value;
      
      if (currentEfficiency < 85) {
        newAlerts.push({
          type: 'error',
          title: 'Eficiência Baixa',
          message: `Eficiência operacional em ${currentEfficiency}% - abaixo do limite`,
          severity: 'high',
          timestamp: new Date().toISOString()
        });
      }
    }

    setAlerts(newAlerts);
  };

  const generatePredictions = async (analyticsData: AnalyticsData) => {
    try {
      // Simular previsões baseadas em IA (em produção, usar serviço de ML)
      const revenueTrend = calculateTrend(analyticsData.revenue.slice(-14));
      const operationsTrend = calculateTrend(analyticsData.operations.slice(-14));
      
      const newPredictions = [
        {
          metric: 'revenue',
          prediction: revenueTrend.nextValue,
          confidence: revenueTrend.confidence,
          trend: revenueTrend.direction,
          timeframe: '7 dias'
        },
        {
          metric: 'operations',
          prediction: operationsTrend.nextValue,
          confidence: operationsTrend.confidence,
          trend: operationsTrend.direction,
          timeframe: '7 dias'
        }
      ];

      setPredictions(newPredictions);
    } catch (error) {
      console.error('Erro ao gerar previsões:', error);
    }
  };

  const calculateTrend = (dataPoints: any[]) => {
    if (dataPoints.length < 2) {
      return { nextValue: 0, confidence: 0, direction: 'stable' };
    }

    // Calcular tendência linear simples
    const values = dataPoints.map(d => d.value);
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((acc, val) => acc + val, 0);
    const sumXY = values.reduce((acc, val, index) => acc + (val * index), 0);
    const sumX2 = values.reduce((acc, _, index) => acc + (index * index), 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    const nextValue = Math.max(0, slope * n + intercept);
    const confidence = Math.min(95, Math.abs(slope) * 50 + 50);
    const direction = slope > 0.1 ? 'up' : slope < -0.1 ? 'down' : 'stable';

    return { nextValue, confidence, direction };
  };

  const exportReport = async () => {
    try {
      const response = await fetch('/api/analytics/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data,
          alerts,
          predictions,
          time_range: timeRange,
          format: 'pdf'
        })
      });

      if (!response.ok) throw new Error('Erro ao exportar relatório');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Erro ao exportar relatório:', error);
      alert('Erro ao exportar relatório. Tente novamente.');
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 text-center">
        <i className="ri-error-warning-line text-4xl text-gray-400 mb-4"></i>
        <p className="text-gray-600">Erro ao carregar dados de analytics</p>
        <Button onClick={loadAnalyticsData} className="mt-4">
          Tentar Novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header com controles */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics Avançado</h2>
          <p className="text-gray-600">Análise inteligente com IA e previsões</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-600">Tempo Real:</label>
            <button
              onClick={() => setRealTimeEnabled(!realTimeEnabled)}
              className={`w-12 h-6 rounded-full transition-colors ${
                realTimeEnabled ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                realTimeEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}></div>
            </button>
          </div>
          
          <Button onClick={exportReport} className="whitespace-nowrap">
            <i className="ri-download-line mr-2"></i>
            Exportar Relatório
          </Button>
        </div>
      </div>

      {/* Alertas Inteligentes */}
      {alerts.length > 0 && (
        <Card className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="ri-alert-line text-orange-500 mr-2"></i>
            Alertas Inteligentes
          </h3>
          <div className="space-y-3">
            {alerts.map((alert, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border-l-4 ${
                  alert.severity === 'high' ? 'bg-red-50 border-red-400' :
                  alert.severity === 'medium' ? 'bg-yellow-50 border-yellow-400' :
                  'bg-blue-50 border-blue-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">{alert.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(alert.timestamp).toLocaleTimeString('pt-BR')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Previsões com IA */}
      {predictions.length > 0 && (
        <Card className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="ri-brain-line text-purple-500 mr-2"></i>
            Previsões Inteligentes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {predictions.map((prediction, index) => (
              <div key={index} className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900 capitalize">
                    {prediction.metric === 'revenue' ? 'Receita' : 'Operações'}
                  </h4>
                  <div className={`flex items-center text-sm ${
                    prediction.trend === 'up' ? 'text-green-600' :
                    prediction.trend === 'down' ? 'text-red-600' :
                    'text-gray-600'
                  }`}>
                    <i className={`ri-arrow-${
                      prediction.trend === 'up' ? 'up' :
                      prediction.trend === 'down' ? 'down' : 'right'
                    }-line mr-1`}></i>
                    {prediction.trend === 'up' ? 'Crescimento' :
                     prediction.trend === 'down' ? 'Declínio' : 'Estável'}
                  </div>
                </div>
                
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {prediction.metric === 'revenue' 
                    ? `R$ ${(prediction.prediction / 1000).toFixed(1)}K`
                    : prediction.prediction.toFixed(0)
                  }
                </div>
                
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Próximos {prediction.timeframe}</span>
                  <span>{prediction.confidence.toFixed(0)}% confiança</span>
                </div>
                
                <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
                  <div 
                    className="bg-purple-500 h-1 rounded-full transition-all duration-500"
                    style={{ width: `${prediction.confidence}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Métricas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Receita Total</p>
              <p className="text-2xl font-bold text-green-600">
                R$ {((data.revenue[data.revenue.length - 1]?.value || 0) / 1000).toFixed(1)}K
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-money-dollar-circle-line text-green-600 text-xl"></i>
            </div>
          </div>
          <div className="mt-4 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenue.slice(-7)}>
                <Area type="monotone" dataKey="value" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Usuários Ativos</p>
              <p className="text-2xl font-bold text-blue-600">
                {data.users[data.users.length - 1]?.value || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-user-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <div className="mt-4 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.users.slice(-7)}>
                <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Operações</p>
              <p className="text-2xl font-bold text-purple-600">
                {data.operations[data.operations.length - 1]?.value || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="ri-bar-chart-line text-purple-600 text-xl"></i>
            </div>
          </div>
          <div className="mt-4 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.operations.slice(-7)}>
                <Bar dataKey="value" fill="#8B5CF6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Eficiência</p>
              <p className="text-2xl font-bold text-orange-600">
                {((data.efficiency[data.efficiency.length - 1]?.value || 0) * 100).toFixed(1)}%
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-speed-up-line text-orange-600 text-xl"></i>
            </div>
          </div>
          <div className="mt-4 h-16">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-orange-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${(data.efficiency[data.efficiency.length - 1]?.value || 0) * 100}%` }}
              ></div>
            </div>
          </div>
        </Card>
      </div>

      {/* Gráfico Principal */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Análise Temporal</h3>
          <div className="flex space-x-2">
            {['revenue', 'users', 'operations', 'efficiency'].map((metric) => (
              <button
                key={metric}
                onClick={() => setSelectedMetric(metric)}
                className={`px-3 py-1 text-sm rounded-lg transition-colors whitespace-nowrap ${
                  selectedMetric === metric
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {metric === 'revenue' && 'Receita'}
                {metric === 'users' && 'Usuários'}
                {metric === 'operations' && 'Operações'}
                {metric === 'efficiency' && 'Eficiência'}
              </button>
            ))}
          </div>
        </div>
        
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data[selectedMetric as keyof AnalyticsData] as any[]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Análise de Correlação */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Análise de Correlação</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Receita vs Operações</h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="operations" name="Operações" />
                  <YAxis dataKey="revenue" name="Receita" />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  <Scatter
                    data={data.revenue.map((r, i) => ({
                      revenue: r.value,
                      operations: data.operations[i]?.value || 0
                    }))}
                    fill="#3B82F6"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Eficiência vs Usuários</h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="users" name="Usuários" />
                  <YAxis dataKey="efficiency" name="Eficiência" />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  <Scatter
                    data={data.efficiency.map((e, i) => ({
                      efficiency: e.value * 100,
                      users: data.users[i]?.value || 0
                    }))}
                    fill="#10B981"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
