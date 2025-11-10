
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase-client';
import KanbanBoard from './KanbanBoard';
import RequestModal from './RequestModal';
import { Button } from '@/components/ui/Button';

interface SourcingRequest {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  quantity: number;
  target_price_usd?: number;
  created_at: string;
  updated_at: string;
  created_by: string;
  assigned_to?: string;
  due_date?: string;
  profiles?: {
    full_name?: string;
    email?: string;
    company?: string;
  };
  rfq_items?: Array<{
    id: string;
    product_name: string;
    description: string;
    quantity: number;
    target_price_usd?: number;
    supplier_url?: string;
    comments?: string;
  }>;
  sourcing_attachment?: Array<{
    id: string;
    file_name: string;
    file_url: string;
    file_size: number;
    mime: string;
  }>;
}

interface AdminRequestsContentProps {
  selectedClient?: string;
}

export default function AdminRequestsContent({ selectedClient }: AdminRequestsContentProps) {
  const [requests, setRequests] = useState<SourcingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<SourcingRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    search: '',
    assignedTo: ''
  });

  // Refs para controle de estado e evitar loops
  const loadingRef = useRef(false);
  const mountedRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Função de carregamento otimizada sem loops
  const loadRequests = useCallback(async () => {
    // Evitar múltiplas chamadas simultâneas
    if (loadingRef.current) return;
    
    try {
      loadingRef.current = true;
      setLoading(true);
      setError(null);

      // Cancelar requisição anterior se existir
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      abortControllerRef.current = new AbortController();

      // Query otimizada com relacionamento correto
      let query = supabase
        .from('sourcing_requests')
        .select(`
          id,
          title,
          description,
          status,
          priority,
          quantity,
          target_price_usd,
          created_at,
          updated_at,
          created_by,
          assigned_to,
          due_date,
          profiles!sourcing_requests_created_by_fkey (
            full_name,
            email,
            company
          ),
          sourcing_attachment (
            id,
            file_name,
            file_url,
            file_size,
            mime
          )
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      // Filtrar por cliente se selecionado
      if (selectedClient && selectedClient !== '') {
        query = query.eq('created_by', selectedClient);
      }

      const { data: sourcingData, error: sourcingError } = await query
        .abortSignal(abortControllerRef.current.signal);

      if (sourcingError) {
        // Se erro de relacionamento, tentar query simplificada
        if (sourcingError.message.includes('relationship')) {
          console.warn('Erro de relacionamento, tentando query simplificada:', sourcingError.message);
          
          const { data: simpleData, error: simpleError } = await supabase
            .from('sourcing_requests')
            .select(`
              id,
              title,
              description,
              status,
              priority,
              quantity,
              target_price_usd,
              created_at,
              updated_at,
              created_by,
              assigned_to,
              due_date
            `)
            .order('created_at', { ascending: false })
            .limit(100)
            .abortSignal(abortControllerRef.current.signal);

          if (simpleError) {
            throw new Error(`Erro ao carregar solicitações: ${simpleError.message}`);
          }

          // Carregar profiles separadamente
          if (simpleData && simpleData.length > 0) {
            const userIds = [...new Set(simpleData.map(r => r.created_by))];
            const { data: profilesData } = await supabase
              .from('profiles')
              .select('id, full_name, email, company')
              .in('id', userIds)
              .abortSignal(abortControllerRef.current.signal);

            // Mapear profiles para requests
            const profilesMap = new Map();
            if (profilesData) {
              profilesData.forEach(profile => {
                profilesMap.set(profile.id, profile);
              });
            }

            const processedData = simpleData.map(request => ({
              ...request,
              profiles: profilesMap.get(request.created_by) || null,
              rfq_items: [],
              sourcing_attachment: []
            }));

            if (mountedRef.current) {
              setRequests(processedData);
              console.log('Solicitações carregadas (modo simplificado):', processedData.length);
            }
            return;
          }
        } else {
          throw new Error(`Erro ao carregar solicitações: ${sourcingError.message}`);
        }
      }

      if (!mountedRef.current) return;

      // Processar dados sem loops aninhados
      const processedRequests = (sourcingData || []).map(request => ({
        ...request,
        rfq_items: [] // Inicializar vazio para evitar loops
      }));

      // Carregar RFQ items em lote separado se necessário
      if (processedRequests.length > 0) {
        try {
          const requestIds = processedRequests.map(r => r.created_by);
          const { data: rfqData } = await supabase
            .from('rfqs')
            .select(`
              user_id,
              title,
              rfq_items (
                id,
                product_name,
                description,
                quantity,
                target_price_usd,
                supplier_url,
                comments
              )
            `)
            .in('user_id', requestIds)
            .order('created_at', { ascending: false })
            .limit(50)
            .abortSignal(abortControllerRef.current.signal);

          if (rfqData && mountedRef.current) {
            // Mapear RFQ items para requests correspondentes
            const rfqMap = new Map();
            rfqData.forEach(rfq => {
              const key = `${rfq.user_id}_${rfq.title}`;
              if (!rfqMap.has(key)) {
                rfqMap.set(key, rfq.rfq_items || []);
              }
            });

            // Atualizar requests com RFQ items
            processedRequests.forEach(request => {
              const key = `${request.created_by}_${request.title}`;
              request.rfq_items = rfqMap.get(key) || [];
            });
          }
        } catch (rfqError) {
          console.warn('Erro ao carregar RFQ items:', rfqError);
          // Continuar sem RFQ items em caso de erro
        }
      }

      if (mountedRef.current) {
        setRequests(processedRequests);
        console.log('Solicitações carregadas:', processedRequests.length);
      }

    } catch (err) {
      console.error('Erro ao carregar solicitações:', err);
      if (mountedRef.current && !abortControllerRef.current?.signal.aborted) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar solicitações');
      }
    } finally {
      loadingRef.current = false;
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [selectedClient]);

  // Função de atualização de status otimizada
  const handleStatusUpdate = useCallback(async (requestId: string, newStatus: string, comments?: string) => {
    try {
      // Atualizar status da solicitação
      const { error: updateError } = await supabase
        .from('sourcing_requests')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId);

      if (updateError) {
        throw new Error(`Erro ao atualizar status: ${updateError.message}`);
      }

      // Encontrar a solicitação para obter informações do usuário
      const request = requests.find(r => r.id === requestId);
      if (request) {
        // Criar notificação para o cliente
        const statusLabels = {
          pending: 'Pendente',
          in_progress: 'Em Andamento',
          completed: 'Concluída',
          cancelled: 'Cancelada'
        };

        try {
          await supabase
            .from('notifications')
            .insert({
              user_id: request.created_by,
              title: 'Status da Solicitação Atualizado',
              message: `Sua solicitação "${request.title}" foi atualizada para: ${statusLabels[newStatus as keyof typeof statusLabels]}${comments ? `. Comentários: ${comments}` : ''}`,
              type: 'sourcing_update',
              data: {
                request_id: requestId,
                old_status: request.status,
                new_status: newStatus,
                comments: comments
              },
              created_at: new Date().toISOString()
            });
        } catch (notifError) {
          console.warn('Erro ao criar notificação:', notifError);
        }
      }

      // Atualizar estado local sem recarregar tudo
      setRequests(prev => prev.map(req => 
        req.id === requestId 
          ? { ...req, status: newStatus as any, updated_at: new Date().toISOString() }
          : req
      ));
      
      // Fechar modal
      setIsModalOpen(false);
      setSelectedRequest(null);

    } catch (err) {
      console.error('Erro ao atualizar status:', err);
      alert(err instanceof Error ? err.message : 'Erro ao atualizar status');
    }
  }, [requests]);

  // Handlers memoizados
  const handleRequestClick = useCallback((request: SourcingRequest) => {
    setSelectedRequest(request);
    setIsModalOpen(true);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({ status: '', priority: '', search: '', assignedTo: '' });
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedRequest(null);
  }, []);

  // Effect otimizado
  useEffect(() => {
    mountedRef.current = true;
    loadRequests();
    
    // Listener para filtros externos
    const handleFilterEvent = (event: CustomEvent) => {
      if (event.detail?.status) {
        setFilters(prev => ({ ...prev, status: event.detail.status }));
      }
    };

    window.addEventListener('filterRequests', handleFilterEvent as EventListener);
    
    return () => {
      mountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      window.removeEventListener('filterRequests', handleFilterEvent as EventListener);
    };
  }, [loadRequests]);

  // Filtros otimizados sem loops aninhados
  const filteredRequests = requests.filter(request => {
    if (filters.status && request.status !== filters.status) return false;
    if (filters.priority && request.priority !== filters.priority) return false;
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesTitle = request.title.toLowerCase().includes(searchLower);
      const matchesDescription = request.description.toLowerCase().includes(searchLower);
      const matchesName = request.profiles?.full_name?.toLowerCase().includes(searchLower);
      const matchesCompany = request.profiles?.company?.toLowerCase().includes(searchLower);
      
      if (!matchesTitle && !matchesDescription && !matchesName && !matchesCompany) {
        return false;
      }
    }
    
    return true;
  });

  // Funções de estilo memoizadas
  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }, []);

  const getStatusLabel = useCallback((status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'in_progress': return 'Em Andamento';
      case 'completed': return 'Concluída';
      case 'cancelled': return 'Cancelada';
      default: return status;
    }
  }, []);

  const getPriorityColor = useCallback((priority: string) => {
    switch (priority) {
      case 'low': return 'bg-gray-100 text-gray-800';
      case 'medium': return 'bg-blue-100 text-blue-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'urgent': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }, []);

  const getPriorityLabel = useCallback((priority: string) => {
    switch (priority) {
      case 'low': return 'Baixa';
      case 'medium': return 'Média';
      case 'high': return 'Alta';
      case 'urgent': return 'Urgente';
      default: return priority;
    }
  }, []);

  // Calcular estatísticas de forma otimizada
  const stats = {
    pending: requests.filter(r => r.status === 'pending').length,
    in_progress: requests.filter(r => r.status === 'in_progress').length,
    completed: requests.filter(r => r.status === 'completed').length,
    total: requests.length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando solicitações...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">
          <i className="ri-error-warning-line text-4xl"></i>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Erro ao carregar dados</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <Button onClick={loadRequests}>
          <i className="ri-refresh-line mr-2"></i>
          Tentar Novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Solicitações de Sourcing</h1>
          <p className="text-gray-600">Gerencie todas as solicitações de sourcing dos clientes</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                viewMode === 'kanban'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-layout-column-line mr-2"></i>
              Kanban
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-table-line mr-2"></i>
              Tabela
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              placeholder="Título, descrição, cliente..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm pr-8"
            >
              <option value="">Todos os status</option>
              <option value="pending">Pendente</option>
              <option value="in_progress">Em Andamento</option>
              <option value="completed">Concluída</option>
              <option value="cancelled">Cancelada</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prioridade</label>
            <select
              value={filters.priority}
              onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm pr-8"
            >
              <option value="">Todas as prioridades</option>
              <option value="low">Baixa</option>
              <option value="medium">Média</option>
              <option value="high">Alta</option>
              <option value="urgent">Urgente</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={resetFilters}
              className="w-full whitespace-nowrap"
            >
              <i className="ri-filter-off-line mr-2"></i>
              Limpar Filtros
            </Button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <i className="ri-time-line text-yellow-600 text-xl"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Pendentes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <i className="ri-play-circle-line text-blue-600 text-xl"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Em Andamento</p>
              <p className="text-2xl font-bold text-gray-900">{stats.in_progress}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <i className="ri-check-circle-line text-green-600 text-xl"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Concluídas</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-gray-100 rounded-lg">
              <i className="ri-file-list-line text-gray-600 text-xl"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'kanban' ? (
        <KanbanBoard
          requests={filteredRequests}
          onRequestClick={handleRequestClick}
          onStatusUpdate={handleStatusUpdate}
        />
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Solicitação
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Prioridade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{request.title}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">
                          {request.description}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {request.profiles?.full_name || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {request.profiles?.company || request.profiles?.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(request.status)}`}>
                        {getStatusLabel(request.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(request.priority || 'medium')}`}>
                        {getPriorityLabel(request.priority || 'medium')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {request.target_price_usd ? `$${request.target_price_usd.toLocaleString()}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(request.created_at).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleRequestClick(request)}
                        className="text-blue-600 hover:text-blue-900 mr-3 cursor-pointer"
                      >
                        Ver Detalhes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredRequests.length === 0 && !loading && (
        <div className="text-center py-12">
          <i className="ri-file-list-line text-4xl text-gray-400 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma solicitação encontrada</h3>
          <p className="text-gray-600">
            {filters.search || filters.status || filters.priority
              ? 'Tente ajustar os filtros para ver mais resultados'
              : 'As solicitações de sourcing aparecerão aqui quando os clientes criarem novas solicitações'
            }
          </p>
        </div>
      )}

      {/* Request Modal */}
      <RequestModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        request={selectedRequest}
        onStatusUpdate={handleStatusUpdate}
      />
    </div>
  );
}
