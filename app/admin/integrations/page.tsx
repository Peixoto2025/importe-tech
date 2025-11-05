
'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: 'connected' | 'disconnected' | 'pending';
  category: 'verification' | 'payment' | 'marketplace' | 'logistics';
  features: string[];
  configFields: ConfigField[];
}

interface ConfigField {
  name: string;
  label: string;
  type: 'text' | 'password' | 'url' | 'select' | 'checkbox';
  placeholder?: string;
  required: boolean;
  options?: { label: string; value: string }[];
  description?: string;
}

interface ConnectedIntegration {
  id: string;
  integration_name: string;
  status: string;
  connected_at: string;
  last_sync?: string;
  config?: any;
}

export default function IntegrationsPage() {
  const [connectedIntegrations, setConnectedIntegrations] = useState<ConnectedIntegration[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectingTo, setConnectingTo] = useState<string | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [configValues, setConfigValues] = useState<Record<string, any>>({});

  const availableIntegrations: Integration[] = [
    // Verificação de Empresas
    {
      id: 'cnpj_verification',
      name: 'Verificação CNPJ',
      description: 'Verificação automática de empresas brasileiras via Receita Federal',
      icon: 'ri-shield-check-line',
      status: 'disconnected',
      category: 'verification',
      features: ['Dados da Receita Federal', 'Status da empresa', 'Histórico de atividades'],
      configFields: [
        {
          name: 'api_key',
          label: 'API Key',
          type: 'password',
          placeholder: 'Insira sua chave da API da Receita Federal',
          required: true,
          description: 'Chave de acesso da API oficial da Receita Federal'
        },
        {
          name: 'rate_limit',
          label: 'Limite de Consultas/Hora',
          type: 'select',
          required: true,
          options: [
            { label: '100 consultas/hora', value: '100' },
            { label: '500 consultas/hora', value: '500' },
            { label: '1000 consultas/hora', value: '1000' }
          ]
        }
      ]
    },
    {
      id: 'duns_verification',
      name: 'D&B Verification',
      description: 'Verificação global via Dun & Bradstreet',
      icon: 'ri-global-line',
      status: 'disconnected',
      category: 'verification',
      features: ['Verificação global', 'Credit score', 'Dados financeiros'],
      configFields: [
        {
          name: 'client_id',
          label: 'Client ID',
          type: 'text',
          placeholder: 'D&B Client ID',
          required: true
        },
        {
          name: 'client_secret',
          label: 'Client Secret',
          type: 'password',
          placeholder: 'D&B Client Secret',
          required: true
        },
        {
          name: 'environment',
          label: 'Ambiente',
          type: 'select',
          required: true,
          options: [
            { label: 'Sandbox', value: 'sandbox' },
            { label: 'Produção', value: 'production' }
          ]
        }
      ]
    },
    {
      id: 'alibaba_verification',
      name: 'Alibaba Verification',
      description: 'Verificação de fornecedores no Alibaba',
      icon: 'ri-store-2-line',
      status: 'disconnected',
      category: 'verification',
      features: ['Gold Supplier status', 'Trade Assurance', 'Histórico de transações'],
      configFields: [
        {
          name: 'app_key',
          label: 'App Key',
          type: 'text',
          placeholder: 'Alibaba App Key',
          required: true
        },
        {
          name: 'app_secret',
          label: 'App Secret',
          type: 'password',
          placeholder: 'Alibaba App Secret',
          required: true
        },
        {
          name: 'redirect_uri',
          label: 'Redirect URI',
          type: 'url',
          placeholder: 'https://seusite.com/callback',
          required: true
        }
      ]
    },

    // Sistemas de Pagamento
    {
      id: 'stripe_payment',
      name: 'Stripe',
      description: 'Processamento de pagamentos internacionais',
      icon: 'ri-bank-card-line',
      status: 'disconnected',
      category: 'payment',
      features: ['Pagamentos globais', 'Múltiplas moedas', 'Proteção contra fraude'],
      configFields: [
        {
          name: 'publishable_key',
          label: 'Publishable Key',
          type: 'text',
          placeholder: 'pk_live_...',
          required: true
        },
        {
          name: 'secret_key',
          label: 'Secret Key',
          type: 'password',
          placeholder: 'sk_live_...',
          required: true
        },
        {
          name: 'webhook_secret',
          label: 'Webhook Secret',
          type: 'password',
          placeholder: 'whsec_...',
          required: false,
          description: 'Secret para validar webhooks do Stripe'
        }
      ]
    },
    {
      id: 'paypal_payment',
      name: 'PayPal',
      description: 'Pagamentos via PayPal para fornecedores',
      icon: 'ri-paypal-line',
      status: 'disconnected',
      category: 'payment',
      features: ['Pagamentos instantâneos', 'Proteção do comprador', 'Múltiplas moedas'],
      configFields: [
        {
          name: 'client_id',
          label: 'Client ID',
          type: 'text',
          placeholder: 'PayPal Client ID',
          required: true
        },
        {
          name: 'client_secret',
          label: 'Client Secret',
          type: 'password',
          placeholder: 'PayPal Client Secret',
          required: true
        },
        {
          name: 'mode',
          label: 'Modo',
          type: 'select',
          required: true,
          options: [
            { label: 'Sandbox', value: 'sandbox' },
            { label: 'Live', value: 'live' }
          ]
        }
      ]
    },
    {
      id: 'wise_payment',
      name: 'Wise (TransferWise)',
      description: 'Transferências internacionais com taxas baixas',
      icon: 'ri-exchange-line',
      status: 'disconnected',
      category: 'payment',
      features: ['Taxas baixas', 'Transferências rápidas', 'Múltiplas moedas'],
      configFields: [
        {
          name: 'api_token',
          label: 'API Token',
          type: 'password',
          placeholder: 'Wise API Token',
          required: true
        },
        {
          name: 'profile_id',
          label: 'Profile ID',
          type: 'text',
          placeholder: 'ID do perfil Wise',
          required: true
        }
      ]
    },

    // Marketplaces
    {
      id: 'alibaba_marketplace',
      name: 'Alibaba.com',
      description: 'Sincronização com fornecedores do Alibaba',
      icon: 'ri-shopping-bag-3-line',
      status: 'disconnected',
      category: 'marketplace',
      features: ['Sincronização de produtos', 'Dados de fornecedores', 'Histórico de pedidos'],
      configFields: [
        {
          name: 'app_key',
          label: 'App Key',
          type: 'text',
          placeholder: 'Alibaba App Key',
          required: true
        },
        {
          name: 'app_secret',
          label: 'App Secret',
          type: 'password',
          placeholder: 'Alibaba App Secret',
          required: true
        },
        {
          name: 'access_token',
          label: 'Access Token',
          type: 'password',
          placeholder: 'Token de acesso OAuth',
          required: true
        },
        {
          name: 'auto_sync',
          label: 'Sincronização Automática',
          type: 'checkbox',
          required: false,
          description: 'Sincronizar dados automaticamente a cada 6 horas'
        }
      ]
    },
    {
      id: 'made_in_china',
      name: 'Made-in-China.com',
      description: 'Integração com o marketplace Made-in-China',
      icon: 'ri-building-2-line',
      status: 'disconnected',
      category: 'marketplace',
      features: ['Catálogo de produtos', 'Dados de fornecedores', 'Comparação de preços'],
      configFields: [
        {
          name: 'api_key',
          label: 'API Key',
          type: 'password',
          placeholder: 'Made-in-China API Key',
          required: true
        },
        {
          name: 'user_id',
          label: 'User ID',
          type: 'text',
          placeholder: 'ID do usuário',
          required: true
        }
      ]
    },
    {
      id: 'global_sources',
      name: 'Global Sources',
      description: 'Conecte-se com fornecedores via Global Sources',
      icon: 'ri-earth-line',
      status: 'disconnected',
      category: 'marketplace',
      features: ['Fornecedores verificados', 'Produtos certificados', 'Trade shows'],
      configFields: [
        {
          name: 'client_key',
          label: 'Client Key',
          type: 'text',
          placeholder: 'Global Sources Client Key',
          required: true
        },
        {
          name: 'client_secret',
          label: 'Client Secret',
          type: 'password',
          placeholder: 'Global Sources Client Secret',
          required: true
        }
      ]
    },

    // Logística e Frete
    {
      id: 'dhl_shipping',
      name: 'DHL',
      description: 'Cálculo de frete e rastreamento DHL',
      icon: 'ri-truck-line',
      status: 'disconnected',
      category: 'logistics',
      features: ['Cálculo de frete', 'Rastreamento', 'Pickup automático'],
      configFields: [
        {
          name: 'api_key',
          label: 'API Key',
          type: 'password',
          placeholder: 'DHL API Key',
          required: true
        },
        {
          name: 'account_number',
          label: 'Número da Conta',
          type: 'text',
          placeholder: 'Número da conta DHL',
          required: true
        },
        {
          name: 'test_mode',
          label: 'Modo de Teste',
          type: 'checkbox',
          required: false,
          description: 'Usar ambiente de teste'
        }
      ]
    },
    {
      id: 'fedex_shipping',
      name: 'FedEx',
      description: 'Integração completa com FedEx',
      icon: 'ri-plane-line',
      status: 'disconnected',
      category: 'logistics',
      features: ['Express shipping', 'Rastreamento detalhado', 'Seguros'],
      configFields: [
        {
          name: 'key',
          label: 'FedEx Key',
          type: 'password',
          placeholder: 'FedEx Web Services Key',
          required: true
        },
        {
          name: 'password',
          label: 'Password',
          type: 'password',
          placeholder: 'FedEx Password',
          required: true
        },
        {
          name: 'account_number',
          label: 'Account Number',
          type: 'text',
          placeholder: 'Número da conta FedEx',
          required: true
        },
        {
          name: 'meter_number',
          label: 'Meter Number',
          type: 'text',
          placeholder: 'FedEx Meter Number',
          required: true
        }
      ]
    },
    {
      id: 'freight_forwarder',
      name: 'Freight Forwarders',
      description: 'Rede de despachantes aduaneiros',
      icon: 'ri-ship-line',
      status: 'disconnected',
      category: 'logistics',
      features: ['Desembaraço aduaneiro', 'Frete marítimo', 'Documentação'],
      configFields: [
        {
          name: 'partner_code',
          label: 'Código do Parceiro',
          type: 'text',
          placeholder: 'Código identificador do parceiro',
          required: true
        },
        {
          name: 'api_endpoint',
          label: 'API Endpoint',
          type: 'url',
          placeholder: 'https://api.partner.com',
          required: true
        },
        {
          name: 'auth_token',
          label: 'Token de Autenticação',
          type: 'password',
          placeholder: 'Token de acesso',
          required: true
        }
      ]
    }
  ];

  useEffect(() => {
    loadConnectedIntegrations();
  }, []);

  const loadConnectedIntegrations = async () => {
    try {
      setLoading(true);
      // Simulação de carregamento das integrações conectadas
      await new Promise(resolve => setTimeout(resolve, 1000));
      setConnectedIntegrations([]);
    } catch (error) {
      console.error('Erro ao carregar integrações:', error);
    } finally {
      setLoading(false);
    }
  };

  const openConfigModal = (integration: Integration) => {
    setSelectedIntegration(integration);
    setConfigValues({});
    setShowConfigModal(true);
  };

  const handleConfigSubmit = async () => {
    if (!selectedIntegration) return;

    try {
      setConnectingTo(selectedIntegration.id);
      
      // Validar campos obrigatórios
      const requiredFields = selectedIntegration.configFields.filter(field => field.required);
      const missingFields = requiredFields.filter(field => !configValues[field.name]);
      
      if (missingFields.length > 0) {
        alert(`Preencha os campos obrigatórios: ${missingFields.map(f => f.label).join(', ')}`);
        return;
      }

      // Simulação de conexão com configuração
      console.log('Conectando integração:', selectedIntegration.name, 'Config:', configValues);
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Adicionar à lista de conectadas
      setConnectedIntegrations(prev => [...prev, {
        id: selectedIntegration.id,
        integration_name: selectedIntegration.name,
        status: 'connected',
        connected_at: new Date().toISOString(),
        config: configValues
      }]);

      setShowConfigModal(false);
      setSelectedIntegration(null);
      setConfigValues({});
      
      alert(`${selectedIntegration.name} conectado com sucesso!`);

    } catch (error) {
      console.error('Erro ao conectar integração:', error);
      alert('Erro ao conectar integração. Verifique as configurações.');
    } finally {
      setConnectingTo(null);
    }
  };

  const disconnectIntegration = async (integrationId: string) => {
    try {
      setConnectedIntegrations(prev => 
        prev.filter(i => i.id !== integrationId)
      );
      alert('Integração desconectada com sucesso!');
    } catch (error) {
      console.error('Erro ao desconectar integração:', error);
      alert('Erro ao desconectar integração.');
    }
  };

  const isConnected = (integrationId: string) => {
    return connectedIntegrations.some(i => i.id === integrationId);
  };

  const getIntegrationsByCategory = (category: string) => {
    return availableIntegrations.filter(i => i.category === category);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const categories = [
    { id: 'verification', name: 'Verificação de Empresas', icon: 'ri-shield-check-line' },
    { id: 'payment', name: 'Sistemas de Pagamento', icon: 'ri-bank-card-line' },
    { id: 'marketplace', name: 'Marketplaces', icon: 'ri-store-2-line' },
    { id: 'logistics', name: 'Logística e Frete', icon: 'ri-truck-line' }
  ];

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Integrações Externas</h1>
          <p className="text-gray-600">Conecte-se com serviços externos para ampliar suas funcionalidades</p>
        </div>

        <div className="flex gap-3">
          <Button onClick={loadConnectedIntegrations} className="whitespace-nowrap">
            <i className="ri-refresh-line w-4 h-4 mr-2"></i>
            Atualizar
          </Button>
        </div>
      </div>

      {/* Status das Integrações */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {categories.map(category => {
          const categoryIntegrations = getIntegrationsByCategory(category.id);
          const connectedCount = categoryIntegrations.filter(i => isConnected(i.id)).length;
          
          return (
            <Card key={category.id} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <i className={`${category.icon} text-blue-600`}></i>
                    <p className="font-medium text-gray-900">{category.name}</p>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">
                    {connectedCount}/{categoryIntegrations.length}
                  </p>
                  <p className="text-sm text-gray-600">Conectadas</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Integrações por Categoria */}
      {categories.map(category => (
        <div key={category.id} className="space-y-4">
          <div className="flex items-center gap-3">
            <i className={`${category.icon} text-xl text-gray-700`}></i>
            <h2 className="text-xl font-semibold text-gray-900">{category.name}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {getIntegrationsByCategory(category.id).map(integration => {
              const connected = isConnected(integration.id);
              const connecting = connectingTo === integration.id;

              return (
                <Card key={integration.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <i className={`${integration.icon} text-blue-600 text-xl`}></i>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{integration.name}</h3>
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(connected ? 'connected' : 'disconnected')}`}>
                          {connected ? 'Conectado' : 'Desconectado'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4">{integration.description}</p>

                  <div className="space-y-2 mb-4">
                    <p className="text-sm font-medium text-gray-700">Recursos:</p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {integration.features.slice(0, 3).map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <i className="ri-check-line text-green-600 text-xs"></i>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-2">
                    {connected ? (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="flex-1"
                          onClick={() => disconnectIntegration(integration.id)}
                        >
                          <i className="ri-link-unlink w-4 h-4 mr-1"></i>
                          Desconectar
                        </Button>
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => openConfigModal(integration)}
                        >
                          <i className="ri-settings-3-line w-4 h-4 mr-1"></i>
                          Configurar
                        </Button>
                      </>
                    ) : (
                      <Button
                        className="w-full"
                        onClick={() => openConfigModal(integration)}
                        disabled={connecting}
                      >
                        {connecting ? (
                          <>
                            <i className="ri-loader-4-line w-4 h-4 mr-2 animate-spin"></i>
                            Conectando...
                          </>
                        ) : (
                          <>
                            <i className="ri-link w-4 h-4 mr-2"></i>
                            Conectar
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      ))}

      {/* Configuration Modal */}
      {showConfigModal && selectedIntegration && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className={`${selectedIntegration.icon} text-blue-600`}></i>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Configurar {selectedIntegration.name}
                  </h2>
                  <p className="text-sm text-gray-600">{selectedIntegration.description}</p>
                </div>
              </div>
              <button
                onClick={() => setShowConfigModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {selectedIntegration.configFields.map((field) => (
                <div key={field.name}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  
                  {field.type === 'select' ? (
                    <select
                      value={configValues[field.name] || ''}
                      onChange={(e) => setConfigValues(prev => ({ ...prev, [field.name]: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required={field.required}
                    >
                      <option value="">Selecione...</option>
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'checkbox' ? (
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={configValues[field.name] || false}
                        onChange={(e) => setConfigValues(prev => ({ ...prev, [field.name]: e.target.checked }))}
                        className="mr-3"
                      />
                      <span className="text-sm text-gray-700">{field.description}</span>
                    </label>
                  ) : (
                    <input
                      type={field.type}
                      placeholder={field.placeholder}
                      value={configValues[field.name] || ''}
                      onChange={(e) => setConfigValues(prev => ({ ...prev, [field.name]: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required={field.required}
                    />
                  )}
                  
                  {field.description && field.type !== 'checkbox' && (
                    <p className="text-xs text-gray-500 mt-1">{field.description}</p>
                  )}
                </div>
              ))}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-800 mb-2">
                  <i className="ri-information-line mr-2"></i>
                  Recursos Inclusos
                </h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  {selectedIntegration.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <i className="ri-check-line"></i>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
              <button
                onClick={() => setShowConfigModal(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfigSubmit}
                disabled={connectingTo === selectedIntegration.id}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {connectingTo === selectedIntegration.id ? (
                  <>
                    <i className="ri-loader-4-line mr-2 animate-spin"></i>
                    Conectando...
                  </>
                ) : (
                  <>
                    <i className="ri-link mr-2"></i>
                    Conectar Integração
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Integrações Conectadas Recentemente */}
      {connectedIntegrations.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Conectadas Recentemente</h2>
          
          <div className="space-y-3">
            {connectedIntegrations.slice(-3).map(integration => (
              <Card key={integration.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <i className="ri-check-line text-green-600"></i>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{integration.integration_name}</p>
                      <p className="text-sm text-gray-600">
                        Conectado em {new Date(integration.connected_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  
                  <span className="text-sm text-green-600 font-medium">Ativo</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
