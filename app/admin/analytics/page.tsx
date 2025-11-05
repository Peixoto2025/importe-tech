
'use client';

import { useState } from 'react';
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
  ResponsiveContainer 
} from 'recharts';

export default function AdminAnalyticsPage() {
  const [selectedClient, setSelectedClient] = useState<string>('1');
  const [timeRange, setTimeRange] = useState<string>('30d');

  const clients = [
    { id: '1', name: 'TechCorp Brasil', status: 'active' },
    { id: '2', name: 'Global Imports', status: 'active' },
    { id: '3', name: 'Supply Chain SA', status: 'pending' },
    { id: '4', name: 'Import Solutions', status: 'active' },
    { id: '5', name: 'Trade Masters', status: 'inactive' }
  ];

  const revenueData = [
    { month: 'Jan', revenue: 45000, costs: 32000, profit: 13000 },
    { month: 'Fev', revenue: 52000, costs: 38000, profit: 14000 },
    { month: 'Mar', revenue: 48000, costs: 35000, profit: 13000 },
    { month: 'Abr', revenue: 61000, costs: 42000, profit: 19000 },
    { month: 'Mai', revenue: 55000, costs: 39000, profit: 16000 },
    { month: 'Jun', revenue: 67000, costs: 45000, profit: 22000 }
  ];

  const requestsData = [
    { day: '1', requests: 12, completed: 10 },
    { day: '2', requests: 15, completed: 13 },
    { day: '3', requests: 8, completed: 8 },
    { day: '4', requests: 22, completed: 18 },
    { day: '5', requests: 18, completed: 16 },
    { day: '6', requests: 25, completed: 21 },
    { day: '7', requests: 14, completed: 12 }
  ];

  const clientDistribution = [
    { name: 'TechCorp Brasil', value: 35, color: '#3B82F6' },
    { name: 'Global Imports', value: 28, color: '#10B981' },
    { name: 'Supply Chain SA', value: 20, color: '#F59E0B' },
    { name: 'Import Solutions', value: 12, color: '#EF4444' },
    { name: 'Trade Masters', value: 5, color: '#8B5CF6' }
  ];

  const performanceMetrics = [
    {
      title: 'Taxa de Conversão',
      value: '87.3%',
      change: '+5.2%',
      trend: 'up',
      color: 'green'
    },
    {
      title: 'Tempo Médio de Resposta',
      value: '2.4h',
      change: '-12%',
      trend: 'down',
      color: 'blue'
    },
    {
      title: 'Satisfação do Cliente',
      value: '94.6%',
      change: '+2.1%',
      trend: 'up',
      color: 'purple'
    },
    {
      title: 'Eficiência Operacional',
      value: '91.2%',
      change: '+7.8%',
      trend: 'up',
      color: 'orange'
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics Avançado</h1>
          <p className="text-gray-600 mt-1">Análise completa de desempenho e métricas dos clientes</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <i className="ri-building-line text-gray-500"></i>
            <select 
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Todos os Clientes</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          </div>
          <select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="7d">Últimos 7 dias</option>
            <option value="30d">Últimos 30 dias</option>
            <option value="90d">Últimos 90 dias</option>
            <option value="1y">Último ano</option>
          </select>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 whitespace-nowrap">
            <i className="ri-download-line"></i>
            Exportar Relatório
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Receita Total</p>
              <p className="text-2xl font-bold text-gray-900">R$ 2.4M</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-money-dollar-circle-line text-green-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2">+18.7% vs período anterior</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Clientes Ativos</p>
              <p className="text-2xl font-bold text-blue-600">247</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-user-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-blue-600 mt-2">+12 novos este mês</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Operações</p>
              <p className="text-2xl font-bold text-purple-600">1,847</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="ri-bar-chart-line text-purple-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-purple-600 mt-2">+23.5% crescimento</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Eficiência</p>
              <p className="text-2xl font-bold text-orange-600">94.2%</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-speed-up-line text-orange-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-orange-600 mt-2">+3.1% melhoria</p>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Métricas de Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {performanceMetrics.map((metric, index) => (
            <div key={index} className="text-center">
              <div className={`w-16 h-16 bg-${metric.color}-100 rounded-full flex items-center justify-center mx-auto mb-3`}>
                <i className={`ri-${metric.trend === 'up' ? 'arrow-up' : 'arrow-down'}-line text-${metric.color}-600 text-xl`}></i>
              </div>
              <h4 className="font-medium text-gray-900 mb-1">{metric.title}</h4>
              <p className={`text-2xl font-bold text-${metric.color}-600 mb-1`}>{metric.value}</p>
              <p className={`text-sm ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {metric.change}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Receita vs Custos</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Receita</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Custos</span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stackId="1" stroke="#3B82F6" fill="#3B82F6" />
                <Area type="monotone" dataKey="costs" stackId="1" stroke="#EF4444" fill="#EF4444" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Requests Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Solicitações Diárias</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Recebidas</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Concluídas</span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={requestsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="requests" fill="#3B82F6" />
                <Bar dataKey="completed" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Client Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribuição por Cliente</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={clientDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {clientDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {clientDistribution.map((client, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: client.color }}
                  ></div>
                  <span className="text-sm text-gray-600">{client.name}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{client.value}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Análise Detalhada por Cliente</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Cliente</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Revenue</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Operações</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Satisfação</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Crescimento</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-900">TechCorp Brasil</div>
                    <div className="text-sm text-gray-500">Enterprise</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-green-600">R$ 840K</td>
                  <td className="py-3 px-4 text-gray-900">647</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-green-600">96.2%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-green-600">+24%</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-900">Global Imports</div>
                    <div className="text-sm text-gray-500">Professional</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-green-600">R$ 672K</td>
                  <td className="py-3 px-4 text-gray-900">518</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-green-600">94.8%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-green-600">+18%</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-900">Supply Chain SA</div>
                    <div className="text-sm text-gray-500">Professional</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-green-600">R$ 480K</td>
                  <td className="py-3 px-4 text-gray-900">369</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-yellow-600">91.5%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-green-600">+12%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Advanced Analytics */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Analytics Avançado</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-3">
              <i className="ri-line-chart-line text-white text-xl"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Previsão de Demanda</h4>
            <p className="text-sm text-gray-600 mb-3">IA prevê aumento de 15% nas próximas 4 semanas</p>
            <button className="text-blue-600 text-sm font-medium hover:text-blue-700">Ver Detalhes</button>
          </div>

          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mx-auto mb-3">
              <i className="ri-shield-check-line text-white text-xl"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Risk Assessment</h4>
            <p className="text-sm text-gray-600 mb-3">3 clientes identificados com risco médio</p>
            <button className="text-green-600 text-sm font-medium hover:text-green-700">Ver Relatório</button>
          </div>

          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mx-auto mb-3">
              <i className="ri-robot-line text-white text-xl"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Automação</h4>
            <p className="text-sm text-gray-600 mb-3">78% dos processos estão automatizados</p>
            <button className="text-purple-600 text-sm font-medium hover:text-purple-700">Configurar</button>
          </div>

          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center mx-auto mb-3">
              <i className="ri-feedback-line text-white text-xl"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Insights</h4>
            <p className="text-sm text-gray-600 mb-3">12 recomendações de otimização disponíveis</p>
            <button className="text-orange-600 text-sm font-medium hover:text-orange-700">Ver Insights</button>
          </div>
        </div>
      </div>
    </div>
  );
}
