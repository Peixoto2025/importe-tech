
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase-client';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface BackupConfig {
  id: string;
  name: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  tables: string[];
  enabled: boolean;
  last_backup: string | null;
  next_backup: string | null;
  retention_days: number;
  compression: boolean;
  encryption: boolean;
}

interface BackupHistory {
  id: string;
  config_id: string;
  created_at: string;
  size_bytes: number;
  status: 'success' | 'failed' | 'running';
  error_message?: string;
  file_url?: string;
  tables_backed_up: string[];
}

export default function AutoBackupSystem() {
  const [configs, setConfigs] = useState<BackupConfig[]>([]);
  const [history, setHistory] = useState<BackupHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState<BackupConfig | null>(null);
  const [newConfig, setNewConfig] = useState<Partial<BackupConfig>>({
    name: '',
    frequency: 'daily',
    tables: [],
    enabled: true,
    retention_days: 30,
    compression: true,
    encryption: true
  });

  const availableTables = [
    'profiles',
    'simulacoes_viabilidade',
    'rfqs',
    'suppliers',
    'notifications',
    'chat_conversations',
    'chat_messages',
    'uploads',
    'user_documents',
    'finance_transactions',
    'sourcing_requests'
  ];

  useEffect(() => {
    loadBackupConfigs();
    loadBackupHistory();
    setupRealtimeSubscription();
  }, []);

  const setupRealtimeSubscription = () => {
    const subscription = supabase
      .channel('backup-updates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'backup_history'
      }, () => {
        loadBackupHistory();
      })
      .subscribe();

    return () => subscription.unsubscribe();
  };

  const loadBackupConfigs = async () => {
    try {
      const { data, error } = await supabase
        .from('backup_configs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setConfigs(data || []);
    } catch (error) {
      console.error('Erro ao carregar configurações de backup:', error);
    }
  };

  const loadBackupHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('backup_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setHistory(data || []);
    } catch (error) {
      console.error('Erro ao carregar histórico de backup:', error);
    } finally {
      setLoading(false);
    }
  };

  const createBackupConfig = async () => {
    try {
      const { error } = await supabase
        .from('backup_configs')
        .insert([{
          name: newConfig.name,
          frequency: newConfig.frequency,
          tables: newConfig.tables,
          enabled: newConfig.enabled,
          retention_days: newConfig.retention_days,
          compression: newConfig.compression,
          encryption: newConfig.encryption,
          next_backup: calculateNextBackup(newConfig.frequency!)
        }]);

      if (error) throw error;

      setShowCreateModal(false);
      setNewConfig({
        name: '',
        frequency: 'daily',
        tables: [],
        enabled: true,
        retention_days: 30,
        compression: true,
        encryption: true
      });
      
      await loadBackupConfigs();
    } catch (error) {
      console.error('Erro ao criar configuração de backup:', error);
      alert('Erro ao criar configuração de backup');
    }
  };

  const toggleBackupConfig = async (configId: string, enabled: boolean) => {
    try {
      const { error } = await supabase
        .from('backup_configs')
        .update({ 
          enabled,
          next_backup: enabled ? calculateNextBackup('daily') : null
        })
        .eq('id', configId);

      if (error) throw error;
      
      await loadBackupConfigs();
    } catch (error) {
      console.error('Erro ao atualizar configuração:', error);
    }
  };

  const runManualBackup = async (configId: string) => {
    try {
      setLoading(true);
      
      const response = await fetch('/api/backup/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config_id: configId })
      });

      if (!response.ok) throw new Error('Erro no backup manual');

      const result = await response.json();
      
      if (result.success) {
        alert('Backup iniciado com sucesso!');
        await loadBackupHistory();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Erro no backup manual:', error);
      alert('Erro ao executar backup manual');
    } finally {
      setLoading(false);
    }
  };

  const downloadBackup = async (backupId: string, fileName: string) => {
    try {
      const response = await fetch(`/api/backup/download/${backupId}`);
      
      if (!response.ok) throw new Error('Erro ao baixar backup');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Erro ao baixar backup:', error);
      alert('Erro ao baixar backup');
    }
  };

  const restoreBackup = async (backupId: string) => {
    if (!confirm('Tem certeza que deseja restaurar este backup? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      setLoading(true);
      
      const response = await fetch('/api/backup/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ backup_id: backupId })
      });

      if (!response.ok) throw new Error('Erro na restauração');

      const result = await response.json();
      
      if (result.success) {
        alert('Restauração concluída com sucesso!');
        window.location.reload();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Erro na restauração:', error);
      alert('Erro ao restaurar backup');
    } finally {
      setLoading(false);
    }
  };

  const deleteBackup = async (backupId: string) => {
    if (!confirm('Tem certeza que deseja excluir este backup?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('backup_history')
        .delete()
        .eq('id', backupId);

      if (error) throw error;
      
      await loadBackupHistory();
    } catch (error) {
      console.error('Erro ao excluir backup:', error);
      alert('Erro ao excluir backup');
    }
  };

  const calculateNextBackup = (frequency: string): string => {
    const now = new Date();
    
    switch (frequency) {
      case 'daily':
        now.setDate(now.getDate() + 1);
        break;
      case 'weekly':
        now.setDate(now.getDate() + 7);
        break;
      case 'monthly':
        now.setMonth(now.getMonth() + 1);
        break;
    }
    
    return now.toISOString();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return 'ri-check-circle-line text-green-500';
      case 'failed':
        return 'ri-error-warning-line text-red-500';
      case 'running':
        return 'ri-loader-line text-blue-500 animate-spin';
      default:
        return 'ri-question-line text-gray-500';
    }
  };

  const getFrequencyText = (frequency: string) => {
    switch (frequency) {
      case 'daily': return 'Diário';
      case 'weekly': return 'Semanal';
      case 'monthly': return 'Mensal';
      default: return frequency;
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map(i => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Sistema de Backup Automático</h2>
          <p className="text-gray-600">Proteção automática dos seus dados com backup inteligente</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <i className="ri-add-line mr-2"></i>
          Nova Configuração
        </Button>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Configs Ativas</p>
              <p className="text-2xl font-bold text-green-600">
                {configs.filter(c => c.enabled).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-shield-check-line text-green-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Último Backup</p>
              <p className="text-2xl font-bold text-blue-600">
                {history.length > 0 ? 'Hoje' : 'Nunca'}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-blue-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Taxa de Sucesso</p>
              <p className="text-2xl font-bold text-purple-600">
                {history.length > 0 
                  ? `${Math.round(history.filter(h => h.status === 'success').length / history.length * 100)}%`
                  : '0%'
                }
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="ri-pie-chart-line text-purple-600 text-xl"></i>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Espaço Usado</p>
              <p className="text-2xl font-bold text-orange-600">
                {formatFileSize(history.reduce((acc, curr) => acc + (curr.size_bytes || 0), 0))}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-hard-drive-line text-orange-600 text-xl"></i>
            </div>
          </div>
        </Card>
      </div>

      {/* Configurações de Backup */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Configurações de Backup</h3>
        
        {configs.length === 0 ? (
          <div className="text-center py-8">
            <i className="ri-database-line text-4xl text-gray-400 mb-4"></i>
            <p className="text-gray-600 mb-4">Nenhuma configuração de backup encontrada</p>
            <Button onClick={() => setShowCreateModal(true)}>
              Criar Primeira Configuração
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {configs.map((config) => (
              <div key={config.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h4 className="font-medium text-gray-900">{config.name}</h4>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        config.enabled 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {config.enabled ? 'Ativo' : 'Inativo'}
                      </span>
                      <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                        {getFrequencyText(config.frequency)}
                      </span>
                    </div>
                    
                    <div className="mt-2 text-sm text-gray-600">
                      <p>Tabelas: {config.tables.join(', ')}</p>
                      <p>Próximo backup: {config.next_backup 
                        ? new Date(config.next_backup).toLocaleString('pt-BR')
                        : 'Não agendado'
                      }</p>
                      <p>Retenção: {config.retention_days} dias</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleBackupConfig(config.id, !config.enabled)}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        config.enabled ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                        config.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}></div>
                    </button>
                    
                    <Button
                      onClick={() => runManualBackup(config.id)}
                      disabled={loading}
                      size="sm"
                      className="whitespace-nowrap"
                    >
                      <i className="ri-play-line mr-1"></i>
                      Executar Agora
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Histórico de Backups */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Histórico de Backups</h3>
        
        {history.length === 0 ? (
          <div className="text-center py-8">
            <i className="ri-history-line text-4xl text-gray-400 mb-4"></i>
            <p className="text-gray-600">Nenhum backup executado ainda</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Data/Hora</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Tamanho</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Tabelas</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Ações</th>
                </tr>
              </thead>
              <tbody>
                {history.map((backup) => (
                  <tr key={backup.id} className="border-b border-gray-100">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <i className={getStatusIcon(backup.status)}></i>
                        <span className="capitalize">{backup.status === 'success' ? 'Sucesso' : 
                                                   backup.status === 'failed' ? 'Falha' : 'Executando'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {new Date(backup.created_at).toLocaleString('pt-BR')}
                    </td>
                    <td className="py-3 px-4">
                      {formatFileSize(backup.size_bytes || 0)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-gray-600">
                        {backup.tables_backed_up.length} tabela(s)
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        {backup.status === 'success' && backup.file_url && (
                          <>
                            <button
                              onClick={() => downloadBackup(backup.id, `backup-${backup.id}.sql.gz`)}
                              className="text-blue-600 hover:text-blue-800 text-sm"
                              title="Baixar backup"
                            >
                              <i className="ri-download-line"></i>
                            </button>
                            <button
                              onClick={() => restoreBackup(backup.id)}
                              className="text-green-600 hover:text-green-800 text-sm"
                              title="Restaurar backup"
                            >
                              <i className="ri-refresh-line"></i>
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => deleteBackup(backup.id)}
                          className="text-red-600 hover:text-red-800 text-sm"
                          title="Excluir backup"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal de Nova Configuração */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Nova Configuração de Backup
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Configuração
                </label>
                <input
                  type="text"
                  value={newConfig.name}
                  onChange={(e) => setNewConfig(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Ex: Backup Diário Completo"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Frequência
                </label>
                <select
                  value={newConfig.frequency}
                  onChange={(e) => setNewConfig(prev => ({ ...prev, frequency: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="daily">Diário</option>
                  <option value="weekly">Semanal</option>
                  <option value="monthly">Mensal</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tabelas para Backup
                </label>
                <div className="max-h-32 overflow-y-auto border border-gray-300 rounded-lg p-2">
                  {availableTables.map((table) => (
                    <label key={table} className="flex items-center space-x-2 py-1">
                      <input
                        type="checkbox"
                        checked={newConfig.tables?.includes(table)}
                        onChange={(e) => {
                          const tables = newConfig.tables || [];
                          if (e.target.checked) {
                            setNewConfig(prev => ({ ...prev, tables: [...tables, table] }));
                          } else {
                            setNewConfig(prev => ({ ...prev, tables: tables.filter(t => t !== table) }));
                          }
                        }}
                        className="rounded border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{table}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Retenção (dias)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={newConfig.retention_days}
                    onChange={(e) => setNewConfig(prev => ({ ...prev, retention_days: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div className="space-y-3 pt-6">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newConfig.compression}
                      onChange={(e) => setNewConfig(prev => ({ ...prev, compression: e.target.checked }))}
                      className="rounded border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Compressão</span>
                  </label>
                  
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newConfig.encryption}
                      onChange={(e) => setNewConfig(prev => ({ ...prev, encryption: e.target.checked }))}
                      className="rounded border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Criptografia</span>
                  </label>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <Button
                onClick={() => setShowCreateModal(false)}
                variant="outline"
              >
                Cancelar
              </Button>
              <Button
                onClick={createBackupConfig}
                disabled={!newConfig.name || !newConfig.tables?.length}
              >
                Criar Configuração
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
