'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Cliente {
  id: string;
  company_name: string;
  cnpj: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'prospect' | 'suspended';
  plan: string;
  segment: string;
  assigned_manager: string;
  assigned_analyst: string;
  last_login: string;
  total_requests: number;
  completed_requests: number;
  city: string;
  state: string;
  created_at: string;
}

const mockClients: Cliente[] = [
  {
    id: '1',
    company_name: 'TechMobile Solutions Ltda',
    cnpj: '12.345.678/0001-90',
    email: 'contato@techmobile.com.br',
    phone: '(11) 99999-8888',
    status: 'active',
    plan: 'Professional',
    segment: 'Eletrônicos',
    assigned_manager: 'Ana Costa',
    assigned_analyst: 'Pedro Silva',
    last_login: '2024-01-22T14:30:00Z',
    total_requests: 47,
    completed_requests: 42,
    city: 'São Paulo',
    state: 'SP',
    created_at: '2023-03-15T10:00:00Z'
  },
  {
    id: '2',
    company_name: 'Global Import Corporation SA',
    cnpj: '98.765.432/0001-10',
    email: 'admin@globalimport.com.br',
    phone: '(21) 88888-7777',
    status: 'active',
    plan: 'Enterprise',
    segment: 'Automotivo',
    assigned_manager: 'Carlos Santos',
    assigned_analyst: 'Mariana Lima',
    last_login: '2024-01-22T16:45:00Z',
    total_requests: 128,
    completed_requests: 118,
    city: 'Rio de Janeiro',
    state: 'RJ',
    created_at: '2022-08-20T09:30:00Z'
  },
  {
    id: '3',
    company_name: 'Smart Devices Manufacturing Inc',
    cnpj: '11.222.333/0001-44',
    email: 'procurement@smartdevices.com',
    phone: '(11) 77777-6666',
    status: 'prospect',
    plan: 'Basic',
    segment: 'Tecnologia',
    assigned_manager: 'Ana Costa',
    assigned_analyst: null,
    last_login: '2024-01-20T09:15:00Z',
    total_requests: 8,
    completed_requests: 3,
    city: 'Campinas',
    state: 'SP',
    created_at: '2024-01-10T14:20:00Z'
  }
];

