'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface ClientPermission {
  id: string;
  client_id: string;
  client_name: string;
  client_email: string;
  plan: 'básico' | 'premium' | 'enterprise';
  permissions: {
    dashboard: boolean;
    nova_solicitacao: boolean;
    historico: boolean;
    calculadora_viabilidade: boolean;
    cambio: boolean;
    market_intelligence: boolean;
    sourcing: boolean;
    radar_control: boolean;
    chat_ia: boolean;
    documents: boolean;
    reports: boolean;
    support: boolean;
  };
  custom_limits: {
    max_requests_month: number;
    max_documents: number;
    max_storage_gb: number;
    sla_hours: number;
  };
  status: 'ativo' | 'suspenso' | 'limitado';
  created_at: string;
  last_updated: string;
}

const SERVICES = [
  { key: 'dashboard', name: 'Dashboard', description: 'Visão geral e métricas' },
  { key: 'nova_solicitacao', name: 'Nova Solicitação', description: 'Criar pedidos de sourcing' },
  { key: 'historico', name: 'Histórico', description: 'Consultar solicitações anteriores' },
  { key: 'calculadora_viabilidade', name: 'Calculadora', description: 'Análise de viabilidade' },
  { key: 'cambio', name: 'Câmbio', description: 'Cotações e operações cambiais' },
  { key: 'market_intelligence', name: 'Market Intelligence', description: 'Análises de mercado' },
  { key: 'sourcing', name: 'Sourcing', description: 'Pesquisa de fornecedores' },
  { key: 'radar_control', name: 'Radar Control', description: 'Monitoramento de preços' },
  { key: 'chat_ia', name: 'Chat IA', description: 'Assistente inteligente' },
  { key: 'documents', name: 'Documentos', description: 'Central de documentos' },
  { key: 'reports', name: 'Relatórios', description: 'Relatórios avançados' },
  { key: 'support', name: 'Suporte', description: 'Atendimento especializado' }
];

const PLAN_TEMPLATES = {
  básico: {
    dashboard: true,
    nova_solicitacao: true,
    historico: true,
    calculadora_viabilidade: true,
    cambio: false,
    market_intelligence: false,
    sourcing: false,
    radar_control: false,
    chat_ia: false,
    documents: true,
    reports: false,
    support: false
  },
  premium: {
    dashboard: true,
    nova_solicitacao: true,
    historico: true,
    calculadora_viabilidade: true,
    cambio: true,
    market_intelligence: true,
    sourcing: true,
    radar_control: false,
    chat_ia: true,
    documents: true,
    reports: true,
    support: true
  },
  enterprise: {
    dashboard: true,
    nova_solicitacao: true,
    historico: true,
    calculadora_viabilidade: true,
    cambio: true,
    market_intelligence: true,
    sourcing: true,
    radar_control: true,
    chat_ia: true,
    documents: true,
    reports: true,
    support: true
  }
};

