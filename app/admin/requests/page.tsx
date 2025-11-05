
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminRequestsContent from './AdminRequestsContent';

export default function AdminRequestsPage() {
  const [selectedClient, setSelectedClient] = useState<string>('1');
  const [showSLAModal, setShowSLAModal] = useState(false);
  const [slaSettings, setSlaSettings] = useState({
    defaultDays: 7,
    criticalDays: 3,
    enableAlerts: true,
    alertHours: 24
  });

  const [clients] = useState([
    { id: '1', name: 'TechCorp Brasil', status: 'active' },
    { id: '2', name: 'Global Imports', status: 'active' },
    { id: '3', name: 'Supply Chain SA', status: 'pending' },
    { id: '4', name: 'Import Solutions', status: 'active' },
    { id: '5', name: 'Trade Masters', status: 'inactive' }
  ]);

  // Função para filtrar solicitações pendentes
  const handleReviewPending = () => {
    const event = new CustomEvent('filterRequests', { detail: { status: 'pending' } });
    window.dispatchEvent(event);
  };

  // Função para exportar relatório
  const handleExportReport = async () => {
    try {
      // Simular geração de relatório
      const reportData = {
        period: new Date().toISOString().slice(0, 7),
        total: 1247,
        pending: 89,
        completed: 1158,
        critical: 12,
        generatedAt: new Date().toISOString()
      };

      const csvContent = `data:text/csv;charset=utf-8,Período,Total,Pendentes,Concluídas,Críticas,Gerado em
${reportData.period},${reportData.total},${reportData.pending},${reportData.completed},${reportData.critical},${new Date(reportData.generatedAt).toLocaleString('pt-BR')}`;

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `relatorio-solicitacoes-${reportData.period}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Feedback visual
      const notification = document.createElement('div');
      notification.textContent = 'Relatório exportado com sucesso!';
      notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 font-medium';
      document.body.appendChild(notification);
      setTimeout(() => notification.remove(), 3000);
    } catch (error) {
      alert('Erro ao exportar relatório');
    }
  };

  // Função para salvar configurações de SLA
  const handleSaveSLA = () => {
    // Simular salvamento no backend
    localStorage.setItem('slaSettings', JSON.stringify(slaSettings));
    setShowSLAModal(false);
    
    const notification = document.createElement('div');
    notification.textContent = 'Configurações de SLA salvas!';
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 font-medium';
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  };

  // Carregar configurações salvas
  useEffect(() => {
    const saved = localStorage.getItem('slaSettings');
    if (saved) {
      setSlaSettings(JSON.parse(saved));
    }
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestão de Solicitações</h1>
          <p className="text-gray-600 mt-1">Controle completo das solicitações de todos os clientes</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <i className="ri-building-line text-gray-500"></i>
            <select 
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Todos os Clientes</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          </div>
          <Link href="/nova-solicitacao">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 whitespace-nowrap">
              <i className="ri-add-line"></i>
              Nova Solicitação
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Solicitações</p>
              <p className="text-2xl font-bold text-gray-900">1,247</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-file-list-3-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2">+12% vs mês anterior</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Em Andamento</p>
              <p className="text-2xl font-bold text-orange-600">89</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-orange-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Prazo médio: 5 dias</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Concluídas</p>
              <p className="text-2xl font-bold text-green-600">1,158</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2">92.8% taxa de sucesso</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Críticas</p>
              <p className="text-2xl font-bold text-red-600">12</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="ri-alert-line text-red-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-red-600 mt-2">Requer atenção imediata</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/nova-solicitacao">
            <button className="w-full p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mb-3">
                <i className="ri-add-line text-white"></i>
              </div>
              <h4 className="font-medium text-gray-900 mb-1">Criar Solicitação</h4>
              <p className="text-sm text-gray-600">Nova solicitação para cliente</p>
            </button>
          </Link>

          <button 
            onClick={handleReviewPending}
            className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center mb-3">
              <i className="ri-eye-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Revisar Pendentes</h4>
            <p className="text-sm text-gray-600">89 solicitações aguardando</p>
          </button>

          <button 
            onClick={handleExportReport}
            className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center mb-3">
              <i className="ri-download-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Exportar Relatório</h4>
            <p className="text-sm text-gray-600">Dados do período</p>
          </button>

          <button 
            onClick={() => setShowSLAModal(true)}
            className="p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center mb-3">
              <i className="ri-settings-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Configurar SLA</h4>
            <p className="text-sm text-gray-600">Prazos e alertas</p>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <AdminRequestsContent selectedClient={selectedClient} />

      {/* Modal de Configuração SLA */}
      {showSLAModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Configurações de SLA
                </h2>
                <button
                  onClick={() => setShowSLAModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prazo padrão (dias)
                  </label>
                  <input
                    type="number"
                    value={slaSettings.defaultDays}
                    onChange={(e) => setSlaSettings({...slaSettings, defaultDays: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    min="1"
                    max="30"
                  />
                  <p className="text-xs text-gray-500 mt-1">Prazo padrão para novas solicitações</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prazo crítico (dias)
                  </label>
                  <input
                    type="number"
                    value={slaSettings.criticalDays}
                    onChange={(e) => setSlaSettings({...slaSettings, criticalDays: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    min="1"
                    max="10"
                  />
                  <p className="text-xs text-gray-500 mt-1">Quando considerar solicitação crítica</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Alerta antecipado (horas)
                  </label>
                  <input
                    type="number"
                    value={slaSettings.alertHours}
                    onChange={(e) => setSlaSettings({...slaSettings, alertHours: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    min="1"
                    max="72"
                  />
                  <p className="text-xs text-gray-500 mt-1">Horas antes do vencimento para alerta</p>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="enableAlerts"
                    checked={slaSettings.enableAlerts}
                    onChange={(e) => setSlaSettings({...slaSettings, enableAlerts: e.target.checked})}
                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                  />
                  <label htmlFor="enableAlerts" className="ml-2 block text-sm text-gray-700">
                    Habilitar alertas automáticos
                  </label>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 mt-8 pt-6 border-t">
                <button
                  onClick={() => setShowSLAModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancelar
                </button>
                
                <button
                  onClick={handleSaveSLA}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Salvar Configurações
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
