
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// Mock data para clientes
const mockClients = [
  {
    id: '1',
    company_name: 'TechMobile Ltda',
    cnpj: '12.345.678/0001-90',
    email: 'contato@techmobile.com.br',
    phone: '(11) 99999-8888',
    status: 'active' as const,
    segment: 'Eletrônicos',
    size_category: 'medium' as const,
    assigned_manager: 'Ana Costa',
    assigned_analyst: 'Pedro Silva',
    last_import_date: '2024-01-15',
    total_requests: 12,
    completed_requests: 10,
    city: 'São Paulo',
    state: 'SP'
  },
  {
    id: '2',
    company_name: 'Global Import SA',
    cnpj: '98.765.432/0001-10',
    email: 'admin@globalimport.com.br',
    phone: '(21) 88888-7777',
    status: 'active' as const,
    segment: 'Automotivo',
    size_category: 'large' as const,
    assigned_manager: 'Carlos Santos',
    assigned_analyst: 'Mariana Lima',
    last_import_date: '2024-01-20',
    total_requests: 25,
    completed_requests: 22,
    city: 'Rio de Janeiro',
    state: 'RJ'
  },
  {
    id: '3',
    company_name: 'Smart Devices Inc',
    cnpj: '11.222.333/0001-44',
    email: 'procurement@smartdevices.com',
    phone: '(11) 77777-6666',
    status: 'prospect' as const,
    segment: 'Tecnologia',
    size_category: 'small' as const,
    assigned_manager: 'Ana Costa',
    assigned_analyst: null,
    last_import_date: null,
    total_requests: 3,
    completed_requests: 1,
    city: 'Campinas',
    state: 'SP'
  },
  {
    id: '4',
    company_name: 'Fashion Import Co',
    cnpj: '55.666.777/0001-88',
    email: 'info@fashionimport.com.br',
    phone: '(47) 66666-5555',
    status: 'inactive' as const,
    segment: 'Vestuário',
    size_category: 'medium' as const,
    assigned_manager: 'Carlos Santos',
    assigned_analyst: 'Ana Costa',
    last_import_date: '2023-11-30',
    total_requests: 8,
    completed_requests: 6,
    city: 'Blumenau',
    state: 'SC'
  }
];

const statusConfig = {
  active: { label: 'Ativo', color: 'bg-green-100 text-green-800' },
  inactive: { label: 'Inativo', color: 'bg-red-100 text-red-800' },
  prospect: { label: 'Prospect', color: 'bg-yellow-100 text-yellow-800' },
  suspended: { label: 'Suspenso', color: 'bg-gray-100 text-gray-800' }
};

const sizeConfig = {
  micro: { label: 'Micro', color: 'bg-blue-100 text-blue-800' },
  small: { label: 'Pequena', color: 'bg-cyan-100 text-cyan-800' },
  medium: { label: 'Média', color: 'bg-purple-100 text-purple-800' },
  large: { label: 'Grande', color: 'bg-orange-100 text-orange-800' }
};

