'use client';

import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface ImportAlert {
  id: string;
  type: 'ncm_surge' | 'price_drop' | 'new_opportunity' | 'regulation_change' | 'seasonal_peak';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  impact: string;
  recommendation: string;
  ncm?: string;
  state?: string;
  value?: number;
  change?: number;
  deadline?: string;
  createdAt: string;
  source: string;
  isRead: boolean;
}

interface ImportAlertsProps {
  filters: any;
}

export default function ImportAlerts({ filters }: ImportAlertsProps) {
  const [alerts, setAlerts] = useState<ImportAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPriority, setSelectedPriority] = useState('all');

  useEffect(() => {
    fetchAlerts();
  }, [filters]);

  const fetchAlerts = async () => {
    setLoading(true);

    // Simulação de alertas baseados em dados reais
    // Em produção, integrar com:
    // - Webhooks do ComexStat
    // - APIs de regulamentação da Receita Federal
    // - Monitoramento de preços de commodities
    
    const mockAlerts: ImportAlert[] = [
      {
        id: 'ALT-001',
        type: 'ncm_surge',
        title: 'Crescimento acelerado: NCM 8517.12.31',
        description: 'Importações de smartphones aumentaram 340% em SP nos últimos 7 dias',
        priority: 'high',
        impact: 'Oportunidade de entrada no mercado aquecido',
        recommendation: 'Considere aumentar volume de pedidos de smartphones premium',
        ncm: '8517.12.31',
        state: 'SP',
        value: 340,
        change: 340,
        createdAt: '2024-01-22T14:30:00Z',
        source: 'ComexStat API',
        isRead: false
      },
      {
        id: 'ALT-002',
        type: 'price_drop',
        title: 'Queda significativa de preços: Fones Bluetooth',
        description: 'Preço médio FOB caiu 28% no mercado chinês para NCM 8518.30.00',
        priority: 'high',
        impact: 'Aumento potencial de margem de lucro',
        recommendation: 'Reavaliar fornecedores e negociar novos contratos',
        ncm: '8518.30.00',
        value: 12.35,
        change: -28,
        createdAt: '2024-01-22T09:15:00Z',
        source: 'AliExpress Price Monitor',
        isRead: false
      },
      {
        id: 'ALT-003',
        type: 'regulation_change',
        title: 'Nova regulamentação: Produtos eletrônicos',
        description: 'ANATEL implementou novas regras para certificação de wearables',
        priority: 'medium',
        impact: 'Possível atraso na liberação de smartwatches',
        recommendation: 'Revisar documentação de certificação antes do próximo embarque',
        deadline: '2024-02-15',
        createdAt: '2024-01-21T16:20:00Z',
        source: 'ANATEL Official',
        isRead: true
      },
      {
        id: 'ALT-004',
        type: 'seasonal_peak',
        title: 'Pico sazonal: Produtos de iluminação',
        description: 'Período de alta demanda para decoração natalina em novembro',
        priority: 'medium',
        impact: 'Aumento de 150% na demanda esperado',
        recommendation: 'Antecipar pedidos para outubro para evitar ruptura de estoque',
        ncm: '9405.40.99',
        value: 150,
        createdAt: '2024-01-20T11:45:00Z',
        source: 'Mercado Livre Analytics',
        isRead: true
      },
      {
        id: 'ALT-005',
        type: 'new_opportunity',
        title: 'Nova oportunidade: Carregadores sem fio MG',
        description: 'Minas Gerais apresenta demanda reprimida para NCM 8504.40.90',
        priority: 'low',
        impact: 'Mercado inexplorado com potencial de R$ 2.3M/mês',
        recommendation: 'Avaliar distribuidores locais e estratégia de entrada',
        ncm: '8504.40.90',
        state: 'MG',
        value: 2.3,
        createdAt: '2024-01-19T08:30:00Z',
        source: 'Google Trends + ComexStat',
        isRead: false
      },
      {
        id: 'ALT-006',
        type: 'ncm_surge',
        title: 'Tendência emergente: Aspiradores robôs',
        description: 'Crescimento de 89% nas buscas por robôs aspiradores no RJ',
        priority: 'medium',
        impact: 'Segmento em expansão com concorrência baixa',
        recommendation: 'Investigar fornecedores confiáveis na China',
        ncm: '8508.11.00',
        state: 'RJ',
        change: 89,
        createdAt: '2024-01-18T13:10:00Z',
        source: 'Google Trends',
        isRead: true
      }
    ];

    // Aplicar filtros
    let filteredAlerts = mockAlerts;

    if (filters.state !== 'todos') {
      filteredAlerts = filteredAlerts.filter(alert => 
        !alert.state || alert.state === filters.state
      );
    }

    if (filters.ncmCode) {
      filteredAlerts = filteredAlerts.filter(alert => 
        alert.ncm && alert.ncm.includes(filters.ncmCode)
      );
    }

    if (selectedPriority !== 'all') {
      filteredAlerts = filteredAlerts.filter(alert => 
        alert.priority === selectedPriority
      );
    }

    setTimeout(() => {
      setAlerts(filteredAlerts);
      setLoading(false);
    }, 800);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'ncm_surge': return 'ri-trending-up-fill text-green-500';
      case 'price_drop': return 'ri-arrow-down-circle-fill text-blue-500';
      case 'new_opportunity': return 'ri-lightbulb-fill text-yellow-500';
      case 'regulation_change': return 'ri-file-shield-fill text-purple-500';
      case 'seasonal_peak': return 'ri-calendar-event-fill text-orange-500';
      default: return 'ri-information-fill text-gray-500';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'ncm_surge': return 'Alta de NCM';
      case 'price_drop': return 'Queda de Preço';
      case 'new_opportunity': return 'Nova Oportunidade';
      case 'regulation_change': return 'Regulamentação';
      case 'seasonal_peak': return 'Pico Sazonal';
      default: return 'Alerta';
    }
  };

  const markAsRead = (alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, isRead: true } : alert
      )
    );
  };

  const handleCreateRequest = (alert: ImportAlert) => {
    console.log('Criando solicitação baseada no alerta:', alert.id);
    alert(`Criando solicitação baseada no alerta: ${alert.title}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-16 bg-gray-200 rounded"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  const unreadCount = alerts.filter(alert => !alert.isRead).length;

  return (
    <div>
      {/* Controles */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Alertas de Mercado ({alerts.length})
          </h2>
          {unreadCount > 0 && (
            <span className="px-2 py-1 bg-red-100 text-red-800 text-sm rounded-full">
              {unreadCount} não lidos
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-sm text-gray-600">Prioridade:</label>
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded text-sm pr-8"
          >
            <option value="all">Todas</option>
            <option value="high">Alta</option>
            <option value="medium">Média</option>
            <option value="low">Baixa</option>
          </select>
        </div>
      </div>

      {/* Lista de Alertas */}
      <div className="space-y-4">
        {alerts.map((alert) => (
          <Card 
            key={alert.id} 
            className={`p-6 hover:shadow-lg transition-all ${
              !alert.isRead ? 'border-l-4 border-l-blue-500 bg-blue-50/30' : ''
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start space-x-3 flex-1">
                <div className="mt-1">
                  <i className={`${getTypeIcon(alert.type)} text-xl`}></i>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="font-semibold text-gray-900">{alert.title}</h3>
                    {!alert.isRead && (
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    )}
                  </div>
                  
                  <p className="text-gray-600 mb-3">{alert.description}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={`px-2 py-1 text-xs rounded-full border ${getPriorityColor(alert.priority)}`}>
                      {alert.priority === 'high' ? 'Alta Prioridade' : 
                       alert.priority === 'medium' ? 'Média Prioridade' : 'Baixa Prioridade'}
                    </span>
                    
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {getTypeLabel(alert.type)}
                    </span>
                    
                    {alert.ncm && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full font-mono">
                        NCM {alert.ncm}
                      </span>
                    )}
                    
                    {alert.state && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        {alert.state}
                      </span>
                    )}
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-3 mb-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 font-medium mb-1">Impacto:</p>
                        <p className="text-gray-900">{alert.impact}</p>
                      </div>
                      
                      <div>
                        <p className="text-gray-600 font-medium mb-1">Recomendação:</p>
                        <p className="text-gray-900">{alert.recommendation}</p>
                      </div>
                    </div>
                    
                    {alert.deadline && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-sm">
                          <i className="ri-calendar-line mr-2 text-red-500"></i>
                          <span className="text-gray-600">Prazo:</span>
                          <span className="font-medium text-red-600 ml-1">
                            {new Date(alert.deadline).toLocaleDateString('pt-BR')}
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{formatDate(alert.createdAt)}</span>
                    <span>Fonte: {alert.source}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 ml-4">
                {alert.value && (
                  <div className="text-right">
                    <p className="text-sm font-medium text-blue-600">
                      {alert.change !== undefined 
                        ? `${alert.change > 0 ? '+' : ''}${alert.change}%`
                        : `R$ ${alert.value}M`
                      }
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Ações */}
            <div className="flex items-center space-x-2 pt-3 border-t border-gray-200">
              {!alert.isRead && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => markAsRead(alert.id)}
                >
                  <i className="ri-check-line mr-2"></i>
                  Marcar como lido
                </Button>
              )}
              
              <Button
                size="sm"
                onClick={() => handleCreateRequest(alert)}
              >
                <i className="ri-add-line mr-2"></i>
                Criar Solicitação
              </Button>
              
              <Button size="sm" variant="outline">
                <i className="ri-share-line mr-2"></i>
                Compartilhar
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {alerts.length === 0 && (
        <div className="text-center py-12">
          <i className="ri-notification-off-line text-6xl text-gray-300 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhum alerta encontrado
          </h3>
          <p className="text-gray-600">
            Ajuste os filtros ou aguarde novos alertas serem gerados
          </p>
        </div>
      )}
    </div>
  );
}