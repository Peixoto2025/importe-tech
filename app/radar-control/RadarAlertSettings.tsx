'use client';

import { useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface AlertSettings {
  limitAlerts: {
    enabled: boolean;
    thresholds: {
      warning: number; // 70%
      critical: number; // 85%
      urgent: number; // 95%
    };
    notifications: {
      email: boolean;
      sms: boolean;
      whatsapp: boolean;
      dashboard: boolean;
    };
  };
  expirationAlerts: {
    enabled: boolean;
    daysBeforeExpiration: {
      first: number; // 90 dias
      second: number; // 60 dias
      final: number; // 30 dias
    };
    notifications: {
      email: boolean;
      sms: boolean;
      whatsapp: boolean;
      dashboard: boolean;
    };
  };
  frequency: 'daily' | 'weekly' | 'monthly';
  contacts: {
    email: string[];
    phone: string[];
    whatsapp: string[];
  };
}

export default function RadarAlertSettings() {
  const [settings, setSettings] = useState<AlertSettings>({
    limitAlerts: {
      enabled: true,
      thresholds: {
        warning: 70,
        critical: 85,
        urgent: 95
      },
      notifications: {
        email: true,
        sms: false,
        whatsapp: true,
        dashboard: true
      }
    },
    expirationAlerts: {
      enabled: true,
      daysBeforeExpiration: {
        first: 90,
        second: 60,
        final: 30
      },
      notifications: {
        email: true,
        sms: true,
        whatsapp: false,
        dashboard: true
      }
    },
    frequency: 'daily',
    contacts: {
      email: ['admin@techimports.com', 'financeiro@techimports.com'],
      phone: ['+5511999887766'],
      whatsapp: ['+5511999887766']
    }
  });

  const [newContact, setNewContact] = useState({ type: 'email', value: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert('Configurações de alertas salvas com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar:', error);
    } finally {
      setSaving(false);
    }
  };

  const addContact = () => {
    if (!newContact.value.trim()) return;
    
    setSettings(prev => ({
      ...prev,
      contacts: {
        ...prev.contacts,
        [newContact.type]: [...prev.contacts[newContact.type as keyof typeof prev.contacts], newContact.value]
      }
    }));
    
    setNewContact({ type: 'email', value: '' });
  };

  const removeContact = (type: keyof AlertSettings['contacts'], index: number) => {
    setSettings(prev => ({
      ...prev,
      contacts: {
        ...prev.contacts,
        [type]: prev.contacts[type].filter((_, i) => i !== index)
      }
    }));
  };

  const updateLimitThreshold = (threshold: keyof AlertSettings['limitAlerts']['thresholds'], value: number) => {
    setSettings(prev => ({
      ...prev,
      limitAlerts: {
        ...prev.limitAlerts,
        thresholds: {
          ...prev.limitAlerts.thresholds,
          [threshold]: value
        }
      }
    }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center mb-2">
            <i className="ri-notification-3-line mr-2 text-blue-600"></i>
            Configurações de Alertas RADAR
          </h2>
          <p className="text-gray-600">
            Configure quando e como receber alertas sobre limites e vencimentos do RADAR
          </p>
        </div>

        <div className="space-y-8">
          {/* Alertas de Limite */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Alertas de Limite</h3>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.limitAlerts.enabled}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    limitAlerts: { ...prev.limitAlerts, enabled: e.target.checked }
                  }))}
                  className="sr-only"
                />
                <div className={`relative inline-flex w-10 h-6 transition-colors duration-200 ease-in-out rounded-full ${
                  settings.limitAlerts.enabled ? 'bg-blue-600' : 'bg-gray-300'
                }`}>
                  <span className={`inline-block w-4 h-4 transition-transform duration-200 ease-in-out bg-white rounded-full transform ${
                    settings.limitAlerts.enabled ? 'translate-x-5' : 'translate-x-1'
                  } mt-1`} />
                </div>
              </label>
            </div>

            {settings.limitAlerts.enabled && (
              <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Aviso ({settings.limitAlerts.thresholds.warning}%)
                    </label>
                    <input
                      type="range"
                      min="50"
                      max="100"
                      value={settings.limitAlerts.thresholds.warning}
                      onChange={(e) => updateLimitThreshold('warning', parseInt(e.target.value))}
                      className="w-full h-2 bg-yellow-200 rounded-lg appearance-none cursor-pointer slider-thumb-yellow"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>50%</span>
                      <span>100%</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Crítico ({settings.limitAlerts.thresholds.critical}%)
                    </label>
                    <input
                      type="range"
                      min="70"
                      max="100"
                      value={settings.limitAlerts.thresholds.critical}
                      onChange={(e) => updateLimitThreshold('critical', parseInt(e.target.value))}
                      className="w-full h-2 bg-orange-200 rounded-lg appearance-none cursor-pointer slider-thumb-orange"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>70%</span>
                      <span>100%</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Urgente ({settings.limitAlerts.thresholds.urgent}%)
                    </label>
                    <input
                      type="range"
                      min="85"
                      max="100"
                      value={settings.limitAlerts.thresholds.urgent}
                      onChange={(e) => updateLimitThreshold('urgent', parseInt(e.target.value))}
                      className="w-full h-2 bg-red-200 rounded-lg appearance-none cursor-pointer slider-thumb-red"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>85%</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Canais de Notificação</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {Object.entries(settings.limitAlerts.notifications).map(([key, enabled]) => (
                      <label key={key} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={(e) => setSettings(prev => ({
                            ...prev,
                            limitAlerts: {
                              ...prev.limitAlerts,
                              notifications: {
                                ...prev.limitAlerts.notifications,
                                [key]: e.target.checked
                              }
                            }
                          }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm capitalize">{key === 'dashboard' ? 'Dashboard' : key}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Alertas de Vencimento */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Alertas de Vencimento</h3>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.expirationAlerts.enabled}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    expirationAlerts: { ...prev.expirationAlerts, enabled: e.target.checked }
                  }))}
                  className="sr-only"
                />
                <div className={`relative inline-flex w-10 h-6 transition-colors duration-200 ease-in-out rounded-full ${
                  settings.expirationAlerts.enabled ? 'bg-blue-600' : 'bg-gray-300'
                }`}>
                  <span className={`inline-block w-4 h-4 transition-transform duration-200 ease-in-out bg-white rounded-full transform ${
                    settings.expirationAlerts.enabled ? 'translate-x-5' : 'translate-x-1'
                  } mt-1`} />
                </div>
              </label>
            </div>

            {settings.expirationAlerts.enabled && (
              <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Primeiro Aviso
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        value={settings.expirationAlerts.daysBeforeExpiration.first}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          expirationAlerts: {
                            ...prev.expirationAlerts,
                            daysBeforeExpiration: {
                              ...prev.expirationAlerts.daysBeforeExpiration,
                              first: parseInt(e.target.value)
                            }
                          }
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min="1"
                        max="365"
                      />
                      <span className="text-sm text-gray-500">dias</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Segundo Aviso
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        value={settings.expirationAlerts.daysBeforeExpiration.second}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          expirationAlerts: {
                            ...prev.expirationAlerts,
                            daysBeforeExpiration: {
                              ...prev.expirationAlerts.daysBeforeExpiration,
                              second: parseInt(e.target.value)
                            }
                          }
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min="1"
                        max="365"
                      />
                      <span className="text-sm text-gray-500">dias</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Aviso Final
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        value={settings.expirationAlerts.daysBeforeExpiration.final}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          expirationAlerts: {
                            ...prev.expirationAlerts,
                            daysBeforeExpiration: {
                              ...prev.expirationAlerts.daysBeforeExpiration,
                              final: parseInt(e.target.value)
                            }
                          }
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min="1"
                        max="90"
                      />
                      <span className="text-sm text-gray-500">dias</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Canais de Notificação</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {Object.entries(settings.expirationAlerts.notifications).map(([key, enabled]) => (
                      <label key={key} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={(e) => setSettings(prev => ({
                            ...prev,
                            expirationAlerts: {
                              ...prev.expirationAlerts,
                              notifications: {
                                ...prev.expirationAlerts.notifications,
                                [key]: e.target.checked
                              }
                            }
                          }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm capitalize">{key === 'dashboard' ? 'Dashboard' : key}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Frequência de Verificação */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Frequência de Verificação</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { value: 'daily', label: 'Diária', desc: 'Verificação todos os dias úteis' },
                { value: 'weekly', label: 'Semanal', desc: 'Verificação às segundas-feiras' },
                { value: 'monthly', label: 'Mensal', desc: 'Verificação no dia 1º de cada mês' }
              ].map((option) => (
                <label
                  key={option.value}
                  className={`cursor-pointer border-2 rounded-lg p-4 transition-colors ${
                    settings.frequency === option.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    value={option.value}
                    checked={settings.frequency === option.value}
                    onChange={(e) => setSettings(prev => ({ ...prev, frequency: e.target.value as any }))}
                    className="sr-only"
                  />
                  <div className="text-center">
                    <h4 className="font-medium text-gray-900 mb-1">{option.label}</h4>
                    <p className="text-sm text-gray-600">{option.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Contatos */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Contatos para Alertas</h3>
            
            <div className="space-y-4">
              {/* Adicionar Novo Contato */}
              <div className="flex space-x-3">
                <select
                  value={newContact.type}
                  onChange={(e) => setNewContact(prev => ({ ...prev, type: e.target.value }))}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="email">E-mail</option>
                  <option value="phone">Telefone</option>
                  <option value="whatsapp">WhatsApp</option>
                </select>
                
                <input
                  type={newContact.type === 'email' ? 'email' : 'tel'}
                  value={newContact.value}
                  onChange={(e) => setNewContact(prev => ({ ...prev, value: e.target.value }))}
                  placeholder={
                    newContact.type === 'email' 
                      ? 'exemplo@empresa.com'
                      : '+5511999887766'
                  }
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                
                <Button onClick={addContact} size="sm" variant="outline">
                  <i className="ri-add-line mr-2"></i>
                  Adicionar
                </Button>
              </div>

              {/* Lista de Contatos */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(settings.contacts).map(([type, contacts]) => (
                  <div key={type}>
                    <h4 className="font-medium text-gray-900 mb-2 capitalize flex items-center">
                      <i className={`mr-2 ${
                        type === 'email' ? 'ri-mail-line' :
                        type === 'phone' ? 'ri-phone-line' :
                        'ri-whatsapp-line'
                      }`}></i>
                      {type === 'email' ? 'E-mails' : type === 'phone' ? 'Telefones' : 'WhatsApp'}
                    </h4>
                    
                    <div className="space-y-2">
                      {contacts.map((contact, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 rounded-lg p-2">
                          <span className="text-sm">{contact}</span>
                          <button
                            onClick={() => removeContact(type as keyof AlertSettings['contacts'], index)}
                            className="text-red-500 hover:text-red-700 p-1"
                          >
                            <i className="ri-close-line"></i>
                          </button>
                        </div>
                      ))}
                      
                      {contacts.length === 0 && (
                        <p className="text-sm text-gray-500 italic">Nenhum contato adicionado</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button variant="outline">
              <i className="ri-history-line mr-2"></i>
              Restaurar Padrões
            </Button>
            
            <Button onClick={handleSave} loading={saving}>
              <i className="ri-save-line mr-2"></i>
              Salvar Configurações
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}