const ClientCard = ({ client }: { client: any }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between mb-4">
      <div className="flex-1">
        <div className="flex items-center space-x-3 mb-2">
          <h3 className="text-lg font-semibold text-gray-900">{client.company_name}</h3>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusConfig[client.status].color}`}>
            {statusConfig[client.status].label}
          </span>
        </div>
        <p className="text-sm text-gray-600 mb-1">CNPJ: {client.cnpj}</p>
        <p className="text-sm text-gray-600 mb-3">{client.city}, {client.state}</p>
        
        <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
          <span className="flex items-center">
            <i className="ri-mail-line mr-1"></i>
            {client.email}
          </span>
          <span className="flex items-center">
            <i className="ri-phone-line mr-1"></i>
            {client.phone}
          </span>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${sizeConfig[client.size_category].color}`}>
          {sizeConfig[client.size_category].label}
        </span>
      </div>
    </div>

    <div className="border-t border-gray-100 pt-4">
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">Segmento</p>
          <p className="text-sm font-medium text-gray-900">{client.segment}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Última Importação</p>
          <p className="text-sm font-medium text-gray-900">
            {client.last_import_date ? new Date(client.last_import_date).toLocaleDateString('pt-BR') : 'N/A'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">Manager</p>
          <p className="text-sm font-medium text-gray-900">{client.assigned_manager}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Analista</p>
          <p className="text-sm font-medium text-gray-900">{client.assigned_analyst || 'Não atribuído'}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4 text-sm">
          <span className="text-gray-500">
            Solicitações: <strong className="text-gray-900">{client.total_requests}</strong>
          </span>
          <span className="text-gray-500">
            Concluídas: <strong className="text-green-600">{client.completed_requests}</strong>
          </span>
          <span className="text-gray-500">
            Taxa: <strong className="text-blue-600">{Math.round((client.completed_requests / client.total_requests) * 100)}%</strong>
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Link
            href={`/admin/clients/${client.id}`}
            className="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors font-medium"
          >
            Ver Detalhes
          </Link>
          <Link
            href={`/admin/clients/${client.id}/edit`}
            className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
          >
            Editar
          </Link>
        </div>
        
        <div className="flex items-center space-x-1">
          <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
            <i className="ri-message-3-line text-sm"></i>
          </button>
          <button className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors">
            <i className="ri-phone-line text-sm"></i>
          </button>
          <button className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
            <i className="ri-more-2-line text-sm"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default function ClientsPage() {
  const [clients, setClients] = useState(mockClients);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [segmentFilter, setSegmentFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [showQuickAccess, setShowQuickAccess] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);

  useEffect(() => {
    // Simular carregamento
    setTimeout(() => setLoading(false), 1000);
  }, []);

  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.cnpj.includes(searchTerm) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || client.status === statusFilter;
    const matchesSegment = segmentFilter === 'all' || client.segment === segmentFilter;
    
    return matchesSearch && matchesStatus && matchesSegment;
  });

  const segments = [...new Set(clients.map(client => client.segment))];

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="h-6 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestão de Clientes</h1>
          <p className="text-gray-600 mt-1">
            {filteredClients.length} de {clients.length} clientes
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-white rounded-lg border border-gray-200 p-1">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'cards' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <i className="ri-layout-grid-line"></i>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'table' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <i className="ri-layout-row-line"></i>
            </button>
          </div>
          
          <Link
            href="/admin/clients/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <i className="ri-add-line mr-2"></i>
            Novo Cliente
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todos os status</option>
            <option value="active">Ativos</option>
            <option value="prospect">Prospects</option>
            <option value="inactive">Inativos</option>
            <option value="suspended">Suspensos</option>
          </select>
          
          <select
            value={segmentFilter}
            onChange={(e) => setSegmentFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todos os segmentos</option>
            {segments.map(segment => (
              <option key={segment} value={segment}>{segment}</option>
            ))}
          </select>
          
          <button className="px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors font-medium">
            <i className="ri-filter-line mr-2"></i>
            Filtros Avançados
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-user-check-line text-green-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Clientes Ativos</p>
              <p className="text-xl font-bold text-gray-900">
                {clients.filter(c => c.status === 'active').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-user-star-line text-yellow-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Prospects</p>
              <p className="text-xl font-bold text-gray-900">
                {clients.filter(c => c.status === 'prospect').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-file-list-3-line text-blue-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Solicitações</p>
              <p className="text-xl font-bold text-gray-900">
                {clients.reduce((sum, c) => sum + c.total_requests, 0)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-check-double-line text-purple-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Taxa Conclusão</p>
              <p className="text-xl font-bold text-gray-900">
                {Math.round(
                  (clients.reduce((sum, c) => sum + c.completed_requests, 0) /
                   clients.reduce((sum, c) => sum + c.total_requests, 0)) * 100
                )}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Clients Grid/Table */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients.map(client => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Segmento
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Manager
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Solicitações
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredClients.map(client => (
                  <tr key={client.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {client.company_name}
                        </div>
                        <div className="text-sm text-gray-500">{client.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusConfig[client.status].color}`}>
                        {statusConfig[client.status].label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {client.segment}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {client.assigned_manager}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {client.completed_requests}/{client.total_requests}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <Link
                          href={`/admin/clients/${client.id}`}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Ver
                        </Link>
                        <Link
                          href={`/admin/clients/${client.id}/edit`}
                          className="text-gray-600 hover:text-gray-900"
                        >
                          Editar
                        </Link>
                        <button 
                          onClick={() => {
                            setSelectedClient(client);
                            setShowQuickAccess(true);
                          }}
                          className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
                        >
                          <i className="ri-external-link-line mr-2"></i>Acesso Rápido
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredClients.length === 0 && (
        <div className="text-center py-12">
          <i className="ri-user-line text-4xl text-gray-300 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum cliente encontrado</h3>
          <p className="text-gray-600 mb-6">
            Tente ajustar os filtros ou criar um novo cliente.
          </p>
          <Link
            href="/admin/clients/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Criar Primeiro Cliente
          </Link>
        </div>
      )}

      {/* Quick Access Panel Modal */}
      {showQuickAccess && selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Painel Rápido - {selectedClient.name}</h2>
                  <p className="text-gray-600">Acesso direto às funcionalidades do cliente</p>
                </div>
                <button
                  onClick={() => setShowQuickAccess(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Funcionalidades Principais */}
                <div className="col-span-2">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Funcionalidades do Cliente</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Link 
                      href="/dashboard"
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center">
                        <i className="ri-dashboard-line text-blue-600 text-2xl mr-3 group-hover:scale-110 transition-transform"></i>
                        <div>
                          <h4 className="font-medium text-gray-900">Dashboard</h4>
                          <p className="text-sm text-gray-600">Visão geral</p>
                        </div>
                      </div>
                    </Link>

                    <Link 
                      href="/market-intelligence"
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center">
                        <i className="ri-line-chart-line text-green-600 text-2xl mr-3 group-hover:scale-110 transition-transform"></i>
                        <div>
                          <h4 className="font-medium text-gray-900">Market Intelligence</h4>
                          <p className="text-sm text-gray-600">Análises de mercado</p>
                        </div>
                      </div>
                    </Link>

                    <Link 
                      href="/calculadora-viabilidade"
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center">
                        <i className="ri-calculator-line text-purple-600 text-2xl mr-3 group-hover:scale-110 transition-transform"></i>
                        <div>
                          <h4 className="font-medium text-gray-900">Calculadora</h4>
                          <p className="text-sm text-gray-600">Viabilidade</p>
                        </div>
                      </div>
                    </Link>

                    <Link 
                      href="/sourcing"
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center">
                        <i className="ri-search-2-line text-orange-600 text-2xl mr-3 group-hover:scale-110 transition-transform"></i>
                        <div>
                          <h4 className="font-medium text-gray-900">Sourcing</h4>
                          <p className="text-sm text-gray-600">Fornecedores</p>
                        </div>
                      </div>
                    </Link>

                    <Link 
                      href="/radar-control"
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center">
                        <i className="ri-radar-line text-red-600 text-2xl mr-3 group-hover:scale-110 transition-transform"></i>
                        <div>
                          <h4 className="font-medium text-gray-900">Radar Control</h4>
                          <p className="text-sm text-gray-600">Monitoramento</p>
                        </div>
                      </div>
                    </Link>

                    <Link 
                      href="/cambio"
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center">
                        <i className="ri-exchange-line text-blue-600 text-2xl mr-3 group-hover:scale-110 transition-transform"></i>
                        <div>
                          <h4 className="font-medium text-gray-900">Câmbio</h4>
                          <p className="text-sm text-gray-600">Cotações</p>
                        </div>
                      </div>
                    </Link>

                    <Link 
                      href="/historico"
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center">
                        <i className="ri-history-line text-gray-600 text-2xl mr-3 group-hover:scale-110 transition-transform"></i>
                        <div>
                          <h4 className="font-medium text-gray-900">Histórico</h4>
                          <p className="text-sm text-gray-600">Solicitações</p>
                        </div>
                      </div>
                    </Link>

                    <Link 
                      href="/nova-solicitacao"
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center">
                        <i className="ri-add-circle-line text-green-600 text-2xl mr-3 group-hover:scale-110 transition-transform"></i>
                        <div>
                          <h4 className="font-medium text-gray-900">Nova Solicitação</h4>
                          <p className="text-sm text-gray-600">Criar pedido</p>
                        </div>
                      </div>
                    </Link>
                  </div>
                </div>

                {/* Informações do Cliente */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações</h3>
                  <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Dados do Cliente</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Plano:</span>
                          <span className="font-medium">{selectedClient.plan}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Status:</span>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            selectedClient.status === 'Ativo' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {selectedClient.status}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Desde:</span>
                          <span className="font-medium">{selectedClient.createdAt}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Analista:</span>
                          <span className="font-medium">{selectedClient.assignedAnalyst}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Estatísticas</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Solicitações:</span>
                          <span className="font-medium">247</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Concluídas:</span>
                          <span className="font-medium">231</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Taxa Sucesso:</span>
                          <span className="font-medium text-green-600">93.5%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Tempo Médio:</span>
                          <span className="font-medium">2.4 dias</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Ações Rápidas</h4>
                      <div className="space-y-2">
                        <button className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm whitespace-nowrap">
                          <i className="ri-phone-line mr-2"></i>Ligar para Cliente
                        </button>
                        <button 
                          onClick={() => window.open('https://api.whatsapp.com/send/?phone=8613481694048&text=Ol%C3%A1%21+Gostaria+de+falar+com+um+consultor+especializado+em+importa%C3%A7%C3%A3o.+Preciso+de+ajuda+com+meu+processo+de+importa%C3%A7%C3%A3o.&type=phone_number&app_absent=0', '_blank')}
                          className="w-full px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm whitespace-nowrap"
                        >
                          <i className="ri-customer-service-2-line mr-2"></i>Falar com Consultor
                        </button>
                        <button className="w-full px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm whitespace-nowrap">
                          <i className="ri-mail-line mr-2"></i>Enviar E-mail
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
