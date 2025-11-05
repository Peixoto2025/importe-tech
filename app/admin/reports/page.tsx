
'use client';

import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

interface ReportData {
  name: string;
  value: number;
  percentage?: number;
  trend?: 'up' | 'down' | 'stable';
  color?: string;
}

const mockReportsData = {
  requestsByStatus: [
    { name: 'Recebidas', value: 23, color: '#3B82F6' },
    { name: 'Pesquisando', value: 18, color: '#F59E0B' },
    { name: 'Cotadas', value: 12, color: '#10B981' },
    { name: 'Aprovadas', value: 8, color: '#8B5CF6' },
    { name: 'Entregues', value: 15, color: '#06B6D4' },
    { name: 'Canceladas', value: 3, color: '#EF4444' }
  ],
  slaCompliance: [
    { name: 'Jan', dentro_prazo: 85, fora_prazo: 15 },
    { name: 'Fev', dentro_prazo: 92, fora_prazo: 8 },
    { name: 'Mar', dentro_prazo: 88, fora_prazo: 12 },
    { name: 'Abr', dentro_prazo: 95, fora_prazo: 5 },
    { name: 'Mai', dentro_prazo: 90, fora_prazo: 10 },
    { name: 'Jun', dentro_prazo: 93, fora_prazo: 7 }
  ],
  kycByStatus: [
    { name: 'Pendente', value: 8, color: '#F59E0B' },
    { name: 'Em Andamento', value: 12, color: '#3B82F6' },
    { name: 'Em Revisão', value: 5, color: '#8B5CF6' },
    { name: 'Aprovado', value: 25, color: '#10B981' },
    { name: 'Rejeitado', value: 3, color: '#EF4444' }
  ],
  crmByStage: [
    { name: 'Lead', value: 15, total: 180000 },
    { name: 'Qualificado', value: 12, total: 420000 },
    { name: 'Proposta', value: 8, total: 650000 },
    { name: 'Negociação', value: 5, total: 890000 },
    { name: 'Fechado - Ganho', value: 18, total: 2340000 },
    { name: 'Fechado - Perdido', value: 7, total: 320000 }
  ],
  productivityByUser: [
    { name: 'Ana Costa', requests: 25, completed: 22, success_rate: 88 },
    { name: 'Pedro Silva', requests: 18, completed: 16, success_rate: 89 },
    { name: 'Mariana Lima', requests: 22, completed: 19, success_rate: 86 },
    { name: 'Carlos Santos', requests: 15, completed: 13, success_rate: 87 }
  ]
};

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState<'requests' | 'sla' | 'kyc' | 'crm' | 'productivity'>('requests');
  const [dateRange, setDateRange] = useState('30d');
  const [exportFormat, setExportFormat] = useState<'pdf' | 'csv'>('pdf');

  const handleExportReport = () => {
    const reportData = {
      title: `Relatório - ${reportOptions.find(r => r.key === selectedReport)?.label}`,
      period: dateRange,
      generated_at: new Date().toISOString(),
      selected_report: selectedReport,
      data: getReportData(),
      charts: getChartData(),
      summary: generateSummary()
    };

    let content = '';
    let filename = '';
    let mimeType = '';

    if (exportFormat === 'csv') {
      content = generateCSV(reportData);
      filename = `relatorio-${selectedReport}-${Date.now()}.csv`;
      mimeType = 'text/csv';
    } else {
      content = generatePDFContent(reportData);
      filename = `relatorio-${selectedReport}-${Date.now()}.pdf`;
      mimeType = 'application/pdf';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    alert(`Relatório ${reportOptions.find(r => r.key === selectedReport)?.label} exportado em ${exportFormat.toUpperCase()}!`);
  };

  const getReportData = () => {
    switch (selectedReport) {
      case 'requests': return mockReportsData.requestsByStatus;
      case 'sla': return mockReportsData.slaCompliance;
      case 'kyc': return mockReportsData.kycByStatus;
      case 'crm': return mockReportsData.crmByStage;
      case 'productivity': return mockReportsData.productivityByUser;
      default: return [];
    }
  };

  const getChartData = () => {
    return {
      requestsByStatus: mockReportsData.requestsByStatus,
      slaCompliance: mockReportsData.slaCompliance,
      kycByStatus: mockReportsData.kycByStatus,
      crmByStage: mockReportsData.crmByStage,
      productivityByUser: mockReportsData.productivityByUser
    };
  };

  const generateSummary = () => {
    return {
      total_requests: mockReportsData.requestsByStatus.reduce((sum, item) => sum + item.value, 0),
      average_sla: mockReportsData.slaCompliance.reduce((sum, item) => sum + item.dentro_prazo, 0) / mockReportsData.slaCompliance.length,
      total_kyc: mockReportsData.kycByStatus.reduce((sum, item) => sum + item.value, 0),
      total_crm_deals: mockReportsData.crmByStage.reduce((sum, item) => sum + item.value, 0),
      total_crm_value: mockReportsData.crmByStage.reduce((sum, item) => sum + item.total, 0),
      average_productivity: mockReportsData.productivityByUser.reduce((sum, item) => sum + item.success_rate, 0) / mockReportsData.productivityByUser.length
    };
  };

  const generateCSV = (data: any) => {
    let csv = `Relatório,${data.title}\n`;
    csv += `Período,${data.period}\n`;
    csv += `Gerado em,${new Date(data.generated_at).toLocaleString('pt-BR')}\n\n`;

    if (data.selected_report === 'requests') {
      csv += 'Status,Quantidade\n';
      data.data.forEach((item: any) => {
        csv += `${item.name},${item.value}\n`;
      });
    } else if (data.selected_report === 'sla') {
      csv += 'Mês,Dentro do Prazo (%),Fora do Prazo (%)\n';
      data.data.forEach((item: any) => {
        csv += `${item.name},${item.dentro_prazo},${item.fora_prazo}\n`;
      });
    } else if (data.selected_report === 'productivity') {
      csv += 'Colaborador,Solicitações,Concluídas,Taxa de Sucesso (%)\n';
      data.data.forEach((item: any) => {
        csv += `${item.name},${item.requests},${item.completed},${item.success_rate}\n`;
      });
    }

    return csv;
  };

  const generatePDFContent = (data: any) => {
    return JSON.stringify(data, null, 2);
  };

  const reportOptions = [
    { key: 'requests', label: 'Solicitações por Status', icon: 'ri-file-list-3-line' },
    { key: 'sla', label: 'Cumprimento de SLA', icon: 'ri-time-line' },
    { key: 'kyc', label: 'KYC por Status', icon: 'ri-user-settings-line' },
    { key: 'crm', label: 'CRM por Estágio', icon: 'ri-customer-service-2-line' },
    { key: 'productivity', label: 'Produtividade por Colaborador', icon: 'ri-team-line' }
  ];

  const renderChart = () => {
    switch (selectedReport) {
      case 'requests':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribuição de Solicitações</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={mockReportsData.requestsByStatus}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {mockReportsData.requestsByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Solicitações por Status</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={mockReportsData.requestsByStatus}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo de Solicitações</h3>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                {mockReportsData.requestsByStatus.map((item, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl font-bold" style={{ color: item.color }}>
                      {item.value}
                    </div>
                    <div className="text-sm text-gray-600">{item.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'sla':
        return (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Cumprimento de SLA ao Longo do Tempo</h3>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={mockReportsData.slaCompliance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="dentro_prazo" stroke="#10B981" strokeWidth={3} name="Dentro do Prazo (%)" />
                  <Line type="monotone" dataKey="fora_prazo" stroke="#EF4444" strokeWidth={3} name="Fora do Prazo (%)" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="text-3xl font-bold text-green-600 mb-2">91.5%</div>
                <div className="text-sm text-gray-600">SLA Médio</div>
                <div className="text-xs text-green-600 mt-1">+2.3% vs mês anterior</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="text-3xl font-bold text-blue-600 mb-2">5.2</div>
                <div className="text-sm text-gray-600">Dias Médios</div>
                <div className="text-xs text-blue-600 mt-1">-0.8 vs mês anterior</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="text-3xl font-bold text-orange-600 mb-2">3</div>
                <div className="text-sm text-gray-600">Atrasadas</div>
                <div className="text-xs text-orange-600 mt-1">-2 vs mês anterior</div>
              </div>
            </div>
          </div>
        );

      case 'kyc':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Status de KYC</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={mockReportsData.kycByStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      dataKey="value"
                    >
                      {mockReportsData.kycByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Processos KYC</h3>
                <div className="space-y-3">
                  {mockReportsData.kycByStatus.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: item.color }}
                        ></div>
                        <span className="font-medium text-gray-900">{item.name}</span>
                      </div>
                      <span className="text-2xl font-bold text-gray-900">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Métricas de KYC</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">53</div>
                  <div className="text-sm text-gray-600">Total de Processos</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">47%</div>
                  <div className="text-sm text-gray-600">Taxa de Aprovação</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">7.3</div>
                  <div className="text-sm text-gray-600">Dias Médios</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">6%</div>
                  <div className="text-sm text-gray-600">Taxa de Rejeição</div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'crm':
        return (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Negócios por Estágio</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={mockReportsData.crmByStage}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value, name) => [
                    name === 'value' ? `${value} negócios` : `$${Number(value).toLocaleString()}`,
                    name === 'value' ? 'Quantidade' : 'Valor Total'
                  ]} />
                  <Bar dataKey="value" fill="#3B82F6" name="Quantidade" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Valor por Estágio</h3>
                <div className="space-y-3">
                  {mockReportsData.crmByStage.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium text-gray-900">{item.name}</div>
                        <div className="text-sm text-gray-600">{item.value} negócios</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">${item.total.toLocaleString()}</div>
                        <div className="text-xs text-gray-500">
                          ${Math.round(item.total / item.value).toLocaleString()} médio
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo do Pipeline</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total de Negócios:</span>
                    <span className="font-bold text-gray-900">
                      {mockReportsData.crmByStage.reduce((sum, item) => sum + item.value, 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Valor Total:</span>
                    <span className="font-bold text-green-600">
                      ${mockReportsData.crmByStage.reduce((sum, item) => sum + item.total, 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Taxa de Conversão:</span>
                    <span className="font-bold text-blue-600">72%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Ticket Médio:</span>
                    <span className="font-bold text-purple-600">$67,230</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'productivity':
        return (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Produtividade por Colaborador</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={mockReportsData.productivityByUser}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="requests" fill="#3B82F6" name="Solicitações" />
                  <Bar dataKey="completed" fill="#10B981" name="Concluídas" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Desempenho Individual</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Colaborador</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Solicitações</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Concluídas</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Taxa de Sucesso</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avaliação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {mockReportsData.productivityByUser.map((user, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                              {user.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <span className="font-medium text-gray-900">{user.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.requests}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.completed}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            user.success_rate >= 88 ? 'bg-green-100 text-green-800' :
                              user.success_rate >= 85 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                          }`}>
                            {user.success_rate}%
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <i key={star} className={`ri-star-${
                                star <= Math.round(user.success_rate / 20) ? 'fill' : 'line'
                              } text-yellow-400`}></i>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios e Analytics</h1>
          <p className="text-gray-600 mt-1">Análise detalhada de performance e métricas do sistema</p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Últimos 7 dias</option>
            <option value="30d">Últimos 30 dias</option>
            <option value="90d">Últimos 90 dias</option>
            <option value="1y">Último ano</option>
          </select>

          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as 'pdf' | 'csv')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="pdf">PDF</option>
            <option value="csv">CSV</option>
          </select>

          <button
            onClick={handleExportReport}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
          >
            <i className="ri-download-line mr-2"></i>
            Exportar
          </button>
        </div>
      </div>

      {/* Report Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Selecionar Relatório</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {reportOptions.map((option) => (
              <button
                key={option.key}
                onClick={() => setSelectedReport(option.key as any)}
                className={`p-4 text-center rounded-lg border-2 transition-colors ${
                  selectedReport === option.key
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <i className={`${option.icon} text-2xl mb-2`}></i>
                <div className="text-sm font-medium">{option.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Report Content */}
      <div>
        {renderChart()}
      </div>

      {/* Quick Stats */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Estatísticas Rápidas</h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">79</div>
            <div className="text-sm text-gray-600">Solicitações Ativas</div>
            <div className="text-xs text-blue-600">+12% vs mês anterior</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">91.5%</div>
            <div className="text-sm text-gray-600">SLA Médio</div>
            <div className="text-xs text-green-600">+2.3% vs mês anterior</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">53</div>
            <div className="text-sm text-gray-600">Processos KYC</div>
            <div className="text-xs text-purple-600">+8% vs mês anterior</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">65</div>
            <div className="text-sm text-gray-600">Negócios CRM</div>
            <div className="text-xs text-orange-600">+15% vs mês anterior</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-cyan-600">$4.8M</div>
            <div className="text-sm text-gray-600">Pipeline Total</div>
            <div className="text-xs text-cyan-600">+28% vs mês anterior</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-pink-600">88%</div>
            <div className="text-sm text-gray-600">Produtividade Média</div>
            <div className="text-xs text-pink-600">+1.5% vs mês anterior</div>
          </div>
        </div>
      </div>
    </div>
  );
}