export default function ClientManagementPage() {
  const [clients, setClients] = useState<Cliente[]>(mockClients);
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);
  const [showClientPortal, setShowClientPortal] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.cnpj.includes(searchTerm) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || client.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleClientSelect = (client: Cliente) => {
    setSelectedClient(client);
    setShowClientPortal(true);
    setActiveTab('dashboard');
  };

  const clientFunctions = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: 'ri-dashboard-line',
      description: 'Visão geral das atividades do cliente',
      color: 'blue'
    },
    {
      id: 'calculadora',
      name: 'Calculadora de Viabilidade',
      icon: 'ri-calculator-line',
      description: 'Simular custos de importação',
      color: 'green'
    },
    {
      id: 'sourcing',
      name: 'Sourcing',
      icon: 'ri-search-line',
      description: 'Buscar e gerenciar fornecedores',
      color: 'purple'
    },
    {
      id: 'solicitacoes',
      name: 'Solicitações',
      icon: 'ri-file-list-line',
      description: 'Nova solicitação e histórico',
      color: 'orange'
    },
    {
      id: 'market-intelligence',
      name: 'Market Intelligence',
      icon: 'ri-line-chart-line',
      description: 'Análises de mercado e tendências',
      color: 'red'
    },
    {
      id: 'cambio',
      name: 'Câmbio',
      icon: 'ri-exchange-dollar-line',
      description: 'Cotações e operações cambiais',
      color: 'indigo'
    },
    {
      id: 'radar-control',
      name: 'Radar Control',
      icon: 'ri-radar-line',
      description: 'Controle de limites RADAR',
      color: 'pink'
    },
    {
      id: 'documentos',
      name: 'Documentos',
      icon: 'ri-file-text-line',
      description: 'Gestão documental',
      color: 'teal'
    },
    {
      id: 'financeiro',
      name: 'Financeiro',
      icon: 'ri-money-dollar-circle-line',
      description: 'Controle financeiro e pagamentos',
      color: 'emerald'
    },
    {
      id: 'configuracoes',
      name: 'Configurações',
      icon: 'ri-settings-line',
      description: 'Preferências do cliente',
      color: 'gray'
    }
  ];

  const getStatusConfig = (status: string) => {
    const configs = {
      active: { label: 'Ativo', color: 'bg-green-100 text-green-800' },
      inactive: { label: 'Inativo', color: 'bg-red-100 text-red-800' },
      prospect: { label: 'Prospect', color: 'bg-yellow-100 text-yellow-800' },
      suspended: { label: 'Suspenso', color: 'bg-gray-100 text-gray-800' }
    };
    return configs[status] || configs.active;
  };

  const renderClientFunction = (functionId: string) => {
    if (!selectedClient) return null;

    switch (functionId) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo do Cliente</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{selectedClient.total_requests}</div>
                  <div className="text-sm text-gray-600">Total de Solicitações</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{selectedClient.completed_requests}</div>
                  <div className="text-sm text-gray-600">Solicitações Concluídas</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {Math.round((selectedClient.completed_requests / selectedClient.total_requests) * 100)}%
                  </div>
                  <div className="text-sm text-gray-600">Taxa de Sucesso</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Atividades Recentes</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <i className="ri-file-text-line text-blue-600"></i>
                  <div className="flex-1">
                    <div className="text-sm font-medium">Nova solicitação criada</div>
                    <div className="text-xs text-gray-500">Há 2 horas</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <i className="ri-calculator-line text-green-600"></i>
                  <div className="flex-1">
                    <div className="text-sm font-medium">Calculadora de viabilidade utilizada</div>
                    <div className="text-xs text-gray-500">Há 4 horas</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <i className="ri-search-line text-purple-600"></i>
                  <div className="flex-1">
                    <div className="text-sm font-medium">Busca por fornecedores realizada</div>
                    <div className="text-xs text-gray-500">Ontem</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'calculadora':
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Calculadora de Viabilidade (Admin)</h3>
              <div className="flex space-x-2">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Nova Simulação
                </button>
                <Link
                  href="/calculadora-viabilidade"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Abrir Calculadora
                </Link>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Simulações Recentes</h4>
                <div className="space-y-3">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-sm font-medium">Componentes Eletrônicos</div>
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">Viável</span>
                    </div>
                    <div className="text-xs text-gray-500">NCM: 8504.40.40 • Valor: US$ 15,000</div>
                    <div className="text-xs text-gray-500">Margem: 23.5% • Criado em 20/01/2024</div>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-sm font-medium">Peças Automotivas</div>
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">Atenção</span>
                    </div>
                    <div className="text-xs text-gray-500">NCM: 8708.29.99 • Valor: US$ 25,000</div>
                    <div className="text-xs text-gray-500">Margem: 8.2% • Criado em 18/01/2024</div>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Controles Admin</h4>
                <div className="space-y-3">
                  <button className="w-full p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">Revisar Simulações</div>
                        <div className="text-xs text-gray-500">Validar cálculos e parâmetros</div>
                      </div>
                      <i className="ri-eye-line text-gray-400"></i>
                    </div>
                  </button>
                  <button className="w-full p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">Exportar Relatório</div>
                        <div className="text-xs text-gray-500">Gerar PDF com todas as simulações</div>
                      </div>
                      <i className="ri-download-line text-gray-400"></i>
                    </div>
                  </button>
                  <button className="w-full p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">Configurar Parâmetros</div>
                        <div className="text-xs text-gray-500">Ajustar taxas e custos padrão</div>
                      </div>
                      <i className="ri-settings-line text-gray-400"></i>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'sourcing':
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Sourcing (Admin)</h3>
              <div className="flex space-x-2">
                <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                  Nova RFQ
                </button>
                <Link
                  href="/sourcing"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Abrir Sourcing
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">RFQs Ativas</h4>
                <div className="space-y-3">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-sm font-medium">Sensores IoT</div>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Enviada</span>
                    </div>
                    <div className="text-xs text-gray-500 mb-2">3 fornecedores • 2 respostas recebidas</div>
                    <div className="text-xs text-gray-500">Criada em 19/01/2024</div>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-sm font-medium">Componentes LED</div>
                      <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">Aguardando</span>
                    </div>
                    <div className="text-xs text-gray-500 mb-2">5 fornecedores • 1 resposta recebida</div>
                    <div className="text-xs text-gray-500">Criada em 17/01/2024</div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Fornecedores Ativos</h4>
                <div className="space-y-3">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="text-sm font-medium mb-1">Shenzhen Electronics Co.</div>
                    <div className="text-xs text-gray-500">Rating: 4.8/5 • 15 transações</div>
                    <div className="text-xs text-green-600">Última resposta: Hoje</div>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="text-sm font-medium mb-1">Global Components Ltd.</div>
                    <div className="text-xs text-gray-500">Rating: 4.5/5 • 8 transações</div>
                    <div className="text-xs text-blue-600">Última resposta: Ontem</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'solicitacoes':
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Solicitações (Admin)</h3>
              <div className="flex space-x-2">
                <button className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
                  Nova Solicitação
                </button>
                <Link
                  href="/historico"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Ver Histórico
                </Link>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-600">12</div>
                  <div className="text-sm text-gray-600">Em Andamento</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-yellow-600">5</div>
                  <div className="text-sm text-gray-600">Aguardando Documentos</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600">28</div>
                  <div className="text-sm text-gray-600">Concluídas (mês)</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-red-600">2</div>
                  <div className="text-sm text-gray-600">SLA em Risco</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Solicitações Recentes</h4>
                <div className="space-y-3">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="text-sm font-medium">IMP-2024-156</div>
                        <div className="text-xs text-gray-500">Componentes Eletrônicos • US$ 18,500</div>
                      </div>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Em Cotação</span>
                    </div>
                    <div className="text-xs text-gray-500">Criada em 21/01/2024 • SLA: 2 dias restantes</div>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="text-sm font-medium">IMP-2024-155</div>
                        <div className="text-xs text-gray-500">Peças Industriais • US$ 32,100</div>
                      </div>
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">Documentação</span>
                    </div>
                    <div className="text-xs text-gray-500">Criada em 19/01/2024 • SLA: 1 dia restante</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="text-center py-12">
              <i className="ri-tools-line text-4xl text-gray-300 mb-4"></i>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {clientFunctions.find(f => f.id === functionId)?.name}
              </h3>
              <p className="text-gray-600 mb-6">
                Funcionalidade em desenvolvimento para controle administrativo
              </p>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Configurar Funcionalidade
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="p-6 space-y-6">
      {!showClientPortal ? (
        <>
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestão de Clientes</h1>
              <p className="text-gray-600 mt-1">
                Controle total sobre as funcionalidades de cada cliente
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                href="/admin/clients/new"
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
              >
                <i className="ri-add-line mr-2"></i>
                Novo Cliente
              </Link>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                <input
                  type="text"
                  placeholder="Buscar clientes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="all">Todos os status</option>
                <option value="active">Ativos</option>
                <option value="prospect">Prospects</option>
                <option value="inactive">Inativos</option>
                <option value="suspended">Suspensos</option>
              </select>
              
              <button className="px-4 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 rounded-lg font-medium">
                <i className="ri-filter-line mr-2"></i>
                Filtros Avançados
              </button>
            </div>
          </div>

          {/* Client List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClients.map(client => {
              const statusConfig = getStatusConfig(client.status);
              return (
                <div key={client.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{client.company_name}</h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusConfig.color}`}>
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">CNPJ: {client.cnpj}</p>
                      <p className="text-sm text-gray-600 mb-3">{client.city}, {client.state}</p>
                      
                      <div className="text-sm text-gray-500 mb-3">
                        <div>Email: {client.email}</div>
                        <div>Telefone: {client.phone}</div>
                        <div>Plano: {client.plan}</div>
                        <div>Manager: {client.assigned_manager}</div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-600">{client.total_requests}</div>
                        <div className="text-xs text-gray-500">Total Solicitações</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">
                          {Math.round((client.completed_requests / client.total_requests) * 100)}%
                        </div>
                        <div className="text-xs text-gray-500">Taxa Sucesso</div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleClientSelect(client)}
                        className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium"
                      >
                        <i className="ri-dashboard-line mr-2"></i>
                        Painel do Cliente
                      </button>
                      <Link
                        href={`/admin/clients/${client.id}`}
                        className="px-3 py-2 text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded-lg text-sm border border-gray-200"
                      >
                        <i className="ri-eye-line"></i>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Client Portal View */
        <div className="space-y-6">
          {/* Client Portal Header */}
          <div className="bg-gradient-to-r from-red-600 to-blue-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowClientPortal(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <i className="ri-arrow-left-line text-xl"></i>
                </button>
                <div>
                  <h1 className="text-2xl font-bold">
                    Painel Admin - {selectedClient?.company_name}
                  </h1>
                  <p className="text-red-100">
                    Controle total sobre as funcionalidades do cliente
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-red-100">Último acesso</div>
                <div className="font-semibold">
                  {selectedClient?.last_login ? new Date(selectedClient.last_login).toLocaleDateString('pt-BR') : 'N/A'}
                </div>
              </div>
            </div>
          </div>

          {/* Function Tabs */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="border-b border-gray-200">
              <div className="flex overflow-x-auto">
                {clientFunctions.map((func) => (
                  <button
                    key={func.id}
                    onClick={() => setActiveTab(func.id)}
                    className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                      activeTab === func.id
                        ? 'border-red-500 text-red-600 bg-red-50'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <i className={`${func.icon} text-lg`}></i>
                    <span>{func.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6">
              {renderClientFunction(activeTab)}
            </div>
          </div>

          {/* Admin Controls */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Controles Administrativos</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button className="p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50 group">
                <i className="ri-user-settings-line text-2xl text-blue-600 mb-2"></i>
                <div className="text-sm font-medium group-hover:text-blue-600">Configurar Permissões</div>
                <div className="text-xs text-gray-500">Definir acesso às funcionalidades</div>
              </button>
              <button className="p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50 group">
                <i className="ri-bar-chart-line text-2xl text-green-600 mb-2"></i>
                <div className="text-sm font-medium group-hover:text-green-600">Relatórios Detalhados</div>
                <div className="text-xs text-gray-500">Analytics completos do cliente</div>
              </button>
              <button className="p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50 group">
                <i className="ri-message-3-line text-2xl text-purple-600 mb-2"></i>
                <div className="text-sm font-medium group-hover:text-purple-600">Comunicação Direta</div>
                <div className="text-xs text-gray-500">Chat e notificações</div>
              </button>
              <button className="p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50 group">
                <i className="ri-shield-check-line text-2xl text-red-600 mb-2"></i>
                <div className="text-sm font-medium group-hover:text-red-600">Auditoria</div>
                <div className="text-xs text-gray-500">Log de atividades</div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}