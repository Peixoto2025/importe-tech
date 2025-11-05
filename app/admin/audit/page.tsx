'use client';

import { useState } from 'react';

interface AuditLog {
  id: string;
  user: string;
  action: string;
  tableName: string;
  recordId: string;
  oldValues?: any;
  newValues?: any;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

const mockAuditLogs: AuditLog[] = [
  {
    id: '1',
    user: 'Ana Costa',
    action: 'UPDATE',
    tableName: 'research_requests',
    recordId: 'req_001',
    oldValues: { status: 'researching', estimated_cost: 2000 },
    newValues: { status: 'quoted', estimated_cost: 2500 },
    ipAddress: '192.168.1.10',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    timestamp: '2024-01-16 14:30:25',
    severity: 'medium'
  },
  {
    id: '2',
    user: 'Pedro Silva',
    action: 'CREATE',
    tableName: 'documents',
    recordId: 'doc_015',
    newValues: { name: 'Contrato_ImportacaoXYZ.pdf', client_id: 'client_003', visibility: 'client' },
    ipAddress: '192.168.1.15',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    timestamp: '2024-01-16 13:45:10',
    severity: 'low'
  },
  {
    id: '3',
    user: 'Mariana Lima',
    action: 'DELETE',
    tableName: 'documents',
    recordId: 'doc_012',
    oldValues: { name: 'Documento_Temporario.pdf', client_id: 'client_001' },
    ipAddress: '192.168.1.20',
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64)',
    timestamp: '2024-01-16 12:15:33',
    severity: 'high'
  },
  {
    id: '4',
    user: 'Carlos Santos',
    action: 'UPDATE',
    tableName: 'currency_onboarding',
    recordId: 'kyc_005',
    oldValues: { status: 'in_progress' },
    newValues: { status: 'approved', approved_by: 'carlos_santos' },
    ipAddress: '192.168.1.25',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    timestamp: '2024-01-16 11:20:45',
    severity: 'critical'
  },
  {
    id: '5',
    user: 'System',
    action: 'LOGIN_ATTEMPT',
    tableName: 'auth_logs',
    recordId: 'login_failed_001',
    newValues: { email: 'hacker@test.com', success: false, reason: 'invalid_credentials' },
    ipAddress: '185.220.101.47',
    userAgent: 'curl/7.68.0',
    timestamp: '2024-01-16 10:55:12',
    severity: 'critical'
  },
  {
    id: '6',
    user: 'Ana Costa',
    action: 'CREATE',
    tableName: 'clients',
    recordId: 'client_010',
    newValues: { 
      name: 'Nova Empresa Ltda', 
      email: 'contato@novaempresa.com', 
      status: 'prospect',
      assigned_analyst: 'ana_costa'
    },
    ipAddress: '192.168.1.10',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    timestamp: '2024-01-16 09:30:18',
    severity: 'low'
  }
];

