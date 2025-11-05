
'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-client';
import Link from 'next/link';

interface SourcingRequest {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'quoted' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date: string;
  created_at: string;
  user_id: string;
  quantity: number;
  target_price: number;
  profiles: { full_name: string; email: string } | null;
  sourcing_assignment: { consultor_id: string; assigned_at: string }[] | null;
}

export default function AdminSourcing(){
  const [rows, setRows] = useState<SourcingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<SourcingRequest | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [consultors, setConsultors] = useState<any[]>([]);

  useEffect(() => {
    loadRequests();
    loadConsultors();
  }, []);

  const loadRequests = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('sourcing_request')
      .select(`
        *,
        profiles:user_id(full_name, email),
        sourcing_assignment(consultor_id, assigned_at)
      `)
      .order('created_at', { ascending: false });
    
    if (!error) setRows(data || []);
    setLoading(false);
  };

  const loadConsultors = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('role', 'consultor');
    setConsultors(data || []);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      assigned: 'bg-blue-100 text-blue-800', 
      in_progress: 'bg-purple-100 text-purple-800',
      quoted: 'bg-orange-100 text-orange-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const styles = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[priority as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {priority.charAt(0).toUpperCase() + priority.slice(1)}
      </span>
    );
  };

  const getSLABadge = (dueDate: string) => {
    if (!dueDate) return <span className="text-gray-400 text-xs">Sem prazo</span>;
    
    const today = new Date().toISOString().slice(0, 10);
    const due = new Date(dueDate);
    const todayDate = new Date(today);
    const diffDays = Math.ceil((due.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return <span className="px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium">Vencido ({Math.abs(diffDays)}d)</span>;
    if (diffDays === 0) return <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium">Vence hoje</span>;
    if (diffDays <= 2) return <span className="px-2 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-medium">{diffDays}d restantes</span>;
    return <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">{diffDays}d restantes</span>;
  };

  const assignToConsultor = async (requestId: string, consultorId: string) => {
    const { error } = await supabase
      .from('sourcing_assignment')
      .insert({ request_id: requestId, consultor_id: consultorId });
    
    if (!error) {
      await supabase
        .from('sourcing_request')
        .update({ status: 'assigned' })
        .eq('id', requestId);
      
      loadRequests();
      setShowAssignModal(false);
      setSelectedRequest(null);
    }
  };

  const updateStatus = async (requestId: string, newStatus: string) => {
    const { error } = await supabase
      .from('sourcing_request')
      .update({ status: newStatus })
      .eq('id', requestId);
    
    if (!error) loadRequests();
  };

  const filteredRows = rows.filter(row => {
    const matchesStatus = filterStatus === 'all' || row.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || row.priority === filterPriority;
    const matchesSearch = searchTerm === '' || 
      row.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.profiles?.full_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesPriority && matchesSearch;
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-40 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gerenciamento de Sourcing</h1>
          <p className="text-gray-600 mt-1">Administre todas as solicitações de sourcing</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{filteredRows.length} solicitações</span>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg border p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Buscar por título, descrição ou cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-8"
          >
            <option value="all">Todos os Status</option>
            <option value="pending">Pendente</option>
            <option value="assigned">Atribuído</option>
            <option value="in_progress">Em Progresso</option>
            <option value="quoted">Cotado</option>
            <option value="completed">Concluído</option>
            <option value="cancelled">Cancelado</option>
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-8"
          >
            <option value="all">Todas as Prioridades</option>
            <option value="low">Baixa</option>
            <option value="medium">Média</option>
            <option value="high">Alta</option>
            <option value="urgent">Urgente</option>
          </select>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Solicitação
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Prioridade
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SLA
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Detalhes
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div>
                      <div className="font-medium text-gray-900">{row.title}</div>
                      <div className="text-sm text-gray-500 truncate max-w-xs">
                        {row.description}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        ID: {row.id.slice(0, 8)}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div>
                      <div className="font-medium text-gray-900">
                        {row.profiles?.full_name || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {row.profiles?.email || 'N/A'}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {getStatusBadge(row.status)}
                  </td>
                  <td className="px-4 py-4">
                    {getPriorityBadge(row.priority || 'medium')}
                  </td>
                  <td className="px-4 py-4">
                    {getSLABadge(row.due_date)}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-500">
                    <div>Qtd: {row.quantity || 'N/A'}</div>
                    <div>Preço: ${row.target_price || 'N/A'}</div>
                    <div className="text-xs">
                      {new Date(row.created_at).toLocaleDateString('pt-BR')}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      {row.status === 'pending' && (
                        <button
                          onClick={() => {
                            setSelectedRequest(row);
                            setShowAssignModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Atribuir
                        </button>
                      )}
                      <select
                        value={row.status}
                        onChange={(e) => updateStatus(row.id, e.target.value)}
                        className="text-xs border border-gray-300 rounded px-2 py-1 pr-6"
                      >
                        <option value="pending">Pendente</option>
                        <option value="assigned">Atribuído</option>
                        <option value="in_progress">Em Progresso</option>
                        <option value="quoted">Cotado</option>
                        <option value="completed">Concluído</option>
                        <option value="cancelled">Cancelado</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredRows.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <i className="ri-search-line text-4xl"></i>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma solicitação encontrada
            </h3>
            <p className="text-gray-500">
              Tente ajustar os filtros para ver mais resultados
            </p>
          </div>
        )}
      </div>

      {/* Modal de Atribuição */}
      {showAssignModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">
              Atribuir Solicitação: {selectedRequest.title}
            </h3>
            <div className="space-y-3">
              {consultors.map((consultor) => (
                <button
                  key={consultor.id}
                  onClick={() => assignToConsultor(selectedRequest.id, consultor.id)}
                  className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium">{consultor.full_name}</div>
                    <div className="text-sm text-gray-500">{consultor.email}</div>
                  </div>
                  <i className="ri-arrow-right-line text-gray-400"></i>
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedRequest(null);
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
