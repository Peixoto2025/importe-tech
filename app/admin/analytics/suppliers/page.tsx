'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface SupplierPerformance {
  supplier: {
    id: string;
    name: string;
    logo_url?: string;
    country: string;
    specialties: string[];
  };
  performance: {
    success_rate: number;
    delivery_rate: number;
    quality_rating: number;
    response_time_hours: number;
    total_rfqs: number;
    total_value: number;
  };
  trends: {
    price_competitiveness: number;
    reliability_score: number;
    overall_score: number;
  };
}

export default function SuppliersAnalyticsPage() {
  const [suppliers, setSuppliers] = useState<SupplierPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'success_rate' | 'overall_score' | 'total_value'>('overall_score');

  useEffect(() => {
    loadSuppliersPerformance();
  }, []);

  const loadSuppliersPerformance = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/analytics?action=supplier_performance', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('supabase-token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSuppliers(data.suppliers || []);
      }
    } catch (error) {
      console.error('Erro ao carregar performance dos fornecedores:', error);
    } finally {
      setLoading(false);
    }
  };

  const sortedSuppliers = [...suppliers].sort((a, b) => {
    switch (sortBy) {
      case 'success_rate':
        return b.performance.success_rate - a.performance.success_rate;
      case 'total_value':
        return b.performance.total_value - a.performance.total_value;
      default:
        return b.trends.overall_score - a.trends.overall_score;
    }
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <i 
        key={i}
        className={`ri-star${i < rating ? '-fill' : '-line'} text-yellow-500`}
      />
    ));
  };

  const generatePDFReport = (data: any) => {
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="UTF-8">
          <title>Análise de Fornecedores</title>
          <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { 
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                  line-height: 1.6;
                  color: #1f2937;
                  background: white;
                  padding: 40px;
              }
              .header { 
                  text-align: center; 
                  margin-bottom: 40px; 
                  border-bottom: 3px solid #3b82f6;
                  padding-bottom: 20px;
              }
              .header h1 { 
                  font-size: 28px; 
                  color: #1e40af; 
                  margin-bottom: 8px;
                  font-weight: 700;
              }
              .header p { 
                  color: #6b7280; 
                  font-size: 14px;
              }
              .footer { 
                  text-align: center; 
                  margin-top: 40px; 
                  padding-top: 20px;
                  border-top: 2px solid #3b82f6;
                  color: #374151; 
                  font-size: 12px;
                  font-weight: 600;
              }
              .footer .brand {
                  color: #1e40af;
                  font-weight: 700;
                  font-size: 14px;
              }
          </style>
      </head>
      <body>
          <div class="header">
              <h1>📊 Análise de Fornecedores</h1>
              <p>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</p>
          </div>

          <!-- Conteúdo do relatório aqui -->

          <div class="footer">
              <p class="brand">Análise de Fornecedores gerado automaticamente pela Importe da China | Sistema de importação PRO.</p>
              <p style="margin-top: 8px;">© ${new Date().getFullYear()} - Todos os direitos reservados</p>
          </div>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analise-fornecedores-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateCSVReport = (data: any) => {
    const csvContent = [
      '# ANÁLISE DE FORNECEDORES',
      `# Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`,
      '',
      '# DADOS DOS FORNECEDORES',
      'Nome,Categoria,Rating,Performance,Status',
      // ... dados aqui ...
      '',
      '# RODAPÉ',
      'Análise de Fornecedores gerado automaticamente pela Importe da China | Sistema de importação PRO.',
      `© ${new Date().getFullYear()} - Todos os direitos reservados`
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analise-fornecedores-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateExcelReport = (data: any) => {
    const excelContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
          <meta charset="UTF-8">
          <style>
              .header { background-color: #3b82f6; color: white; font-weight: bold; text-align: center; }
              .footer { background-color: #1e40af; color: white; font-weight: bold; text-align: center; }
          </style>
      </head>
      <body>
          <table border="1">
              <tr><td colspan="5" class="header">ANÁLISE DE FORNECEDORES</td></tr>
              <tr><td colspan="5">Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</td></tr>
              
              <!-- Dados aqui -->
              
              <tr><td colspan="5"></td></tr>
              <tr><td colspan="5" class="footer">Análise de Fornecedores gerado automaticamente pela Importe da China | Sistema de importação PRO.</td></tr>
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
    a.download = `analise-fornecedores-${Date.now()}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-40 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Análise de Performance dos Fornecedores</h1>
          <p className="text-gray-600">Métricas detalhadas de todos os seus fornecedores</p>
        </div>

        <div className="flex gap-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="overall_score">Score Geral</option>
            <option value="success_rate">Taxa de Sucesso</option>
            <option value="total_value">Volume Total</option>
          </select>
          
          <Button onClick={loadSuppliersPerformance} className="whitespace-nowrap">
            <i className="ri-refresh-line w-4 h-4 mr-2"></i>
            Atualizar
          </Button>
        </div>
      </div>

      {/* Resumo Estatístico */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{suppliers.length}</p>
            <p className="text-sm text-gray-600">Total de Fornecedores</p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {suppliers.length > 0 ? 
                (suppliers.reduce((sum, s) => sum + s.performance.success_rate, 0) / suppliers.length).toFixed(1)
                : '0'
              }%
            </p>
            <p className="text-sm text-gray-600">Taxa Sucesso Média</p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">
              {suppliers.length > 0 ? 
                Math.round(suppliers.reduce((sum, s) => sum + s.performance.response_time_hours, 0) / suppliers.length)
                : '0'
              }h
            </p>
            <p className="text-sm text-gray-600">Tempo Resposta Médio</p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">
              ${suppliers.reduce((sum, s) => sum + s.performance.total_value, 0).toLocaleString()}
            </p>
            <p className="text-sm text-gray-600">Volume Total Cotado</p>
          </div>
        </Card>
      </div>

      {/* Lista de Fornecedores */}
      <div className="space-y-4">
        {sortedSuppliers.map((supplier, index) => (
          <Card key={supplier.supplier.id} className="p-6">
            <div className="flex items-start gap-6">
              {/* Logo e Info Básica */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                    {supplier.supplier.logo_url ? (
                      <img 
                        src={supplier.supplier.logo_url} 
                        alt={supplier.supplier.name}
                        className="w-14 h-14 rounded-lg object-cover"
                      />
                    ) : (
                      <i className="ri-building-line text-gray-500 text-xl"></i>
                    )}
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                    #{index + 1}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {supplier.supplier.name}
                  </h3>
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <i className="ri-map-pin-line"></i>
                    {supplier.supplier.country}
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    {getRatingStars(supplier.performance.quality_rating)}
                    <span className="text-sm text-gray-600 ml-1">
                      ({supplier.performance.quality_rating.toFixed(1)})
                    </span>
                  </div>
                </div>
              </div>

              {/* Métricas de Performance */}
              <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(supplier.trends.overall_score)}`}>
                    {supplier.trends.overall_score.toFixed(0)}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">Score Geral</p>
                </div>

                <div className="text-center">
                  <p className="text-lg font-semibold text-green-600">
                    {supplier.performance.success_rate.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-600">Taxa Sucesso</p>
                </div>

                <div className="text-center">
                  <p className="text-lg font-semibold text-blue-600">
                    {supplier.performance.response_time_hours}h
                  </p>
                  <p className="text-xs text-gray-600">Resp. Média</p>
                </div>

                <div className="text-center">
                  <p className="text-lg font-semibold text-purple-600">
                    {supplier.performance.total_rfqs}
                  </p>
                  <p className="text-xs text-gray-600">RFQs Total</p>
                </div>
              </div>

              {/* Ações */}
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedSupplier(
                    selectedSupplier === supplier.supplier.id ? null : supplier.supplier.id
                  )}
                >
                  <i className="ri-eye-line w-4 h-4 mr-1"></i>
                  {selectedSupplier === supplier.supplier.id ? 'Ocultar' : 'Detalhes'}
                </Button>
              </div>
            </div>

            {/* Detalhes Expandidos */}
            {selectedSupplier === supplier.supplier.id && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Especialidades */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Especialidades</h4>
                    <div className="flex flex-wrap gap-2">
                      {supplier.supplier.specialties.map((specialty, idx) => (
                        <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {specialty}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Métricas Avançadas */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Métricas Avançadas</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Competitividade Preço:</span>
                        <span className="text-sm font-medium">{supplier.trends.price_competitiveness.toFixed(0)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Confiabilidade:</span>
                        <span className="text-sm font-medium">{supplier.trends.reliability_score.toFixed(0)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Taxa Entrega:</span>
                        <span className="text-sm font-medium">{supplier.performance.delivery_rate.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Volume Financeiro */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Volume Financeiro</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Total Cotado:</span>
                        <span className="text-sm font-medium">${supplier.performance.total_value.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Valor Médio:</span>
                        <span className="text-sm font-medium">
                          ${(supplier.performance.total_value / Math.max(supplier.performance.total_rfqs, 1)).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

      {suppliers.length === 0 && (
        <div className="text-center py-12">
          <i className="ri-bar-chart-line text-gray-400 text-6xl mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhum dado de performance disponível
          </h3>
          <p className="text-gray-600 mb-4">
            Comece enviando RFQs para seus fornecedores para gerar métricas de performance.
          </p>
          <Button onClick={() => window.location.href = '/nova-solicitacao'}>
            <i className="ri-add-line w-4 h-4 mr-2"></i>
            Criar Primeira RFQ
          </Button>
        </div>
      )}
    </div>
  );
}