export default function AuditPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockAuditLogs);
  const [filters, setFilters] = useState({
    user: 'all',
    action: 'all',
    severity: 'all',
    dateFrom: '',
    dateTo: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [showModal, setShowModal] = useState(false);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case 'critical': return 'Crítico';
      case 'high': return 'Alto';
      case 'medium': return 'Médio';
      case 'low': return 'Baixo';
      default: return 'Desconhecido';
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE': return 'bg-green-100 text-green-800';
      case 'UPDATE': return 'bg-blue-100 text-blue-800';
      case 'DELETE': return 'bg-red-100 text-red-800';
      case 'LOGIN_ATTEMPT': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'CREATE': return 'ri-add-circle-line';
      case 'UPDATE': return 'ri-edit-circle-line';
      case 'DELETE': return 'ri-delete-bin-line';
      case 'LOGIN_ATTEMPT': return 'ri-login-circle-line';
      default: return 'ri-information-line';
    }
  };

  const handleViewDetails = (log: AuditLog) => {
    setSelectedLog(log);
    setShowModal(true);
  };

  const filteredLogs = auditLogs.filter(log => {
    const matchesUser = filters.user === 'all' || log.user.toLowerCase().includes(filters.user.toLowerCase());
    const matchesAction = filters.action === 'all' || log.action === filters.action;
    const matchesSeverity = filters.severity === 'all' || log.severity === filters.severity;
    const matchesSearch = log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.tableName.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesUser && matchesAction && matchesSeverity && matchesSearch;
  });

  const exportAuditLogs = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Timestamp,Usuário,Ação,Tabela,Registro,IP,Severidade\n"
      + filteredLogs.map(log => 
          `${log.timestamp},${log.user},${log.action},${log.tableName},${log.recordId},${log.ipAddress},${log.severity}`
        ).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "audit_logs.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const stats = {
    total: auditLogs.length,
    critical: auditLogs.filter(log => log.severity === 'critical').length,
    today: auditLogs.filter(log => log.timestamp.startsWith('2024-01-16')).length,
    failedLogins: auditLogs.filter(log => log.action === 'LOGIN_ATTEMPT' && log.newValues?.success === false).length
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Auditoria do Sistema</h1>
          <p className="text-gray-600 mt-1">Monitore todas as ações e alterações no sistema</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={exportAuditLogs}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
          >
            <i className="ri-download-line mr-2"></i>
            Exportar CSV
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
            <i className="ri-refresh-line mr-2"></i>
            Atualizar
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total de Logs</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-file-list-line text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Eventos Críticos</p>
              <p className="text-3xl font-bold text-red-600">{stats.critical}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="ri-error-warning-line text-red-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Ações Hoje</p>
              <p className="text-3xl font-bold text-green-600">{stats.today}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-calendar-todo-line text-green-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Logins Falhados</p>
              <p className="text-3xl font-bold text-orange-600">{stats.failedLogins}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-shield-cross-line text-orange-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Filtros</h3>
          <button
            onClick={() => setFilters({ user: 'all', action: 'all', severity: 'all', dateFrom: '', dateTo: '' })}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Limpar Filtros
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Usuário</label>
            <select
              value={filters.user}
              onChange={(e) => setFilters({ ...filters, user: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos os Usuários</option>
              <option value="Ana Costa">Ana Costa</option>
              <option value="Pedro Silva">Pedro Silva</option>
              <option value="Mariana Lima">Mariana Lima</option>
              <option value="Carlos Santos">Carlos Santos</option>
              <option value="System">Sistema</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ação</label>
            <select
              value={filters.action}
              onChange={(e) => setFilters({ ...filters, action: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas as Ações</option>
              <option value="CREATE">Criar</option>
              <option value="UPDATE">Atualizar</option>
              <option value="DELETE">Excluir</option>
              <option value="LOGIN_ATTEMPT">Tentativa de Login</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Severidade</label>
            <select
              value={filters.severity}
              onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas as Severidades</option>
              <option value="critical">Crítico</option>
              <option value="high">Alto</option>
              <option value="medium">Médio</option>
              <option value="low">Baixo</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Data Inicial</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Buscar</label>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar logs..."
                className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Logs de Auditoria ({filteredLogs.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usuário
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ação
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tabela
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  IP
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Severidade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {log.timestamp}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                        {log.user === 'System' ? 'S' : log.user.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-sm font-medium text-gray-900">{log.user}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <i className={`${getActionIcon(log.action)} text-lg`}></i>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <code className="bg-gray-100 px-2 py-1 rounded text-xs">{log.tableName}</code>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.ipAddress}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getSeverityColor(log.severity)}`}>
                      {getSeverityLabel(log.severity)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleViewDetails(log)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <i className="ri-eye-line"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {showModal && selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Detalhes do Log de Auditoria</h2>
                <p className="text-gray-600">{selectedLog.timestamp}</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-96 space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações Básicas</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Usuário</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedLog.user}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Ação</label>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getActionColor(selectedLog.action)}`}>
                        {selectedLog.action}
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Tabela</label>
                      <code className="bg-gray-100 px-2 py-1 rounded text-sm">{selectedLog.tableName}</code>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">ID do Registro</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedLog.recordId}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações Técnicas</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Endereço IP</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedLog.ipAddress}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Severidade</label>
                      <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full border ${getSeverityColor(selectedLog.severity)}`}>
                        {getSeverityLabel(selectedLog.severity)}
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">User Agent</label>
                      <p className="mt-1 text-xs text-gray-600 break-all">{selectedLog.userAgent}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Changes */}
              {(selectedLog.oldValues || selectedLog.newValues) && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Alterações nos Dados</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {selectedLog.oldValues && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Valores Anteriores</label>
                        <pre className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-800 overflow-x-auto">
                          {JSON.stringify(selectedLog.oldValues, null, 2)}
                        </pre>
                      </div>
                    )}
                    {selectedLog.newValues && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Novos Valores</label>
                        <pre className="bg-green-50 border border-green-200 rounded-lg p-3 text-xs text-green-800 overflow-x-auto">
                          {JSON.stringify(selectedLog.newValues, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}