export default function ClientPermissionsPage() {
  const [selectedClient, setSelectedClient] = useState<ClientPermission | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlan, setFilterPlan] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Mock data - substituir por dados reais do Supabase
  const [clientPermissions, setClientPermissions] = useState<ClientPermission[]>([
    {
      id: '1',
      client_id: 'client_1',
      client_name: 'Empresa ABC Ltda',
      client_email: 'contato@empresaabc.com',
      plan: 'premium',
      permissions: PLAN_TEMPLATES.premium,
      custom_limits: {
        max_requests_month: 50,
        max_documents: 100,
        max_storage_gb: 5,
        sla_hours: 24
      },
      status: 'ativo',
      created_at: '2024-01-15',
      last_updated: '2024-01-20'
    },
    {
      id: '2',
      client_id: 'client_2',
      client_name: 'Importadora XYZ',
      client_email: 'admin@importadoraxyz.com',
      plan: 'enterprise',
      permissions: {
        ...PLAN_TEMPLATES.enterprise,
        radar_control: false // Customizado
      },
      custom_limits: {
        max_requests_month: 200,
        max_documents: 500,
        max_storage_gb: 20,
        sla_hours: 12
      },
      status: 'ativo',
      created_at: '2024-01-10',
      last_updated: '2024-01-25'
    },
    {
      id: '3',
      client_id: 'client_3',
      client_name: 'Comércio Global',
      client_email: 'sistema@comercioglobal.com',
      plan: 'básico',
      permissions: {
        ...PLAN_TEMPLATES.básico,
        chat_ia: true // Liberado especialmente
      },
      custom_limits: {
        max_requests_month: 10,
        max_documents: 25,
        max_storage_gb: 1,
        sla_hours: 72
      },
      status: 'limitado',
      created_at: '2024-02-01',
      last_updated: '2024-02-05'
    }
  ]);

  const filteredClients = clientPermissions.filter(client => {
    const matchesSearch = client.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.client_email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlan = !filterPlan || client.plan === filterPlan;
    const matchesStatus = !filterStatus || client.status === filterStatus;
    
    return matchesSearch && matchesPlan && matchesStatus;
  });

  const updateClientPermissions = (clientId: string, permissions: any) => {
    setClientPermissions(prev => 
      prev.map(client => 
        client.id === clientId 
          ? { ...client, permissions, last_updated: new Date().toISOString().split('T')[0] }
          : client
      )
    );
  };

  const updateClientLimits = (clientId: string, limits: any) => {
    setClientPermissions(prev => 
      prev.map(client => 
        client.id === clientId 
          ? { ...client, custom_limits: limits, last_updated: new Date().toISOString().split('T')[0] }
          : client
      )
    );
  };

  const applyPlanTemplate = (clientId: string, plan: keyof typeof PLAN_TEMPLATES) => {
    const template = PLAN_TEMPLATES[plan];
    updateClientPermissions(clientId, template);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ativo': return 'text-green-600 bg-green-100';
      case 'suspenso': return 'text-red-600 bg-red-100';
      case 'limitado': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'básico': return 'text-blue-600 bg-blue-100';
      case 'premium': return 'text-purple-600 bg-purple-100';
      case 'enterprise': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const countActivePermissions = (permissions: any) => {
    return Object.values(permissions).filter(Boolean).length;
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Permissões por Cliente</h1>
          <p className="text-gray-600">Controle os serviços e funcionalidades disponíveis para cada cliente</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant={viewMode === 'grid' ? 'primary' : 'outline'}
            onClick={() => setViewMode('grid')}
            className="w-10 h-10 p-0 flex items-center justify-center"
          >
            <i className="ri-grid-line text-lg"></i>
          </Button>
          <Button
            variant={viewMode === 'list' ? 'primary' : 'outline'}
            onClick={() => setViewMode('list')}
            className="w-10 h-10 p-0 flex items-center justify-center"
          >
            <i className="ri-list-check text-lg"></i>
          </Button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Clientes</p>
              <p className="text-2xl font-bold text-gray-900">{clientPermissions.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-user-line text-blue-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ativos</p>
              <p className="text-2xl font-bold text-green-600">
                {clientPermissions.filter(c => c.status === 'ativo').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Limitados</p>
              <p className="text-2xl font-bold text-yellow-600">
                {clientPermissions.filter(c => c.status === 'limitado').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <i className="ri-alert-line text-yellow-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Suspensos</p>
              <p className="text-2xl font-bold text-red-600">
                {clientPermissions.filter(c => c.status === 'suspenso').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="ri-close-line text-red-600 text-xl"></i>
            </div>
          </div>
        </Card>
      </div>

      {/* Filtros */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Buscar Cliente</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Nome ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Plano</label>
            <select
              value={filterPlan}
              onChange={(e) => setFilterPlan(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todos os planos</option>
              <option value="básico">Básico</option>
              <option value="premium">Premium</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todos os status</option>
              <option value="ativo">Ativo</option>
              <option value="limitado">Limitado</option>
              <option value="suspenso">Suspenso</option>
            </select>
          </div>

          <div className="flex items-end">
            <Button
              onClick={() => {
                setSearchTerm('');
                setFilterPlan('');
                setFilterStatus('');
              }}
              variant="outline"
              className="w-full"
            >
              <i className="ri-refresh-line mr-2"></i>
              Limpar Filtros
            </Button>
          </div>
        </div>
      </Card>

      {/* Lista de Clientes */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredClients.map((client) => (
            <Card key={client.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{client.client_name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{client.client_email}</p>
                  <div className="flex gap-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPlanColor(client.plan)}`}>
                      {client.plan.charAt(0).toUpperCase() + client.plan.slice(1)}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(client.status)}`}>
                      {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Serviços Ativos</span>
                  <span className="font-medium text-gray-900">
                    {countActivePermissions(client.permissions)}/{SERVICES.length}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Solicitações/Mês</span>
                  <span className="font-medium text-gray-900">{client.custom_limits.max_requests_month}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">SLA</span>
                  <span className="font-medium text-gray-900">{client.custom_limits.sla_hours}h</span>
                </div>
              </div>

              <Button
                onClick={() => setSelectedClient(client)}
                variant="outline"
                className="w-full"
              >
                <i className="ri-settings-3-line mr-2"></i>
                Gerenciar Permissões
              </Button>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Plano
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Serviços Ativos
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SLA
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{client.client_name}</div>
                        <div className="text-sm text-gray-500">{client.client_email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPlanColor(client.plan)}`}>
                        {client.plan.charAt(0).toUpperCase() + client.plan.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(client.status)}`}>
                        {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {countActivePermissions(client.permissions)}/{SERVICES.length}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {client.custom_limits.sla_hours}h
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Button
                        onClick={() => setSelectedClient(client)}
                        variant="outline"
                        size="sm"
                      >
                        <i className="ri-settings-3-line mr-1"></i>
                        Gerenciar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal de Edição */}
      {selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Gerenciar Permissões - {selectedClient.client_name}
                  </h2>
                  <p className="text-gray-600">{selectedClient.client_email}</p>
                </div>
                <Button
                  onClick={() => setSelectedClient(null)}
                  variant="outline"
                  className="w-10 h-10 p-0 flex items-center justify-center"
                >
                  <i className="ri-close-line text-lg"></i>
                </Button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Templates de Plano */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Templates de Plano</h3>
                <div className="flex gap-3">
                  {Object.keys(PLAN_TEMPLATES).map((plan) => (
                    <Button
                      key={plan}
                      onClick={() => applyPlanTemplate(selectedClient.id, plan as keyof typeof PLAN_TEMPLATES)}
                      variant="outline"
                      className="flex-1"
                    >
                      Aplicar {plan.charAt(0).toUpperCase() + plan.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Permissões de Serviços */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Serviços e Funcionalidades</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SERVICES.map((service) => (
                    <div key={service.key} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{service.name}</h4>
                        <p className="text-sm text-gray-600">{service.description}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer ml-4">
                        <input
                          type="checkbox"
                          checked={selectedClient.permissions[service.key as keyof typeof selectedClient.permissions]}
                          onChange={(e) => {
                            const newPermissions = {
                              ...selectedClient.permissions,
                              [service.key]: e.target.checked
                            };
                            updateClientPermissions(selectedClient.id, newPermissions);
                            setSelectedClient({ ...selectedClient, permissions: newPermissions });
                          }}
                          className="sr-only"
                        />
                        <div className={`w-11 h-6 rounded-full transition-colors ${
                          selectedClient.permissions[service.key as keyof typeof selectedClient.permissions] 
                            ? 'bg-blue-600' 
                            : 'bg-gray-300'
                        }`}>
                          <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                            selectedClient.permissions[service.key as keyof typeof selectedClient.permissions] 
                              ? 'translate-x-5' 
                              : 'translate-x-0'
                          } mt-0.5 ml-0.5`}></div>
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Limites Customizados */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Limites Customizados</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Máx. Solicitações/Mês
                    </label>
                    <input
                      type="number"
                      value={selectedClient.custom_limits.max_requests_month}
                      onChange={(e) => {
                        const newLimits = {
                          ...selectedClient.custom_limits,
                          max_requests_month: parseInt(e.target.value) || 0
                        };
                        updateClientLimits(selectedClient.id, newLimits);
                        setSelectedClient({ ...selectedClient, custom_limits: newLimits });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Máx. Documentos
                    </label>
                    <input
                      type="number"
                      value={selectedClient.custom_limits.max_documents}
                      onChange={(e) => {
                        const newLimits = {
                          ...selectedClient.custom_limits,
                          max_documents: parseInt(e.target.value) || 0
                        };
                        updateClientLimits(selectedClient.id, newLimits);
                        setSelectedClient({ ...selectedClient, custom_limits: newLimits });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Armazenamento (GB)
                    </label>
                    <input
                      type="number"
                      value={selectedClient.custom_limits.max_storage_gb}
                      onChange={(e) => {
                        const newLimits = {
                          ...selectedClient.custom_limits,
                          max_storage_gb: parseInt(e.target.value) || 0
                        };
                        updateClientLimits(selectedClient.id, newLimits);
                        setSelectedClient({ ...selectedClient, custom_limits: newLimits });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SLA (horas)
                    </label>
                    <input
                      type="number"
                      value={selectedClient.custom_limits.sla_hours}
                      onChange={(e) => {
                        const newLimits = {
                          ...selectedClient.custom_limits,
                          sla_hours: parseInt(e.target.value) || 0
                        };
                        updateClientLimits(selectedClient.id, newLimits);
                        setSelectedClient({ ...selectedClient, custom_limits: newLimits });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Status do Cliente */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Status do Cliente</h3>
                <div className="flex gap-4">
                  {['ativo', 'limitado', 'suspenso'].map((status) => (
                    <label key={status} className="flex items-center">
                      <input
                        type="radio"
                        name="status"
                        value={status}
                        checked={selectedClient.status === status}
                        onChange={(e) => {
                          const newClient = { ...selectedClient, status: e.target.value as any };
                          setSelectedClient(newClient);
                          setClientPermissions(prev => 
                            prev.map(client => 
                              client.id === selectedClient.id 
                                ? { ...client, status: e.target.value as any, last_updated: new Date().toISOString().split('T')[0] }
                                : client
                            )
                          );
                        }}
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm font-medium text-gray-700 capitalize">{status}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                onClick={() => setSelectedClient(null)}
                variant="outline"
              >
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  // Aqui implementar salvamento no Supabase
                  setSelectedClient(null);
                }}
                variant="primary"
              >
                <i className="ri-save-line mr-2"></i>
                Salvar Alterações
              </Button>
            </div>
          </div>
        </div>
      )}

      {filteredClients.length === 0 && (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-user-settings-line text-2xl text-gray-400"></i>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum cliente encontrado</h3>
          <p className="text-gray-600">Ajuste os filtros para encontrar os clientes desejados.</p>
        </Card>
      )}
    </div>
  );
}