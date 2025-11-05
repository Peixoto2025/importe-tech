'use client';

import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface RadarLimit {
  id: string;
  companyName: string;
  cnpj: string;
  radarType: 'Simplificado' | 'Limitado' | 'Ilimitado';
  annualLimit: number;
  usedAmount: number;
  remainingAmount: number;
  usagePercentage: number;
  expirationDate: string;
  daysUntilExpiration: number;
  status: 'Ativo' | 'Vencido' | 'Suspenso' | 'Cancelado';
  lastUpdate: string;
  transactions: Array<{
    id: string;
    date: string;
    description: string;
    amount: number;
    type: 'Importação' | 'Exportação';
    ncm: string;
    supplier: string;
  }>;
}

export default function RadarLimitControl() {
  const [radarLimits, setRadarLimits] = useState<RadarLimit[]>([]);
  const [selectedRadar, setSelectedRadar] = useState<RadarLimit | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertType, setAlertType] = useState<'limit' | 'expiration'>('limit');

  useEffect(() => {
    loadRadarData();
    checkAlerts();
  }, []);

  const loadRadarData = () => {
    // Dados mockados para demonstração
    const mockData: RadarLimit[] = [
      {
        id: '1',
        companyName: 'Tech Imports Ltda',
        cnpj: '12.345.678/0001-90',
        radarType: 'Limitado',
        annualLimit: 150000,
        usedAmount: 135000,
        remainingAmount: 15000,
        usagePercentage: 90,
        expirationDate: '2024-03-15',
        daysUntilExpiration: 45,
        status: 'Ativo',
        lastUpdate: '2024-01-29',
        transactions: [
          {
            id: 't1',
            date: '2024-01-25',
            description: 'Smartphones Android',
            amount: 45000,
            type: 'Importação',
            ncm: '8517.12.31',
            supplier: 'TechWorld Co.'
          },
          {
            id: 't2',
            date: '2024-01-20',
            description: 'Notebooks Dell',
            amount: 32000,
            type: 'Importação',
            ncm: '8471.30.12',
            supplier: 'Dell Inc.'
          }
        ]
      },
      {
        id: '2',
        companyName: 'Global Commerce S.A.',
        cnpj: '98.765.432/0001-10',
        radarType: 'Simplificado',
        annualLimit: 50000,
        usedAmount: 48500,
        remainingAmount: 1500,
        usagePercentage: 97,
        expirationDate: '2024-02-20',
        daysUntilExpiration: 22,
        status: 'Ativo',
        lastUpdate: '2024-01-28',
        transactions: [
          {
            id: 't3',
            date: '2024-01-28',
            description: 'Acessórios Eletrônicos',
            amount: 8500,
            type: 'Importação',
            ncm: '8518.30.00',
            supplier: 'Electronics Ltd.'
          }
        ]
      },
      {
        id: '3',
        companyName: 'Import Solutions Ltda',
        cnpj: '11.222.333/0001-44',
        radarType: 'Ilimitado',
        annualLimit: 0,
        usedAmount: 875000,
        remainingAmount: 0,
        usagePercentage: 0,
        expirationDate: '2024-12-31',
        daysUntilExpiration: 336,
        status: 'Ativo',
        lastUpdate: '2024-01-29',
        transactions: []
      }
    ];

    setRadarLimits(mockData);
  };

  const checkAlerts = () => {
    const alerts = radarLimits.filter(radar => 
      radar.usagePercentage >= 85 || radar.daysUntilExpiration <= 60
    );

    if (alerts.length > 0) {
      setShowAlert(true);
      // Determina o tipo de alerta mais crítico
      const hasLimitAlert = alerts.some(r => r.usagePercentage >= 85);
      const hasExpirationAlert = alerts.some(r => r.daysUntilExpiration <= 60);
      
      if (hasLimitAlert) {
        setAlertType('limit');
      } else if (hasExpirationAlert) {
        setAlertType('expiration');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ativo': return 'bg-green-100 text-green-800';
      case 'Vencido': return 'bg-red-100 text-red-800';
      case 'Suspenso': return 'bg-yellow-100 text-yellow-800';
      case 'Cancelado': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 95) return 'bg-red-500';
    if (percentage >= 85) return 'bg-yellow-500';
    if (percentage >= 70) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getExpirationColor = (days: number) => {
    if (days <= 30) return 'text-red-600';
    if (days <= 60) return 'text-yellow-600';
    return 'text-green-600';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const handleRenewalRequest = (radarId: string) => {
    alert(`Solicitação de renovação enviada para o RADAR ${radarId}. Nossa equipe entrará em contato em até 24 horas.`);
  };

  const handleLimitIncrease = (radarId: string) => {
    alert(`Solicitação de aumento de limite enviada para o RADAR ${radarId}. Análise será feita em até 48 horas.`);
  };

  return (
    <div className="space-y-6">
      {/* Alertas Críticos */}
      {showAlert && (
        <Card className="border-l-4 border-l-red-500 bg-red-50">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              <i className="ri-alarm-warning-line text-2xl text-red-600 mt-1"></i>
              <div>
                <h3 className="font-semibold text-red-900 mb-2">
                  {alertType === 'limit' ? '⚠️ Limite de RADAR Crítico!' : '📅 RADAR Próximo do Vencimento!'}
                </h3>
                {alertType === 'limit' ? (
                  <div className="space-y-1 text-sm text-red-800">
                    {radarLimits.filter(r => r.usagePercentage >= 85).map(radar => (
                      <p key={radar.id}>
                        • <strong>{radar.companyName}</strong>: {radar.usagePercentage}% do limite usado 
                        ({formatCurrency(radar.remainingAmount)} restantes)
                      </p>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-1 text-sm text-red-800">
                    {radarLimits.filter(r => r.daysUntilExpiration <= 60).map(radar => (
                      <p key={radar.id}>
                        • <strong>{radar.companyName}</strong>: Vence em {radar.daysUntilExpiration} dias 
                        ({radar.expirationDate})
                      </p>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex space-x-2">
                  <Button size="sm" className="bg-red-600 hover:bg-red-700">
                    <i className="ri-notification-line mr-1"></i>
                    Configurar Alertas
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setShowAlert(false)}>
                    Dispensar
                  </Button>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setShowAlert(false)}
              className="text-red-400 hover:text-red-600"
            >
              <i className="ri-close-line"></i>
            </button>
          </div>
        </Card>
      )}

      {/* Resumo Geral */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-3">
            <i className="ri-shield-check-line text-2xl text-blue-600"></i>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">RADARs Ativos</h3>
          <p className="text-2xl font-bold text-blue-600">
            {radarLimits.filter(r => r.status === 'Ativo').length}
          </p>
        </Card>

        <Card className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mx-auto mb-3">
            <i className="ri-alarm-warning-line text-2xl text-yellow-600"></i>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Próximos do Limite</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {radarLimits.filter(r => r.usagePercentage >= 85).length}
          </p>
        </Card>

        <Card className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-3">
            <i className="ri-time-line text-2xl text-red-600"></i>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Próximos Vencimentos</h3>
          <p className="text-2xl font-bold text-red-600">
            {radarLimits.filter(r => r.daysUntilExpiration <= 60).length}
          </p>
        </Card>

        <Card className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-3">
            <i className="ri-money-dollar-circle-line text-2xl text-green-600"></i>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Limite Total Disponível</h3>
          <p className="text-lg font-bold text-green-600">
            {formatCurrency(radarLimits.reduce((sum, r) => sum + r.remainingAmount, 0))}
          </p>
        </Card>
      </div>

      {/* Lista de RADARs */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <i className="ri-shield-line mr-2 text-blue-600"></i>
            Controle de Limites RADAR
          </h2>
          <Button variant="outline" size="sm">
            <i className="ri-download-line mr-2"></i>
            Exportar Relatório
          </Button>
        </div>

        <div className="space-y-4">
          {radarLimits.map((radar) => (
            <div 
              key={radar.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedRadar(selectedRadar?.id === radar.id ? null : radar)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="font-semibold text-gray-900">{radar.companyName}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(radar.status)}`}>
                      {radar.status}
                    </span>
                    <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                      {radar.radarType}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">CNPJ</p>
                      <p className="font-medium">{radar.cnpj}</p>
                    </div>
                    
                    {radar.radarType !== 'Ilimitado' && (
                      <>
                        <div>
                          <p className="text-gray-600">Limite Anual</p>
                          <p className="font-medium">{formatCurrency(radar.annualLimit)}</p>
                        </div>
                        
                        <div>
                          <p className="text-gray-600">Utilizado</p>
                          <p className="font-medium">{formatCurrency(radar.usedAmount)} ({radar.usagePercentage}%)</p>
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                            <div 
                              className={`h-2 rounded-full ${getUsageColor(radar.usagePercentage)}`}
                              style={{ width: `${Math.min(radar.usagePercentage, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-gray-600">Disponível</p>
                          <p className="font-medium text-green-600">{formatCurrency(radar.remainingAmount)}</p>
                        </div>
                      </>
                    )}

                    {radar.radarType === 'Ilimitado' && (
                      <div className="md:col-span-2">
                        <p className="text-gray-600">Total Operado</p>
                        <p className="font-medium text-blue-600">{formatCurrency(radar.usedAmount)}</p>
                      </div>
                    )}
                    
                    <div>
                      <p className="text-gray-600">Vencimento</p>
                      <p className={`font-medium ${getExpirationColor(radar.daysUntilExpiration)}`}>
                        {radar.expirationDate}
                      </p>
                      <p className="text-xs text-gray-500">
                        {radar.daysUntilExpiration} dias restantes
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  {radar.usagePercentage >= 85 && (
                    <i className="ri-alarm-warning-line text-xl text-yellow-500" title="Próximo do limite"></i>
                  )}
                  {radar.daysUntilExpiration <= 60 && (
                    <i className="ri-time-line text-xl text-red-500" title="Próximo do vencimento"></i>
                  )}
                  <i className={`ri-arrow-${selectedRadar?.id === radar.id ? 'up' : 'down'}-s-line text-gray-400`}></i>
                </div>
              </div>

              {/* Detalhes Expandidos */}
              {selectedRadar?.id === radar.id && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Ações Rápidas */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Ações Disponíveis</h4>
                      <div className="space-y-2">
                        {radar.daysUntilExpiration <= 90 && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="w-full justify-start"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRenewalRequest(radar.id);
                            }}
                          >
                            <i className="ri-refresh-line mr-2"></i>
                            Solicitar Renovação
                          </Button>
                        )}
                        
                        {radar.radarType !== 'Ilimitado' && radar.usagePercentage >= 70 && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="w-full justify-start"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLimitIncrease(radar.id);
                            }}
                          >
                            <i className="ri-arrow-up-line mr-2"></i>
                            Solicitar Aumento de Limite
                          </Button>
                        )}
                        
                        <Button size="sm" variant="outline" className="w-full justify-start">
                          <i className="ri-file-text-line mr-2"></i>
                          Gerar Relatório Detalhado
                        </Button>
                        
                        <Button size="sm" variant="outline" className="w-full justify-start">
                          <i className="ri-notification-3-line mr-2"></i>
                          Configurar Alertas
                        </Button>
                      </div>
                    </div>

                    {/* Transações Recentes */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Transações Recentes</h4>
                      {radar.transactions.length > 0 ? (
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {radar.transactions.map((transaction) => (
                            <div key={transaction.id} className="flex justify-between items-start text-sm p-2 bg-gray-50 rounded">
                              <div className="flex-1">
                                <p className="font-medium">{transaction.description}</p>
                                <p className="text-gray-600 text-xs">
                                  {transaction.date} • NCM: {transaction.ncm}
                                </p>
                                <p className="text-gray-600 text-xs">{transaction.supplier}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-medium text-blue-600">
                                  {formatCurrency(transaction.amount)}
                                </p>
                                <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">
                                  {transaction.type}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-sm">Nenhuma transação recente</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {radarLimits.length === 0 && (
          <div className="text-center py-12">
            <i className="ri-shield-line text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum RADAR encontrado</h3>
            <p className="text-gray-600 mb-4">Cadastre sua empresa para começar a monitorar os limites RADAR</p>
            <Button>
              <i className="ri-add-line mr-2"></i>
              Cadastrar RADAR
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}