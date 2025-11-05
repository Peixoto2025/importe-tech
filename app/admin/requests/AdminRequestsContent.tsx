
'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-client';

type Req = {
  id: string;
  title: string;
  status: string;
  created_by: string | null;
  assigned_to: string | null;
  sla_due: string | null;
  created_at: string;
  description?: string;
  quantity?: number;
  target_price_usd?: number;
  supplier_url?: string;
};

type StatusColor = {
  [key: string]: string;
};

const statusColors: StatusColor = {
  novo: 'bg-yellow-100 text-yellow-800',
  pending: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function AdminRequestsContent({ selectedClient }: { selectedClient?: string }) {
  const [rows, setRows] = useState<Req[]>([]);
  const [me, setMe] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<Req | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const load = async () => {
    try {
      const s = await supabase.auth.getUser();
      setMe(s.data.user?.id);
      
      let query = supabase
        .from('sourcing_requests')
        .select('id,title,status,created_by,assigned_to,sla_due,created_at,description,quantity,target_price_usd,supplier_url')
        .order('created_at', { ascending: false });
      
      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }
      
      const { data } = await query;
      console.log('Admin carregou solicitações:', data?.length || 0);
      setRows(data || []);
    } catch (error) {
      console.error('Erro ao carregar solicitações:', error);
    }
  };

  const assignToMe = async (id: string) => {
    if (!me) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('sourcing_requests')
        .update({ 
          assigned_to: me, 
          status: 'in_progress',
          sla_due: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 dias
        })
        .eq('id', id);
      
      if (error) throw error;
      await load();
    } catch (error) {
      alert('Erro ao atribuir solicitação');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('sourcing_requests')
        .update({ status: newStatus })
        .eq('id', id);
      
      if (error) throw error;
      await load();
    } catch (error) {
      alert('Erro ao atualizar status');
    } finally {
      setLoading(false);
    }
  };

  const unassign = async (id: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('sourcing_requests')
        .update({ 
          assigned_to: null, 
          status: 'novo',
          sla_due: null 
        })
        .eq('id', id);
      
      if (error) throw error;
      await load();
    } catch (error) {
      alert('Erro ao desatribuir solicitação');
    } finally {
      setLoading(false);
    }
  };

  // Escutar eventos de filtro das ações rápidas
  useEffect(() => {
    const handleFilterEvent = (event: CustomEvent) => {
      const { status } = event.detail;
      setFilterStatus(status);
    };

    window.addEventListener('filterRequests', handleFilterEvent as EventListener);
    return () => {
      window.removeEventListener('filterRequests', handleFilterEvent as EventListener);
    };
  }, []);

  useEffect(() => {
    load();
  }, [filterStatus]);

  useEffect(() => {
    const ch = supabase
      .channel('admin_requests')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'sourcing_requests' },
        (payload) => {
          console.log('Admin recebeu nova solicitação:', payload);
          load();
          // Notificação discreta
          const notification = document.createElement('div');
          notification.textContent = 'Nova solicitação recebida!';
          notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 font-medium';
          document.body.appendChild(notification);
          setTimeout(() => notification.remove(), 4000);
        }
      )
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'sourcing_requests' },
        () => load()
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  const getStatusText = (status: string) => {
    const statusMap: { [key: string]: string } = {
      novo: 'Novo',
      pending: 'Pendente',
      in_progress: 'Em Andamento',
      completed: 'Concluído',
      cancelled: 'Cancelado'
    };
    return statusMap[status] || status;
  };

  const filteredRows = rows.filter(r => {
    if (filterStatus === 'all') return true;
    return r.status === filterStatus;
  });

  const myRequests = rows.filter(r => r.assigned_to === me);
  const unassignedRequests = rows.filter(r => !r.assigned_to || r.status === 'novo');
  const newRequests = rows.filter(r => r.status === 'novo');

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">
          Gerenciar Solicitações
        </h1>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            Total: <span className="font-semibold">{rows.length}</span> | 
            Novas: <span className="font-semibold text-yellow-600">{newRequests.length}</span> |
            Minhas: <span className="font-semibold text-blue-600">{myRequests.length}</span> | 
            Não atribuídas: <span className="font-semibold text-orange-600">{unassignedRequests.length}</span>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterStatus === 'all' 
              ? 'bg-gray-900 text-white' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Todas ({rows.length})
        </button>
        <button
          onClick={() => setFilterStatus('novo')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterStatus === 'novo' 
              ? 'bg-yellow-500 text-white' 
              : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
          }`}
        >
          Novas ({rows.filter(r => r.status === 'novo').length})
        </button>
        <button
          onClick={() => setFilterStatus('pending')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterStatus === 'pending' 
              ? 'bg-yellow-500 text-white' 
              : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
          }`}
        >
          Pendentes ({rows.filter(r => r.status === 'pending').length})
        </button>
        <button
          onClick={() => setFilterStatus('in_progress')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterStatus === 'in_progress' 
              ? 'bg-blue-500 text-white' 
              : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
          }`}
        >
          Em Andamento ({rows.filter(r => r.status === 'in_progress').length})
        </button>
        <button
          onClick={() => setFilterStatus('completed')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterStatus === 'completed' 
              ? 'bg-green-500 text-white' 
              : 'bg-green-100 text-green-800 hover:bg-green-200'
          }`}
        >
          Concluídas ({rows.filter(r => r.status === 'completed').length})
        </button>
      </div>

      {/* Lista de Solicitações */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        {filteredRows.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <i className="ri-inbox-line text-4xl mb-4 block text-gray-400"></i>
            <p className="text-lg font-medium mb-2">Nenhuma solicitação encontrada</p>
            <p className="text-sm">
              {filterStatus === 'all' 
                ? 'Não há solicitações para mostrar.' 
                : `Não há solicitações com status "${getStatusText(filterStatus)}".`
              }
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {filteredRows.map(r => (
              <div key={r.id} className={`p-4 hover:bg-gray-50 transition-colors ${r.status === 'novo' ? 'bg-yellow-50 border-l-4 border-yellow-400' : ''}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {r.title}
                      </h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[r.status] || 'bg-gray-100 text-gray-800'}`}>
                        {getStatusText(r.status)}
                      </span>
                      {r.status === 'novo' && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 animate-pulse">
                          NOVA!
                        </span>
                      )}
                      {r.assigned_to === me && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Atribuída a mim
                        </span>
                      )}
                    </div>
                    
                    {r.description && (
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {r.description}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                      <span>
                        <i className="ri-calendar-line mr-1"></i>
                        {new Date(r.created_at).toLocaleDateString('pt-BR')}
                      </span>
                      {r.quantity && (
                        <span>
                          <i className="ri-stack-line mr-1"></i>
                          Qtd: {r.quantity}
                        </span>
                      )}
                      {r.target_price_usd && (
                        <span>
                          <i className="ri-money-dollar-circle-line mr-1"></i>
                          Preço alvo: US$ {r.target_price_usd}
                        </span>
                      )}
                      {r.sla_due && (
                        <span className={`${new Date(r.sla_due) < new Date() ? 'text-red-600 font-medium' : ''}`}>
                          <i className="ri-alarm-line mr-1"></i>
                          SLA: {new Date(r.sla_due).toLocaleDateString('pt-BR')}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => setSelectedRequest(r)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      title="Ver detalhes"
                    >
                      <i className="ri-eye-line"></i>
                    </button>
                    
                    {(!r.assigned_to || r.status === 'novo') && (
                      <button
                        onClick={() => assignToMe(r.id)}
                        disabled={loading}
                        className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 whitespace-nowrap"
                      >
                        Atribuir a mim
                      </button>
                    )}
                    
                    {r.assigned_to === me && r.status !== 'novo' && (
                      <>
                        <select
                          value={r.status}
                          onChange={(e) => updateStatus(r.id, e.target.value)}
                          className="text-sm border rounded-lg px-2 py-1"
                          disabled={loading}
                        >
                          <option value="novo">Novo</option>
                          <option value="pending">Pendente</option>
                          <option value="in_progress">Em Andamento</option>
                          <option value="completed">Concluído</option>
                          <option value="cancelled">Cancelado</option>
                        </select>
                        
                        <button
                          onClick={() => unassign(r.id)}
                          disabled={loading}
                          className="px-3 py-1.5 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 whitespace-nowrap"
                          title="Desatribuir"
                        >
                          Desatribuir
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de Detalhes */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">
                  Detalhes da Solicitação
                </h2>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Título
                  </label>
                  <p className="text-gray-900">{selectedRequest.title}</p>
                </div>
                
                {selectedRequest.description && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Descrição
                    </label>
                    <p className="text-gray-900 whitespace-pre-wrap">
                      {selectedRequest.description}
                    </p>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  {selectedRequest.quantity && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantidade
                      </label>
                      <p className="text-gray-900">{selectedRequest.quantity}</p>
                    </div>
                  )}
                  
                  {selectedRequest.target_price_usd && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Preço Alvo (USD)
                      </label>
                      <p className="text-gray-900">US$ {selectedRequest.target_price_usd}</p>
                    </div>
                  )}
                </div>
                
                {selectedRequest.supplier_url && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      URL do Fornecedor
                    </label>
                    <a 
                      href={selectedRequest.supplier_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 break-all"
                    >
                      {selectedRequest.supplier_url}
                    </a>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${statusColors[selectedRequest.status] || 'bg-gray-100 text-gray-800'}`}>
                      {getStatusText(selectedRequest.status)}
                    </span>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Data de Criação
                    </label>
                    <p className="text-gray-900">
                      {new Date(selectedRequest.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                
                {selectedRequest.sla_due && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Data SLA
                    </label>
                    <p className={`${new Date(selectedRequest.sla_due) < new Date() ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                      {new Date(selectedRequest.sla_due).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Fechar
                </button>
                
                {(!selectedRequest.assigned_to || selectedRequest.status === 'novo') && (
                  <button
                    onClick={() => {
                      assignToMe(selectedRequest.id);
                      setSelectedRequest(null);
                    }}
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-7

                    transition-colors disabled:opacity-50"
                  >
                    Atribuir a mim
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
