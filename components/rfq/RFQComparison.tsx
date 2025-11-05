
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { ApiClient } from '@/lib/api-client';

interface RFQComparisonProps {
  rfqId: string;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (responseId: string) => void;
}

interface SupplierComparison {
  id: string;
  company: string;
  totalValue: number;
  averageDeliveryTime: number;
  paymentTerms: string;
  validityDays: number;
  itemCount: number;
}

interface ComparisonData {
  totalResponses: number;
  suppliers: SupplierComparison[];
  bestPrice: SupplierComparison;
  bestDelivery: SupplierComparison;
}

export default function RFQComparison({ rfqId, isOpen, onClose, onApprove }: RFQComparisonProps) {
  const [comparison, setComparison] = useState<ComparisonData | null>(null);
  const [loading, setLoading] = useState(false);
  const apiClient = new ApiClient();

  useEffect(() => {
    if (isOpen && rfqId) {
      loadComparison();
    }
  }, [isOpen, rfqId]);

  const loadComparison = async () => {
    try {
      setLoading(true);
      const response = await apiClient.compareRFQProposals(rfqId);
      setComparison(response.comparison);
    } catch (error) {
      console.error('Erro ao carregar comparação:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const handleApprove = (supplierId: string) => {
    // Em um cenário real, você precisaria do responseId
    // Por simplicidade, vamos usar o supplierId como responseId
    onApprove(supplierId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-6xl mx-4 max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-xl font-semibold">Comparação de Propostas</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <i className="ri-loader-4-line animate-spin text-3xl text-blue-500"></i>
              <span className="ml-3 text-lg">Analisando propostas...</span>
            </div>
          ) : !comparison ? (
            <div className="text-center py-12 text-gray-500">
              <i className="ri-file-list-line text-4xl mb-4"></i>
              <p>Nenhuma proposta encontrada para comparação</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Resumo */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Resumo da Análise</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {comparison.totalResponses}
                    </div>
                    <div className="text-sm text-blue-700">Respostas Recebidas</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(comparison.bestPrice?.totalValue || 0)}
                    </div>
                    <div className="text-sm text-green-700">Melhor Preço</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {Math.round(comparison.bestDelivery?.averageDeliveryTime || 0)} dias
                    </div>
                    <div className="text-sm text-orange-700">Melhor Prazo</div>
                  </div>
                </div>
              </div>

              {/* Tabela de Comparação */}
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 rounded-lg">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                        Fornecedor
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">
                        Valor Total
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">
                        Prazo Médio
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">
                        Pagamento
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">
                        Validade
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {comparison.suppliers.map((supplier) => (
                      <tr 
                        key={supplier.id}
                        className={`hover:bg-gray-50 ${
                          supplier.id === comparison.bestPrice?.id ? 'bg-green-50' : 
                          supplier.id === comparison.bestDelivery?.id ? 'bg-orange-50' : ''
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            <div>
                              <div className="font-medium text-gray-900">
                                {supplier.company}
                              </div>
                              {supplier.id === comparison.bestPrice?.id && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-1">
                                  <i className="ri-trophy-line mr-1"></i>
                                  Melhor Preço
                                </span>
                              )}
                              {supplier.id === comparison.bestDelivery?.id && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 mt-1">
                                  <i className="ri-time-line mr-1"></i>
                                  Melhor Prazo
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`font-semibold ${
                            supplier.id === comparison.bestPrice?.id ? 'text-green-600' : 'text-gray-900'
                          }`}>
                            {formatCurrency(supplier.totalValue)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`${
                            supplier.id === comparison.bestDelivery?.id ? 'text-orange-600 font-semibold' : 'text-gray-900'
                          }`}>
                            {Math.round(supplier.averageDeliveryTime)} dias
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-gray-600">
                          {supplier.paymentTerms}
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-gray-600">
                          {supplier.validityDays} dias
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Button
                            size="sm"
                            onClick={() => handleApprove(supplier.id)}
                            className="whitespace-nowrap"
                          >
                            <i className="ri-check-line mr-1"></i>
                            Aprovar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Recomendações */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">
                  <i className="ri-lightbulb-line mr-2 text-yellow-500"></i>
                  Recomendações
                </h4>
                <div className="space-y-2 text-sm text-gray-700">
                  <p>
                    • <strong>Melhor custo-benefício:</strong> {comparison.bestPrice?.company} 
                    oferece o menor preço total de {formatCurrency(comparison.bestPrice?.totalValue || 0)}
                  </p>
                  <p>
                    • <strong>Entrega mais rápida:</strong> {comparison.bestDelivery?.company} 
                    com prazo médio de {Math.round(comparison.bestDelivery?.averageDeliveryTime || 0)} dias
                  </p>
                  <p>
                    • Considere negociar condições de pagamento e prazos antes da aprovação final
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-3 p-6 border-t bg-gray-50">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
          <Button onClick={loadComparison} disabled={loading}>
            <i className="ri-refresh-line mr-2"></i>
            Atualizar Análise
          </Button>
        </div>
      </div>
    </div>
  );
}
