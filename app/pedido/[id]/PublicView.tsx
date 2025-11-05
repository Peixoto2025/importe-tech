'use client';

import { useState, useEffect } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';

interface PublicViewProps {
  pedidoId: string;
}

export default function PublicView({ pedidoId }: PublicViewProps) {
  const [pedido, setPedido] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPedidoData();
  }, [pedidoId]);

  const loadPedidoData = async () => {
    try {
      // Simular carregamento de dados públicos
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockPedido = {
        id: pedidoId,
        title: 'Importação de Smartphones Android',
        description: 'Smartphones Samsung Galaxy A54 128GB para revenda',
        status: 'em-analise',
        priority: 'alta',
        createdAt: '2024-01-15',
        updatedAt: '2024-01-20',
        consultant: 'Carlos Silva',
        estimatedValue: 85000,
        company: 'Tech Import Ltda',
        city: 'São Paulo - SP',
        ncm: '8517.12.31',
        category: 'Eletrônicos',
        products: [
          {
            name: 'Samsung Galaxy A54 128GB',
            quantity: 500,
            unitPrice: 170,
            ncm: '8517.12.31'
          }
        ],
        timeline: [
          { date: '2024-01-15', status: 'Solicitação recebida', type: 'info' },
          { date: '2024-01-16', status: 'Documentos validados', type: 'success' },
          { date: '2024-01-18', status: 'Em análise técnica', type: 'warning' },
          { date: '2024-01-20', status: 'Aguardando licenças ANATEL', type: 'warning' }
        ]
      };

      setPedido(mockPedido);
    } catch (error) {
      console.error('Erro ao carregar pedido:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'pendente': 'bg-yellow-100 text-yellow-800',
      'em-analise': 'bg-blue-100 text-blue-800',
      'aprovado': 'bg-green-100 text-green-800',
      'rejeitado': 'bg-red-100 text-red-800',
      'concluido': 'bg-purple-100 text-purple-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'pendente': 'Pendente',
      'em-analise': 'Em Análise',
      'aprovado': 'Aprovado',
      'rejeitado': 'Rejeitado',
      'concluido': 'Concluído'
    };
    return labels[status as keyof typeof labels] || status;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando detalhes...</p>
        </div>
      </div>
    );
  }

  if (!pedido) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <i className="ri-error-warning-line text-6xl text-gray-400 mb-4"></i>
          <h2 className="text-xl font-medium text-gray-900 mb-2">Pedido não encontrado</h2>
          <p className="text-gray-600">O pedido solicitado não foi encontrado ou não está disponível.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Público */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-file-text-line text-blue-600 text-xl"></i>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Visualização Pública</h1>
              <p className="text-gray-600">Detalhes do pedido compartilhado</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Informações Principais */}
        <Card className="mb-8">
          <div className="p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">{pedido.title}</h2>
                <p className="text-gray-600">{pedido.description}</p>
              </div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(pedido.status)}`}>
                {getStatusLabel(pedido.status)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Informações Gerais</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">ID do Pedido:</span>
                    <span className="text-sm font-medium text-gray-900">{pedido.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Empresa:</span>
                    <span className="text-sm font-medium text-gray-900">{pedido.company}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Cidade:</span>
                    <span className="text-sm font-medium text-gray-900">{pedido.city}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Consultor:</span>
                    <span className="text-sm font-medium text-gray-900">{pedido.consultant}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Detalhes Comerciais</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Valor Estimado:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {new Intl.NumberFormat('pt-BR', {
                        style: 'currency',
                        currency: 'BRL'
                      }).format(pedido.estimatedValue)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">NCM:</span>
                    <span className="text-sm font-medium text-gray-900">{pedido.ncm}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Categoria:</span>
                    <span className="text-sm font-medium text-gray-900">{pedido.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Prioridade:</span>
                    <span className={`text-sm font-medium ${
                      pedido.priority === 'alta' ? 'text-red-600' :
                      pedido.priority === 'media' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {pedido.priority.charAt(0).toUpperCase() + pedido.priority.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Produtos */}
        {pedido.products && pedido.products.length > 0 && (
          <Card className="mb-8">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Produtos</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 text-sm font-medium text-gray-600">Produto</th>
                      <th className="text-left py-2 text-sm font-medium text-gray-600">Quantidade</th>
                      <th className="text-left py-2 text-sm font-medium text-gray-600">Preço Unit.</th>
                      <th className="text-left py-2 text-sm font-medium text-gray-600">NCM</th>
                      <th className="text-left py-2 text-sm font-medium text-gray-600">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedido.products.map((product: any, index: number) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-3 text-sm text-gray-900">{product.name}</td>
                        <td className="py-3 text-sm text-gray-600">{product.quantity}</td>
                        <td className="py-3 text-sm text-gray-600">
                          {new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format(product.unitPrice)}
                        </td>
                        <td className="py-3 text-sm text-gray-600">{product.ncm}</td>
                        <td className="py-3 text-sm font-medium text-gray-900">
                          {new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format(product.quantity * product.unitPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        )}

        {/* Timeline */}
        <Card className="mb-8">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Histórico do Pedido</h3>
            <div className="space-y-4">
              {pedido.timeline.map((event: any, index: number) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    event.type === 'info' ? 'bg-blue-100 text-blue-600' :
                    event.type === 'success' ? 'bg-green-100 text-green-600' :
                    event.type === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-red-100 text-red-600'
                  }`}>
                    <i className={`text-sm ${
                      event.type === 'info' ? 'ri-information-line' :
                      event.type === 'success' ? 'ri-check-line' :
                      event.type === 'warning' ? 'ri-alert-line' :
                      'ri-close-line'
                    }`}></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{event.status}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(event.date).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Rodapé */}
        <div className="text-center py-8">
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="ri-shield-check-line text-blue-600 text-lg"></i>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Visualização Segura</h4>
                <p className="text-sm text-gray-600">Este pedido foi compartilhado de forma segura</p>
              </div>
            </div>
            
            <div className="text-xs text-gray-500 space-y-1">
              <p>Compartilhado em: {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}</p>
              <p>Para mais informações, entre em contato com {pedido.consultant}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}