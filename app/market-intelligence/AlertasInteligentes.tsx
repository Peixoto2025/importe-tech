'use client';

import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface Alert {
  id: number;
  tipo_alerta: string;
  ncm?: string;
  pais_origem?: string;
  uf_destino?: string;
  titulo: string;
  descricao: string;
  severidade: 'low' | 'medium' | 'high' | 'critical';
  valor_impacto?: number;
  percentual_variacao?: number;
  ativo: boolean;
  data_criacao: string;
  data_expiracao?: string;
}

interface AlertRule {
  id: string;
  nome: string;
  descricao: string;
  ativo: boolean;
  condicoes: {
    ncm?: string;
    pais?: string;
    variacao_minima: number;
    valor_minimo?: number;
  };
}

export default function AlertasInteligentes() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [alertRules, setAlertRules] = useState<AlertRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'alerts' | 'rules' | 'config'>('alerts');
  const [newRule, setNewRule] = useState<Partial<AlertRule>>({
    nome: '',
    descricao: '',
    ativo: true,
    condicoes: {
      variacao_minima: 10
    }
  });

  useEffect(() => {
    loadAlerts();
    loadAlertRules();
  }, []);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      // Simular carregamento de alertas
      const mockAlerts: Alert[] = [
        {
          id: 1,
          tipo_alerta: 'crescimento_ncm',
          ncm: '85171231',
          pais_origem: 'China',
          uf_destino: 'SP',
          titulo: 'Crescimento Explosivo - Smartphones',
          descricao: 'NCM 85171231 apresentou crescimento de 340% nas importações de smartphones da China para SP',
          severidade: 'high',
          valor_impacto: 2450000,
          percentual_variacao: 340.5,
          ativo: true,
          data_criacao: new Date().toISOString(),
          data_expiracao: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 2,
          tipo_alerta: 'queda_preco',
          ncm: '85183000',
          pais_origem: 'China',
          titulo: 'Oportunidade - Queda de Preços',
          descricao: 'Preço médio dos fones de ouvido caiu 28% no último mês, criando oportunidade de margem',
          severidade: 'medium',
          valor_impacto: 320000,
          percentual_variacao: -28.3,
          ativo: true,
          data_criacao: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 3,
          tipo_alerta: 'nova_oportunidade',
          ncm: '91021200',
          pais_origem: 'China',
          uf_destino: 'RJ',
          titulo: 'Nova Oportunidade Detectada',
          descricao: 'Smartwatches com potencial de R$ 2.3M/mês baseado em análise de tendências',
          severidade: 'medium',
          valor_impacto: 2300000,
          ativo: true,
          data_criacao: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 4,
          tipo_alerta: 'risco_cambial',
          titulo: 'Alerta Cambial - PTAX',
          descricao: 'Variação do dólar acima de 2% pode impactar custos de importação significativamente',
          severidade: 'critical',
          percentual_variacao: 2.8,
          ativo: true,
          data_criacao: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
        }
      ];

      setAlerts(mockAlerts);
    } catch (error) {
      console.error('Erro ao carregar alertas:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAlertRules = async () => {
    try {
      const mockRules: AlertRule[] = [
        {
          id: '1',
          nome: 'Crescimento Explosivo NCM',
          descricao: 'Alertar quando um NCM específico crescer mais de 100% em volume',
          ativo: true,
          condicoes: {
            variacao_minima: 100,
            valor_minimo: 500000
          }
        },
        {
          id: '2',
          nome: 'Queda de Preços China',
          descricao: 'Monitorar quedas de preço significativas de produtos chineses',
          ativo: true,
          condicoes: {
            pais: 'China',
            variacao_minima: -20
          }
        },
        {
          id: '3',
          nome: 'Oportunidades Eletrônicos',
          descricao: 'Detectar oportunidades no setor eletrônico (NCMs 85*)',
          ativo: true,
          condicoes: {
            ncm: '85*',
            variacao_minima: 50,
            valor_minimo: 1000000
          }
        }
      ];

      setAlertRules(mockRules);
    } catch (error) {
      console.error('Erro ao carregar regras:', error);
    }
  };

  const getSeverityColor = (severity: Alert['severidade']) => {
    switch (severity) {
      case 'low': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: Alert['severidade']) => {
    switch (severity) {
      case 'low': return 'ri-information-line';
      case 'medium': return 'ri-alert-line';
      case 'high': return 'ri-error-warning-line';
      case 'critical': return 'ri-alarm-warning-line';
      default: return 'ri-information-line';
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const dismissAlert = (alertId: number) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, ativo: false } : alert
    ));
  };

  const createNewRule = () => {
    if (newRule.nome && newRule.descricao) {
      const rule: AlertRule = {
        id: Date.now().toString(),
        nome: newRule.nome,
        descricao: newRule.descricao,
        ativo: newRule.ativo || true,
        condicoes: newRule.condicoes || { variacao_minima: 10 }
      };

      setAlertRules(prev => [...prev, rule]);
      setNewRule({
        nome: '',
        descricao: '',
        ativo: true,
        condicoes: { variacao_minima: 10 }
      });
    }
  };

  const toggleRule = (ruleId: string) => {
    setAlertRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, ativo: !rule.ativo } : rule
    ));
  };

  const activeAlerts = alerts.filter(alert => alert.ativo);
  const criticalAlerts = activeAlerts.filter(alert => alert.severidade === 'critical');

  return (
    <div className="space-y-6">
      {/* Header com estatísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-r from-red-50 to-red-100">
          <div className="p-4 text-center">
            <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="ri-alarm-warning-line text-white"></i>
            </div>
            <p className="text-2xl font-bold text-red-900">{criticalAlerts.length}</p>
            <p className="text-sm text-red-700">Críticos</p>
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-orange-50 to-orange-100">
          <div className="p-4 text-center">
            <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="ri-notification-3-line text-white"></i>
            </div>
            <p className="text-2xl font-bold text-orange-900">{activeAlerts.length}</p>
            <p className="text-sm text-orange-700">Ativos</p>
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-blue-100">
          <div className="p-4 text-center">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="ri-settings-3-line text-white"></i>
            </div>
            <p className="text-2xl font-bold text-blue-900">{alertRules.filter(r => r.ativo).length}</p>
            <p className="text-sm text-blue-700">Regras Ativas</p>
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-green-50 to-green-100">
          <div className="p-4 text-center">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="ri-check-double-line text-white"></i>
            </div>
            <p className="text-2xl font-bold text-green-900">94%</p>
            <p className="text-sm text-green-700">Precisão</p>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'alerts', name: 'Alertas Ativos', icon: 'ri-notification-2-line' },
            { id: 'rules', name: 'Regras', icon: 'ri-settings-3-line' },
            { id: 'config', name: 'Configurações', icon: 'ri-tools-line' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <i className={tab.icon}></i>
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Conteúdo das tabs */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="p-6">
                    <div className="h-4 bg-gray-200 rounded mb-4"></div>
                    <div className="h-6 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </Card>
              ))}
            </div>
          ) : activeAlerts.length === 0 ? (
            <Card>
              <div className="p-8 text-center">
                <i className="ri-notification-off-line text-4xl text-gray-400 mb-4 block"></i>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum alerta ativo</h3>
                <p className="text-gray-500">Todos os alertas foram processados ou não há condições atendidas</p>
              </div>
            </Card>
          ) : (
            activeAlerts.map((alert) => (
              <Card key={alert.id} className="border-l-4 border-l-blue-500">
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getSeverityColor(alert.severidade)}`}>
                          <i className={`${getSeverityIcon(alert.severidade)} mr-1`}></i>
                          {alert.severidade.toUpperCase()}
                        </span>
                        {alert.ncm && (
                          <span className="ml-2 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            NCM: {alert.ncm}
                          </span>
                        )}
                        {alert.pais_origem && (
                          <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                            {alert.pais_origem}
                          </span>
                        )}
                      </div>
                      
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{alert.titulo}</h3>
                      <p className="text-gray-600 mb-4">{alert.descricao}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        {alert.valor_impacto && (
                          <div>
                            <p className="text-gray-500">Impacto Financeiro</p>
                            <p className="font-medium text-green-600">{formatCurrency(alert.valor_impacto)}</p>
                          </div>
                        )}
                        
                        {alert.percentual_variacao && (
                          <div>
                            <p className="text-gray-500">Variação</p>
                            <p className={`font-medium ${alert.percentual_variacao > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {alert.percentual_variacao > 0 ? '+' : ''}{alert.percentual_variacao.toFixed(1)}%
                            </p>
                          </div>
                        )}
                        
                        <div>
                          <p className="text-gray-500">Criado em</p>
                          <p className="font-medium">{new Date(alert.data_criacao).toLocaleString('pt-BR')}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="ml-4 flex flex-col space-y-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => dismissAlert(alert.id)}
                      >
                        <i className="ri-check-line mr-1"></i>
                        Dispensar
                      </Button>
                      
                      <Button variant="outline" size="sm">
                        <i className="ri-eye-line mr-1"></i>
                        Detalhes
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="space-y-6">
          <Card title="Regras de Alerta Configuradas">
            <div className="space-y-4">
              {alertRules.map((rule) => (
                <div key={rule.id} className="flex items-start justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <h4 className="font-medium text-gray-900">{rule.nome}</h4>
                      <div className={`ml-2 w-2 h-2 rounded-full ${rule.ativo ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{rule.descricao}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {rule.condicoes.ncm && (
                        <div>
                          <span className="text-gray-500">NCM: </span>
                          <span className="font-medium">{rule.condicoes.ncm}</span>
                        </div>
                      )}
                      {rule.condicoes.pais && (
                        <div>
                          <span className="text-gray-500">País: </span>
                          <span className="font-medium">{rule.condicoes.pais}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-gray-500">Variação mín: </span>
                        <span className="font-medium">{rule.condicoes.variacao_minima}%</span>
                      </div>
                      {rule.condicoes.valor_minimo && (
                        <div>
                          <span className="text-gray-500">Valor mín: </span>
                          <span className="font-medium">{formatCurrency(rule.condicoes.valor_minimo)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="ml-4 flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleRule(rule.id)}
                    >
                      <i className={`${rule.ativo ? 'ri-pause-line' : 'ri-play-line'} mr-1`}></i>
                      {rule.ativo ? 'Pausar' : 'Ativar'}
                    </Button>
                    
                    <Button variant="outline" size="sm">
                      <i className="ri-edit-line mr-1"></i>
                      Editar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Criar Nova Regra">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome da Regra</label>
                  <input
                    type="text"
                    placeholder="Ex: Crescimento NCM Eletrônicos"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    value={newRule.nome || ''}
                    onChange={(e) => setNewRule({...newRule, nome: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Variação Mínima (%)</label>
                  <input
                    type="number"
                    placeholder="10"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    value={newRule.condicoes?.variacao_minima || ''}
                    onChange={(e) => setNewRule({
                      ...newRule, 
                      condicoes: {...newRule.condicoes, variacao_minima: Number(e.target.value)}
                    })}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
                <textarea
                  placeholder="Descreva quando este alerta deve ser disparado..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  rows={3}
                  value={newRule.descricao || ''}
                  onChange={(e) => setNewRule({...newRule, descricao: e.target.value})}
                />
              </div>
              
              <div className="flex justify-end">
                <Button onClick={createNewRule}>
                  <i className="ri-add-line mr-2"></i>
                  Criar Regra
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'config' && (
        <Card title="Configurações de Alertas">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-4">Notificações</h4>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" defaultChecked />
                    <span className="text-sm">Email para alertas críticos</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" defaultChecked />
                    <span className="text-sm">Notificações push no dashboard</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" />
                    <span className="text-sm">SMS para alertas críticos</span>
                  </label>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-4">Frequência</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Verificação automática</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
                      <option>Tempo real</option>
                      <option>A cada 15 minutos</option>
                      <option>A cada hora</option>
                      <option>Diariamente</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Resumo diário</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
                      <option>08:00 - Manhã</option>
                      <option>18:00 - Final do dia</option>
                      <option>Desabilitado</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="pt-6 border-t border-gray-200">
              <Button>
                <i className="ri-save-line mr-2"></i>
                Salvar Configurações
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}