
'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-client';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface SourcingRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  quantity: number;
  target_price_usd: number | null;
  created_at: string;
  updated_at: string;
  sla_due: string | null;
  plan: string | null;
  progress_percentage: number | null;
  assigned_consultant: string | null;
  last_activity: string | null;
  created_by: string;
  assigned_to: string | null;
  supplier_url: string | null;
  comments: string | null;
  rfq_items?: Array<{
    id: string;
    product_name: string;
    quantity: number;
    target_price_usd: number | null;
  }>;
}

interface RequestActivity {
  id: string;
  request_id: string;
  activity_type: string;
  description: string;
  created_at: string;
  user_name: string | null;
}

export default function SourcingRequestsPage() {
  const [requests, setRequests] = useState<SourcingRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<SourcingRequest | null>(null);
  const [activities, setActivities] = useState<RequestActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');

  const loadRequests = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('Usuário não autenticado');
        setLoading(false);
        return;
      }

      console.log('Carregando solicitações para usuário:', user.id);

      let query = supabase
        .from('sourcing_requests')
        .select(`
          *,
          rfq_items (
            id,
            product_name,
            quantity,
            target_price_usd
          )
        `)
        .eq('created_by', user.id)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erro detalhado ao carregar solicitações:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
      } else if (data) {
        console.log('Solicitações carregadas com sucesso:', data.length);
        console.log('Dados recebidos:', data);
        setRequests(data as SourcingRequest[]);
      } else {
        console.log('Nenhum dado retornado');
        setRequests([]);
      }
    } catch (error) {
      console.error('Erro de exceção ao carregar solicitações:', error);
      console.error('Stack trace:', (error as Error)?.stack);
    } finally {
      setLoading(false);
    }
  };

  const loadActivities = async (requestId: string) => {
    setActivitiesLoading(true);
    try {
      // Atividades simuladas - em implementação real viria de tabela dedicada
      const mockActivities: RequestActivity[] = [
        {
          id: '1',
          request_id: requestId,
          activity_type: 'created',
          description: 'Solicitação criada',
          created_at: new Date().toISOString(),
          user_name: 'Sistema'
        },
        {
          id: '2',
          request_id: requestId,
          activity_type: 'assigned',
          description: 'Atribuída ao consultor especialista',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          user_name: 'Ana Silva'
        },
        {
          id: '3',
          request_id: requestId,
          activity_type: 'progress',
          description: 'Iniciando pesquisa de fornecedores',
          created_at: new Date(Date.now() - 7200000).toISOString(),
          user_name: 'Ana Silva'
        }
      ];
      setActivities(mockActivities);
    } catch (error) {
      console.error('Erro ao carregar atividades:', error);
    } finally {
      setActivitiesLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [filter]);

  // Escutar mudanças em tempo real
  useEffect(() => {
    const channel = supabase
      .channel('client_requests')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'sourcing_requests' },
        () => loadRequests()
      )
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'sourcing_requests' },
        () => loadRequests()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'novo': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'novo': return 'Novo';
      case 'pending': return 'Pendente';
      case 'in_progress': return 'Em Andamento';
      case 'completed': return 'Concluído';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'novo': return 'ri-file-add-line';
      case 'pending': return 'ri-time-line';
      case 'in_progress': return 'ri-loader-4-line';
      case 'completed': return 'ri-check-line';
      case 'cancelled': return 'ri-close-line';
      default: return 'ri-file-line';
    }
  };

  const calculateDaysAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                <i className="ri-dashboard-line mr-3"></i>
                Painel de Acompanhamento
              </h1>
              <p className="text-gray-600">
                Acompanhe suas solicitações de sourcing em tempo real
              </p>
            </div>
            <Link href="/sourcing">
              <Button>
                <i className="ri-add-line mr-2"></i>
                Nova Solicitação
              </Button>
            </Link>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
            {[
              { key: 'all', label: 'Todas', icon: 'ri-file-list-line' },
              { key: 'novo', label: 'Novas', icon: 'ri-file-add-line' },
              { key: 'pending', label: 'Pendentes', icon: 'ri-time-line' },
              { key: 'in_progress', label: 'Em Andamento', icon: 'ri-loader-4-line' },
              { key: 'completed', label: 'Concluídas', icon: 'ri-check-line' }
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setFilter(item.key as any)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                  filter === item.key
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <i className={`${item.icon} mr-2`}></i>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Requests List */}
          <div className="lg:col-span-2">
            <Card>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Suas Solicitações ({requests.length})
                  </h2>
                </div>

                {loading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Carregando solicitações...</p>
                  </div>
                ) : requests.length > 0 ? (
                  <div className="space-y-4">
                    {requests.map((request) => (
                      <div
                        key={request.id}
                        className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                          selectedRequest?.id === request.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => {
                          setSelectedRequest(request);
                          loadActivities(request.id);
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="font-semibold text-gray-900">{request.title}</h3>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
                                <i className={`${getStatusIcon(request.status)} mr-1`}></i>
                                {getStatusLabel(request.status)}
                              </span>
                            </div>
                            
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{request.description}</p>
                            
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              {request.rfq_items && request.rfq_items.length > 0 && (
                                <span className="flex items-center">
                                  <i className="ri-shopping-bag-line mr-1"></i>
                                  {request.rfq_items.length} produto{request.rfq_items.length !== 1 ? 's' : ''}
                                </span>
                              )}
                              <span className="flex items-center">
                                <i className="ri-box-line mr-1"></i>
                                Qtd: {request.quantity?.toLocaleString() || 'N/A'}
                              </span>
                              {request.target_price_usd && (
                                <span className="flex items-center">
                                  <i className="ri-money-dollar-circle-line mr-1"></i>
                                  ${request.target_price_usd.toLocaleString()}
                                </span>
                              )}
                              <span className="flex items-center">
                                <i className="ri-calendar-line mr-1"></i>
                                {calculateDaysAgo(request.created_at)} dia{calculateDaysAgo(request.created_at) !== 1 ? 's' : ''} atrás
                              </span>
                            </div>

                            {/* Progress Bar */}
                            {request.status === 'in_progress' && (
                              <div className="mt-3">
                                <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                                  <span>Progresso</span>
                                  <span>{request.progress_percentage || 25}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-blue-600 h-2 rounded-full transition-all"
                                    style={{ width: `${request.progress_percentage || 25}%` }}
                                  ></div>
                                </div>
                              </div>
                            )}

                            {/* SLA Information */}
                            {request.sla_due && (
                              <div className="mt-2">
                                <span className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded">
                                  <i className="ri-alarm-line mr-1"></i>
                                  SLA: {new Date(request.sla_due).toLocaleDateString('pt-BR')}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          <div className="text-right">
                            <i className="ri-arrow-right-s-line text-gray-400 text-xl"></i>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <i className="ri-file-list-line text-4xl text-gray-300 mb-4"></i>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Nenhuma solicitação encontrada
                    </h3>
                    <p className="text-gray-600 mb-6">
                      {filter === 'all' 
                        ? 'Você ainda não criou nenhuma solicitação de sourcing'
                        : `Não há solicitações com status "${getStatusLabel(filter)}"`
                      }
                    </p>
                    <Link href="/sourcing">
                      <Button>
                        <i className="ri-add-line mr-2"></i>
                        Criar Primeira Solicitação
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Request Details Panel */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <div className="p-6">
                {selectedRequest ? (
                  <div className="space-y-6">
                    {/* Request Header */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">Detalhes da Solicitação</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedRequest.status)}`}>
                          <i className={`${getStatusIcon(selectedRequest.status)} mr-1`}></i>
                          {getStatusLabel(selectedRequest.status)}
                        </span>
                      </div>
                      <h4 className="font-medium text-gray-800 mb-2">{selectedRequest.title}</h4>
                      <p className="text-sm text-gray-600">{selectedRequest.description}</p>
                    </div>

                    {/* Request Info */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">ID da Solicitação:</span>
                        <span className="font-mono text-gray-900">#{selectedRequest.id.slice(-8)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Data de Criação:</span>
                        <span className="text-gray-900">{new Date(selectedRequest.created_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Quantidade Total:</span>
                        <span className="text-gray-900">{selectedRequest.quantity?.toLocaleString() || 'N/A'}</span>
                      </div>
                      {selectedRequest.target_price_usd && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Valor Estimado:</span>
                          <span className="text-gray-900 font-semibold">${selectedRequest.target_price_usd.toLocaleString()}</span>
                        </div>
                      )}
                      {selectedRequest.assigned_consultant && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Consultor:</span>
                          <span className="text-gray-900">{selectedRequest.assigned_consultant}</span>
                        </div>
                      )}
                    </div>

                    {/* Products */}
                    {selectedRequest.rfq_items && selectedRequest.rfq_items.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-3">
                          Produtos ({selectedRequest.rfq_items.length})
                        </h4>
                        <div className="space-y-2">
                          {selectedRequest.rfq_items.map((item, index) => (
                            <div key={item.id} className="p-3 bg-gray-50 rounded-lg">
                              <div className="text-sm font-medium text-gray-900 mb-1">
                                {index + 1}. {item.product_name}
                              </div>
                              <div className="flex items-center justify-between text-xs text-gray-600">
                                <span>Qtd: {item.quantity?.toLocaleString()}</span>
                                {item.target_price_usd && (
                                  <span>${item.target_price_usd.toLocaleString()}</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Activity Timeline */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 mb-3">
                        <i className="ri-time-line mr-1"></i>
                        Linha do Tempo
                      </h4>
                      {activitiesLoading ? (
                        <div className="text-center py-4">
                          <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {activities.map((activity, index) => (
                            <div key={activity.id} className="flex items-start space-x-3">
                              <div className={`w-2 h-2 rounded-full mt-2 ${
                                index === 0 ? 'bg-blue-500' : 'bg-gray-300'
                              }`}></div>
                              <div className="flex-1">
                                <p className="text-sm text-gray-900">{activity.description}</p>
                                <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                                  {activity.user_name && (
                                    <span>{activity.user_name}</span>
                                  )}
                                  <span>•</span>
                                  <span>{new Date(activity.created_at).toLocaleString('pt-BR')}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 border-t space-y-2">
                      <Button variant="outline" size="sm" className="w-full">
                        <i className="ri-message-line mr-2"></i>
                        Contatar Consultor
                      </Button>
                      <Button variant="outline" size="sm" className="w-full">
                        <i className="ri-download-line mr-2"></i>
                        Exportar Relatório
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <i className="ri-cursor-line text-4xl text-gray-300 mb-4"></i>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Selecione uma solicitação
                    </h3>
                    <p className="text-gray-600">
                      Clique em uma solicitação para ver os detalhes e acompanhar o progresso
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
