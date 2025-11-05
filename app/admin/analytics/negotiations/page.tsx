
'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import ContainerLoader from '@/components/ui/ContainerLoader';

interface NegotiationData {
  id: string;
  rfq_title: string;
  supplier_name: string;
  status: 'em_andamento' | 'fechada_ganho' | 'fechada_perda' | 'cancelada';
  initial_value: number;
  final_value: number;
  savings_percentage: number;
  duration_days: number;
  created_at: string;
}

interface NegotiationMetrics {
  total_negotiations: number;
  success_rate: number;
  average_savings: number;
  average_duration: number;
  total_savings_value: number;
}

const mockNegotiations: NegotiationData[] = [
  {
    id: '1',
    rfq_title: 'Componentes Eletrônicos - Q1 2024',
    supplier_name: 'TechSupply Brasil',
    status: 'fechada_ganho',
    initial_value: 150000,
    final_value: 135000,
    savings_percentage: 10,
    duration_days: 12,
    created_at: '2024-01-15'
  },
  {
    id: '2',
    rfq_title: 'Matéria Prima Industrial',
    supplier_name: 'IndustryMaterials Ltd',
    status: 'fechada_ganho',
    initial_value: 280000,
    final_value: 245000,
    savings_percentage: 12.5,
    duration_days: 18,
    created_at: '2024-01-20'
  },
  {
    id: '3',
    rfq_title: 'Equipamentos de Segurança',
    supplier_name: 'SafetyFirst Corp',
    status: 'em_andamento',
    initial_value: 95000,
    final_value: 0,
    savings_percentage: 0,
    duration_days: 8,
    created_at: '2024-02-01'
  },
  {
    id: '4',
    rfq_title: 'Software Licensing',
    supplier_name: 'SoftwarePro Inc',
    status: 'fechada_perda',
    initial_value: 120000,
    final_value: 0,
    savings_percentage: 0,
    duration_days: 25,
    created_at: '2024-01-10'
  }
];

const statusColors = {
  em_andamento: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Em Andamento' },
  fechada_ganho: { bg: 'bg-green-100', text: 'text-green-800', label: 'Fechada - Ganho' },
  fechada_perda: { bg: 'bg-red-100', text: 'text-red-800', label: 'Fechada - Perda' },
  cancelada: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Cancelada' }
};

const chartData = [
  { month: 'Jan', negociacoes: 8, fechadas: 5, economia: 45000 },
  { month: 'Fev', negociacoes: 12, fechadas: 9, economia: 67000 },
  { month: 'Mar', negociacoes: 15, fechadas: 11, economia: 89000 },
  { month: 'Abr', negociacoes: 10, fechadas: 7, economia: 52000 },
  { month: 'Mai', negociacoes: 14, fechadas: 10, economia: 78000 },
  { month: 'Jun', negociacoes: 18, fechadas: 13, economia: 95000 }
];

const savingsDistribution = [
  { name: '0-5%', value: 15, color: '#EF4444' },
  { name: '5-10%', value: 25, color: '#F59E0B' },
  { name: '10-15%', value: 35, color: '#10B981' },
  { name: '15-20%', value: 20, color: '#3B82F6' },
  { name: '>20%', value: 5, color: '#8B5CF6' }
];

export default function NegotiationsReportsPage() {
  const [negotiations, setNegotiations] = useState<NegotiationData[]>(mockNegotiations);
  const [metrics, setMetrics] = useState<NegotiationMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [isClient, setIsClient] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  /* --------------------------------------------------------------
   *  Lifecycle hooks
   * -------------------------------------------------------------- */
  useEffect(() => {
    setIsClient(true);
    setCurrentDate(new Date().toLocaleDateString('pt-BR'));
  }, []);

  useEffect(() => {
    loadNegotiationMetrics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPeriod, statusFilter]);

  /* --------------------------------------------------------------
   *  Data loading & calculations
   * -------------------------------------------------------------- */
  const loadNegotiationMetrics = async () => {
    setLoading(true);
    // Simulating async fetch with a timeout
    setTimeout(() => {
      const filteredNegotiations =
        statusFilter === 'all'
          ? negotiations
          : negotiations.filter((n) => n.status === statusFilter);

      const successfulNegotiations = filteredNegotiations.filter(
        (n) => n.status === 'fechada_ganho'
      );

      const totalSavings = successfulNegotiations.reduce(
        (sum, n) => sum + (n.initial_value - n.final_value),
        0
      );

      const avgSavings =
        successfulNegotiations.length > 0
          ? successfulNegotiations.reduce((sum, n) => sum + n.savings_percentage, 0) /
            successfulNegotiations.length
          : 0;

      const avgDuration =
        filteredNegotiations.length > 0
          ? filteredNegotiations.reduce((sum, n) => sum + n.duration_days, 0) /
            filteredNegotiations.length
          : 0;

      setMetrics({
        total_negotiations: filteredNegotiations.length,
        success_rate:
          filteredNegotiations.length > 0
            ? (successfulNegotiations.length / filteredNegotiations.length) * 100
            : 0,
        average_savings: avgSavings,
        average_duration: avgDuration,
        total_savings_value: totalSavings
      });
      setLoading(false);
    }, 1000);
  };

  /* --------------------------------------------------------------
   *  Helper formatters
   * -------------------------------------------------------------- */
  const formatCurrency = (value: number) => {
    if (!isClient) return '$0';
    return `$${value.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    if (!isClient) return '';
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  /* --------------------------------------------------------------
   *  Report generation (HTML → PDF style, CSV, Excel)
   * -------------------------------------------------------------- */
  const generatePDFReport = (data: any) => {
    const formattedSavings = formatCurrency(data.metrics.total_savings_value);

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="UTF-8">
          <title>Relatório de Negociações</title>
          <style>
              * { margin:0; padding:0; box-sizing:border-box; }
              body { font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; line-height:1.6; color:#1f2937; background:white; padding:40px; }
              .header { text-align:center; margin-bottom:40px; border-bottom:3px solid #3b82f6; padding-bottom:20px; }
              .header h1 { font-size:28px; color:#1e40af; margin-bottom:8px; font-weight:700; }
              .header p { color:#6b7280; font-size:14px; }
              .metrics-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:20px; margin-bottom:40px; }
              .metric-card { background:linear-gradient(135deg,#f8fafc 0%,#e2e8f0 100%); padding:20px; border-radius:12px; border:1px solid #e5e7eb; box-shadow:0 2px 4px rgba(0,0,0,0.05); }
              .metric-label { font-size:12px; color:#6b7280; text-transform:uppercase; font-weight:600; margin-bottom:8px; }
              .metric-value { font-size:24px; font-weight:700; color:#1f2937; }
              .negotiations-table { width:100%; border-collapse:collapse; margin-top:30px; background:white; border-radius:8px; overflow:hidden; box-shadow:0 4px 6px rgba(0,0,0,0.05); }
              .negotiations-table th { background:linear-gradient(135deg,#3b82f6 0%,#1e40af 100%); color:white; padding:15px 12px; text-align:left; font-weight:600; font-size:12px; text-transform:uppercase; letter-spacing:.5px; }
              .negotiations-table td { padding:12px; border-bottom:1px solid #f3f4f6; }
              .negotiations-table tr:nth-child(even) { background:#f9fafb; }
              .negotiations-table tr:hover { background:#f3f4f6; }
              .status-badge { padding:4px 12px; border-radius:20px; font-size:11px; font-weight:600; text-transform:uppercase; }
              .status-ganho { background:#dcfce7; color:#166534; }
              .status-perda { background:#fee2e2; color:#991b1b; }
              .status-andamento { background:#dbeafe; color:#1e40af; }
              .status-cancelada { background:#f3f4f6; color:#374151; }
              .economy-positive { color:#059669; font-weight:600; }
              .summary { background:linear-gradient(135deg,#f0f9ff 0%,#e0f2fe 100%); padding:25px; border-radius:12px; margin:30px 0; border-left:4px solid #3b82f6; }
              .summary h3 { color:#1e40af; margin-bottom:15px; font-size:18px; }
              .footer { text-align:center; margin-top:40px; padding-top:20px; border-top:2px solid #3b82f6; color:#374151; font-size:12px; font-weight:600; }
              .footer .brand { color:#1e40af; font-weight:700; font-size:14px; }
          </style>
      </head>
      <body>
          <div class="header">
              <h1>📊 Relatório de Negociações</h1>
              <p>Período: ${data.period === '7d' ? 'Últimos 7 dias' : data.period === '30d' ? 'Últimos 30 dias' : data.period === '90d' ? 'Últimos 90 dias' : 'Último ano'}</p>
              <p>Gerado em: ${currentDate}</p>
          </div>

          <div class="metrics-grid">
              <div class="metric-card">
                  <div class="metric-label">Total de Negociações</div>
                  <div class="metric-value" style="color:#3b82f6;">${data.metrics.total_negotiations}</div>
              </div>
              <div class="metric-card">
                  <div class="metric-label">Taxa de Sucesso</div>
                  <div class="metric-value" style="color:#10b981;">${data.metrics.success_rate.toFixed(1)}%</div>
              </div>
              <div class="metric-card">
                  <div class="metric-label">Economia Média</div>
                  <div class="metric-value" style="color:#8b5cf6;">${data.metrics.average_savings.toFixed(1)}%</div>
              </div>
              <div class="metric-card">
                  <div class="metric-label">Duração Média</div>
                  <div class="metric-value" style="color:#f59e0b;">${data.metrics.average_duration.toFixed(0)} dias</div>
              </div>
              <div class="metric-card">
                  <div class="metric-label">Economia Total</div>
                  <div class="metric-value" style="color:#06b6d4;">${formattedSavings}</div>
              </div>
          </div>

          <div class="summary">
              <h3>💡 Resumo Executivo</h3>
              <p><strong>Performance:</strong> Das ${data.metrics.total_negotiations} negociações analisadas, ${((data.metrics.success_rate / 100) * data.metrics.total_negotiations).toFixed(0)} foram fechadas com sucesso.</p>
              <p><strong>Economia:</strong> A economia média de ${data.metrics.average_savings.toFixed(1)}% resultou em uma economia total de ${formattedSavings}.</p>
              <p><strong>Eficiência:</strong> O tempo médio de negociação foi de ${data.metrics.average_duration.toFixed(0)} dias.</p>
          </div>

          <table class="negotiations-table">
              <thead>
                  <tr>
                      <th>RFQ</th>
                      <th>Fornecedor</th>
                      <th>Status</th>
                      <th>Valor Inicial</th>
                      <th>Valor Final</th>
                      <th>Economia</th>
                      <th>Duração</th>
                      <th>Data</th>
                  </tr>
              </thead>
              <tbody>
                  ${data.negotiations
                    .map((neg: any) => {
                      const formattedInitial = formatCurrency(neg.initial_value);
                      const formattedFinal =
                        neg.final_value > 0 ? formatCurrency(neg.final_value) : '-';
                      const formattedDate = formatDate(neg.created_at);
                      const statusClass = `status-${neg.status.replace('_', '')}`;

                      return `
                        <tr>
                            <td><strong>${neg.rfq_title}</strong></td>
                            <td>${neg.supplier_name}</td>
                            <td><span class="status-badge ${statusClass}">${statusColors[neg.status as keyof typeof statusColors].label}</span></td>
                            <td>${formattedInitial}</td>
                            <td>${formattedFinal}</td>
                            <td>${neg.savings_percentage > 0 ? (neg.savings_percentage.toFixed(1) + '%') : '-'}</td>
                            <td>${neg.duration_days} dias</td>
                            <td>${formattedDate}</td>
                        </tr>
                      `;
                    })
                    .join('')}
              </tbody>
          </table>

          <div class="footer">
              <p class="brand">Relatório de Negociações gerado automaticamente pela Importe da China | Sistema de importação PRO.</p>
              <p style="margin-top:8px;">© 2024 - Todos os direitos reservados</p>
          </div>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-negociacoes-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateCSVReport = (data: any) => {
    const csvHeader = [
      'RFQ',
      'Fornecedor',
      'Status',
      'Valor Inicial',
      'Valor Final',
      'Economia (%)',
      'Economia (Valor)',
      'Duração (dias)',
      'Data Criação'
    ].join(',');

    const csvRows = data.negotiations.map((neg: any) => [
      `"${neg.rfq_title}"`,
      `"${neg.supplier_name}"`,
      `"${statusColors[neg.status as keyof typeof statusColors].label}"`,
      neg.initial_value,
      neg.final_value || 0,
      neg.savings_percentage,
      neg.initial_value - (neg.final_value || neg.initial_value),
      neg.duration_days,
      `"${formatDate(neg.created_at)}"`
    ].join(','));

    const csvContent = [
      '# RELATÓRIO DE NEGOCIAÇÕES',
      `# Período: ${
        data.period === '7d'
          ? 'Últimos 7 dias'
          : data.period === '30d'
          ? 'Últimos 30 dias'
          : data.period === '90d'
          ? 'Últimos 90 dias'
          : 'Último ano'
      }`,
      `# Gerado em: ${currentDate}`,
      '',
      '# MÉTRICAS PRINCIPAIS',
      `Total de Negociações,${data.metrics.total_negotiations}`,
      `Taxa de Sucesso,${data.metrics.success_rate.toFixed(1)}%`,
      `Economia Média,${data.metrics.average_savings.toFixed(1)}%`,
      `Duração Média,${data.metrics.average_duration.toFixed(0)} dias`,
      `Economia Total,${formatCurrency(data.metrics.total_savings_value)}`,
      '',
      '# DETALHAMENTO DAS NEGOCIAÇÕES',
      csvHeader,
      ...csvRows,
      '',
      '# RODAPÉ',
      'Relatório de Negociações gerado automaticamente pela Importe da China | Sistema de importação PRO.',
      '© 2024 - Todos os direitos reservados'
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-negociacoes-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateExcelReport = (data: any) => {
    const formattedSavings = formatCurrency(data.metrics.total_savings_value);

    const excelContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
          <meta charset="UTF-8">
          <style>
              .header { background:#3b82f6; color:white; font-weight:bold; text-align:center; }
              .metric { background:#f8fafc; font-weight:bold; }
              .success { background:#dcfce7; color:#166534; }
              .failure { background:#fee2e2; color:#991b1b; }
              .progress { background:#dbeafe; color:#1e40af; }
              .cancelled { background:#f3f4f6; color:#374151; }
              .footer { background:#1e40af; color:white; font-weight:bold; text-align:center; }
          </style>
      </head>
      <body>
          <table border="1">
              <tr><td colspan="9" class="header">RELATÓRIO DE NEGOCIAÇÕES</td></tr>
              <tr><td colspan="9">Período: ${
                data.period === '7d'
                  ? 'Últimos 7 dias'
                  : data.period === '30d'
                  ? 'Últimos 30 dias'
                  : data.period === '90d'
                  ? 'Últimos 90 dias'
                  : 'Último ano'
              }</td></tr>
              <tr><td colspan="9">Gerado em: ${currentDate}</td></tr>
              <tr><td colspan="9"></td></tr>
              
              <tr><td colspan="9" class="header">MÉTRICAS PRINCIPAIS</td></tr>
              <tr><td class="metric">Total de Negociações:</td><td>${data.metrics.total_negotiacoes}</td><td colspan="7"></td></tr>
              <tr><td class="metric">Taxa de Sucesso:</td><td>${data.metrics.success_rate.toFixed(1)}%</td><td colspan="7"></td></tr>
              <tr><td class="metric">Economia Média:</td><td>${data.metrics.average_savings.toFixed(1)}%</td><td colspan="7"></td></tr>
              <tr><td class="metric">Duração Média:</td><td>${data.metrics.average_duration.toFixed(0)} dias</td><td colspan="7"></td></tr>
              <tr><td class="metric">Economia Total:</td><td>${formattedSavings}</td><td colspan="7"></td></tr>
              <tr><td colspan="9"></td></tr>
              
              <tr class="header">
                  <td>RFQ</td>
                  <td>Fornecedor</td>
                  <td>Status</td>
                  <td>Valor Inicial</td>
                  <td>Valor Final</td>
                  <td>Economia (%)</td>
                  <td>Economia (Valor)</td>
                  <td>Duração (dias)</td>
                  <td>Data</td>
              </tr>
              ${data.negotiations
                .map((neg: any) => {
                  const formattedInitial = formatCurrency(neg.initial_value);
                  const formattedFinal =
                    neg.final_value > 0 ? formatCurrency(neg.final_value) : '-';
                  const formattedSavingsValue =
                    neg.savings_percentage > 0
                      ? formatCurrency(neg.initial_value - neg.final_value)
                      : '-';
                  const rowClass =
                    neg.status === 'fechada_ganho'
                      ? 'success'
                      : neg.status === 'fechada_perda'
                      ? 'failure'
                      : neg.status === 'em_andamento'
                      ? 'progress'
                      : 'cancelled';
                  return `
                    <tr class="${rowClass}">
                        <td>${neg.rfq_title}</td>
                        <td>${neg.supplier_name}</td>
                        <td>${statusColors[neg.status as keyof typeof statusColors].label}</td>
                        <td>${formattedInitial}</td>
                        <td>${formattedFinal}</td>
                        <td>${neg.savings_percentage > 0 ? neg.savings_percentage.toFixed(1) + '%' : '-'}</td>
                        <td>${formattedSavingsValue}</td>
                        <td>${neg.duration_days}</td>
                        <td>${formatDate(neg.created_at)}</td>
                    </tr>
                  `;
                })
                .join('')}
              <tr><td colspan="9"></td></tr>
              <tr><td colspan="9" class="footer">Relatório de Negociações gerado automaticamente pela Importe da China | Sistema de importação PRO.</td></tr>
          </table>
      </body>
      </html>
    `;

    const blob = new Blob([excelContent], {
      type: 'application/vnd.ms-excel;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-negociacoes-${Date.now()}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  /* --------------------------------------------------------------
   *  Export button handler
   * -------------------------------------------------------------- */
  const handleExportReport = async (format: 'pdf' | 'csv' | 'excel') => {
    try {
      setIsExporting(true);

      // Simular um pequeno delay de processamento
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Preparar os dados usados nas três funções de exportação
      const reportData = {
        period: selectedPeriod,
        metrics: metrics,
        negotiations: negotiations
      };

      if (!reportData.metrics) {
        throw new Error('Métricas ainda não foram carregadas.');
      }

      switch (format) {
        case 'pdf':
          generatePDFReport(reportData);
          break;
        case 'csv':
          generateCSVReport(reportData);
          break;
        case 'excel':
          generateExcelReport(reportData);
          break;
        default:
          console.warn('Formato de exportação desconhecido:', format);
      }
    } catch (error) {
      console.error('Erro ao exportar relatório:', error);
      // Uma implementação real exibiria toast/alert ao usuário
    } finally {
      setIsExporting(false);
    }
  };

  /* --------------------------------------------------------------
   *  Render
   * -------------------------------------------------------------- */
  if (loading) {
    return <ContainerLoader message="Carregando métricas de negociação..." />;
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios de Negociação</h1>
          <p className="text-gray-600">Análise completa do histórico de negociações</p>
        </div>

        <div className="flex gap-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
          >
            <option value="7d">Últimos 7 dias</option>
            <option value="30d">Últimos 30 dias</option>
            <option value="90d">Últimos 90 dias</option>
            <option value="1y">Último ano</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
          >
            <option value="all">Todos os Status</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="fechada_ganho">Fechada - Ganho</option>
            <option value="fechada_perda">Fechada - Perda</option>
            <option value="cancelada">Cancelada</option>
          </select>

          <div className="flex gap-2">
            <Button
              onClick={() => handleExportReport('pdf')}
              className="whitespace-nowrap bg-red-600 hover:bg-red-700"
              disabled={isExporting}
            >
              <i className="ri-file-pdf-line w-4 h-4 mr-2"></i>
              PDF
            </Button>
            <Button
              onClick={() => handleExportReport('csv')}
              className="whitespace-nowrap bg-green-600 hover:bg-green-700"
              disabled={isExporting}
            >
              <i className="ri-file-excel-line w-4 h-4 mr-2"></i>
              CSV
            </Button>
            <Button
              onClick={() => handleExportReport('excel')}
              className="whitespace-nowrap bg-blue-600 hover:bg-blue-700"
              disabled={isExporting}
            >
              <i className="ri-file-excel-2-line w-4 h-4 mr-2"></i>
              Excel
            </Button>
          </div>
        </div>
      </div>

      {/* Métricas Principais */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Negociações</p>
                <p className="text-3xl font-bold text-blue-600">{metrics.total_negotiations}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="ri-handshake-line text-blue-600 text-xl"></i>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Taxa de Sucesso</p>
                <p className="text-3xl font-bold text-green-600">{metrics.success_rate.toFixed(1)}%</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="ri-trophy-line text-green-600 text-xl"></i>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Economia Média</p>
                <p className="text-3xl font-bold text-purple-600">{metrics.average_savings.toFixed(1)}%</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <i className="ri-discount-percent-line text-purple-600 text-xl"></i>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Duração Média</p>
                <p className="text-3xl font-bold text-orange-600">{metrics.average_duration.toFixed(0)} dias</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <i className="ri-timer-line text-orange-600 text-xl"></i>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Economia Total</p>
                <p className="text-3xl font-bold text-cyan-600" suppressHydrationWarning>
                  {formatCurrency(metrics.total_savings_value)}
                </p>
              </div>
              <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center">
                <i className="ri-money-dollar-circle-line text-cyan-600 text-xl"></i>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Performance Mensal</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="negociacoes" fill="#3B82F6" name="Negociações" />
              <Bar dataKey="fechadas" fill="#10B981" name="Fechadas" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Distribuição de Economia</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={savingsDistribution}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
              >
                {savingsDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Linha do Tempo de Economias */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Evolução da Economia</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => [formatCurrency(Number(value)), 'Economia']} />
            <Line type="monotone" dataKey="economia" stroke="#10B981" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Lista de Negociações */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Histórico de Negociações</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">RFQ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fornecedor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor Inicial</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor Final</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Economia</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duração</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {negotiations.map((negotiation) => (
                <tr key={negotiation.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{negotiation.rfq_title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{negotiation.supplier_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[negotiation.status].bg} ${statusColors[negotiation.status].text}`}
                    >
                      {statusColors[negotiation.status].label}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" suppressHydrationWarning>
                    {formatCurrency(negotiation.initial_value)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" suppressHydrationWarning>
                    {negotiation.final_value > 0 ? formatCurrency(negotiation.final_value) : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {negotiation.savings_percentage > 0 ? (
                      <span className="text-green-600 font-medium">{negotiation.savings_percentage.toFixed(1)}%</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{negotiation.duration_days} dias</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" suppressHydrationWarning>
                    {formatDate(negotiation.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
