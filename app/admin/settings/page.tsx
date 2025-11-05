'use client';

import { useState } from 'react';

interface SMTPConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  secure: boolean;
  from_name: string;
  from_email: string;
}

interface SLAConfig {
  plan: string;
  response_time: number;
  resolution_time: number;
  escalation_time: number;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  type: 'welcome' | 'request_received' | 'request_completed' | 'kyc_approved' | 'document_shared';
}

interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  events: string[];
  active: boolean;
  secret: string;
}

const mockSMTPConfig: SMTPConfig = {
  host: '',
  port: 587,
  username: '',
  password: '',
  secure: true,
  from_name: 'ImportPro',
  from_email: ''
};

const mockSLAConfigs: SLAConfig[] = [
  { plan: 'Básico', response_time: 24, resolution_time: 72, escalation_time: 48 },
  { plan: 'Premium', response_time: 12, resolution_time: 48, escalation_time: 24 },
  { plan: 'Enterprise', response_time: 4, resolution_time: 24, escalation_time: 12 }
];

const mockEmailTemplates: EmailTemplate[] = [
  {
    id: '1',
    name: 'Boas-vindas',
    subject: 'Bem-vindo ao ImportPro!',
    content: 'Olá {{nome}},\n\nSeja bem-vindo ao ImportPro! Estamos felizes em tê-lo conosco.\n\nEquipe ImportPro',
    type: 'welcome'
  },
  {
    id: '2',
    name: 'Solicitação Recebida',
    subject: 'Solicitação {{numero}} recebida',
    content: 'Olá {{nome}},\n\nRecebemos sua solicitação #{{numero}} e já iniciamos o processo de pesquisa.\n\nEquipe ImportPro',
    type: 'request_received'
  },
  {
    id: '3',
    name: 'KYC Aprovado',
    subject: 'Processo KYC aprovado',
    content: 'Olá {{nome}},\n\nSeu processo de verificação KYC foi aprovado com sucesso!\n\nEquipe ImportPro',
    type: 'kyc_approved'
  }
];

const mockWebhooks: WebhookConfig[] = [
  {
    id: '1',
    name: 'WhatsApp Business',
    url: 'https://api.whatsapp.business/webhook',
    events: ['request_created', 'request_completed', 'kyc_approved'],
    active: true,
    secret: 'whatsapp_secret_key'
  },
  {
    id: '2',
    name: 'Slack Notifications',
    url: 'https://hooks.slack.com/services/...',
    events: ['request_overdue', 'kyc_rejected'],
    active: false,
    secret: 'slack_webhook_secret'
  }
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'smtp' | 'sla' | 'email' | 'webhooks' | 'categories' | 'kyc' | 'notifications'>('smtp');
  const [smtpConfig, setSmtpConfig] = useState<SMTPConfig>(mockSMTPConfig);
  const [slaConfigs, setSlaConfigs] = useState<SLAConfig[]>(mockSLAConfigs);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>(mockEmailTemplates);
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>(mockWebhooks);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [testingEmail, setTestingEmail] = useState(false);

  const documentCategories = [
    'Identificação Pessoal',
    'Comprovante de Endereço',
    'Documentos Empresariais',
    'Documentos Financeiros',
    'Certidões e Declarações',
    'Contratos',
    'Certificados',
    'Outros'
  ];

  const kycFields = [
    { name: 'Nome Completo', required: true, type: 'text' },
    { name: 'CPF/CNPJ', required: true, type: 'document' },
    { name: 'Email', required: true, type: 'email' },
    { name: 'Telefone', required: true, type: 'phone' },
    { name: 'Endereço Completo', required: true, type: 'address' },
    { name: 'Renda Mensal', required: false, type: 'currency' },
    { name: 'Atividade Principal', required: true, type: 'text' }
  ];

  const handleSaveSMTP = async () => {
    try {
      console.log('Salvando configurações SMTP:', smtpConfig);
      // Aqui você salvaria no Supabase/backend
      alert('Configurações SMTP salvas com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar SMTP:', error);
      alert('Erro ao salvar configurações SMTP');
    }
  };

  const handleTestEmail = async () => {
    if (!smtpConfig.host || !smtpConfig.username || !smtpConfig.password) {
      alert('Preencha todas as configurações SMTP antes de testar');
      return;
    }

    try {
      setTestingEmail(true);
      // Simulação de teste de email
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert('Email de teste enviado com sucesso!');
    } catch (error) {
      console.error('Erro ao testar email:', error);
      alert('Erro ao enviar email de teste');
    } finally {
      setTestingEmail(false);
    }
  };

  const handleSaveSLA = (plan: string, config: Partial<SLAConfig>) => {
    setSlaConfigs(prev => prev.map(sla => 
      sla.plan === plan ? { ...sla, ...config } : sla
    ));
    console.log('SLA salvo:', plan, config);
  };

  const handleSaveTemplate = (template: EmailTemplate) => {
    if (template.id) {
      setEmailTemplates(prev => prev.map(t => t.id === template.id ? template : t));
    } else {
      const newTemplate = { ...template, id: Date.now().toString() };
      setEmailTemplates(prev => [...prev, newTemplate]);
    }
    setShowTemplateModal(false);
    setSelectedTemplate(null);
  };

  const handleTestWebhook = async (webhook: WebhookConfig) => {
    console.log('Testando webhook:', webhook.name);
    // Simular teste de webhook
    await new Promise(resolve => setTimeout(resolve, 1000));
    alert(`Webhook ${webhook.name} testado com sucesso!`);
  };

  const tabs = [
    { key: 'smtp', label: 'Configuração SMTP', icon: 'ri-mail-send-line' },
    { key: 'sla', label: 'SLAs por Plano', icon: 'ri-time-line' },
    { key: 'email', label: 'Templates de E-mail', icon: 'ri-mail-line' },
    { key: 'webhooks', label: 'Webhooks', icon: 'ri-webhook-line' },
    { key: 'categories', label: 'Categorias de Documento', icon: 'ri-folder-settings-line' },
    { key: 'kyc', label: 'Campos KYC', icon: 'ri-user-settings-line' },
    { key: 'notifications', label: 'Notificações', icon: 'ri-notification-settings-line' }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configurações do Sistema</h1>
          <p className="text-gray-600 mt-1">Gerencie SMTP, SLAs, templates, webhooks e configurações gerais</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="border-b border-gray-200">
          <div className="flex space-x-8 px-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center space-x-2 py-4 border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <i className={tab.icon}></i>
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* SMTP Configuration */}
          {activeTab === 'smtp' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Configuração do Servidor SMTP</h3>
                <div className="flex gap-3">
                  <button
                    onClick={handleTestEmail}
                    disabled={testingEmail}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {testingEmail ? (
                      <>
                        <i className="ri-loader-4-line mr-2 animate-spin"></i>
                        Testando...
                      </>
                    ) : (
                      <>
                        <i className="ri-mail-send-line mr-2"></i>
                        Testar Email
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleSaveSMTP}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    <i className="ri-save-line mr-2"></i>
                    Salvar Configurações
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Servidor SMTP *
                    </label>
                    <input
                      type="text"
                      placeholder="smtp.gmail.com"
                      value={smtpConfig.host}
                      onChange={(e) => setSmtpConfig(prev => ({ ...prev, host: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">Ex: smtp.gmail.com, smtp.outlook.com</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Porta *
                    </label>
                    <input
                      type="number"
                      placeholder="587"
                      value={smtpConfig.port}
                      onChange={(e) => setSmtpConfig(prev => ({ ...prev, port: parseInt(e.target.value) || 587 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">587 (TLS) ou 465 (SSL)</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome de Usuário *
                    </label>
                    <input
                      type="email"
                      placeholder="seu-email@gmail.com"
                      value={smtpConfig.username}
                      onChange={(e) => setSmtpConfig(prev => ({ ...prev, username: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Senha da Aplicação *
                    </label>
                    <input
                      type="password"
                      placeholder="••••••••••••••••"
                      value={smtpConfig.password}
                      onChange={(e) => setSmtpConfig(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">Use senha de aplicação, não a senha normal</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome do Remetente
                    </label>
                    <input
                      type="text"
                      placeholder="ImportPro"
                      value={smtpConfig.from_name}
                      onChange={(e) => setSmtpConfig(prev => ({ ...prev, from_name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email do Remetente
                    </label>
                    <input
                      type="email"
                      placeholder="noreply@importpro.com"
                      value={smtpConfig.from_email}
                      onChange={(e) => setSmtpConfig(prev => ({ ...prev, from_email: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={smtpConfig.secure}
                        onChange={(e) => setSmtpConfig(prev => ({ ...prev, secure: e.target.checked }))}
                        className="mr-3"
                      />
                      <span className="text-sm text-gray-700">Conexão Segura (TLS/SSL)</span>
                    </label>
                  </div>

                  {/* Informações Importantes */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-medium text-yellow-800 mb-2">
                      <i className="ri-information-line mr-2"></i>
                      Configurações Importantes
                    </h4>
                    <ul className="text-sm text-yellow-700 space-y-1">
                      <li>• Para Gmail: Use senha de aplicação em vez da senha normal</li>
                      <li>• Para Outlook: Habilite autenticação de dois fatores</li>
                      <li>• Porta 587 com TLS é recomendada</li>
                      <li>• Teste sempre antes de salvar</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Email Templates */}
          {activeTab === 'email' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Templates de E-mail</h3>
                <button
                  onClick={() => {
                    setSelectedTemplate(null);
                    setShowTemplateModal(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <i className="ri-add-line mr-2"></i>
                  Novo Template
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {emailTemplates.map((template) => (
                  <div key={template.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-gray-900">{template.name}</h4>
                      <button
                        onClick={() => {
                          setSelectedTemplate(template);
                          setShowTemplateModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <i className="ri-edit-line"></i>
                      </button>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm font-medium text-gray-700">Assunto:</span>
                        <p className="text-sm text-gray-900">{template.subject}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-700">Tipo:</span>
                        <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {template.type}
                        </span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-700">Conteúdo:</span>
                        <p className="text-sm text-gray-600 line-clamp-3 mt-1">{template.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Webhooks */}
          {activeTab === 'webhooks' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Configuração de Webhooks</h3>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <i className="ri-add-line mr-2"></i>
                  Novo Webhook
                </button>
              </div>
              
              <div className="space-y-4">
                {webhooks.map((webhook) => (
                  <div key={webhook.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <h4 className="text-lg font-semibold text-gray-900">{webhook.name}</h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          webhook.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {webhook.active ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleTestWebhook(webhook)}
                          className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 transition-colors"
                        >
                          Testar
                        </button>
                        <button className="text-blue-600 hover:text-blue-700">
                          <i className="ri-edit-line"></i>
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm font-medium text-gray-700">URL:</span>
                        <p className="text-sm text-gray-900 break-all">{webhook.url}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-700">Eventos:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {webhook.events.map((event, i) => (
                            <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                              {event}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Document Categories */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Categorias de Documentos</h3>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <i className="ri-add-line mr-2"></i>
                  Nova Categoria
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {documentCategories.map((category, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <span className="font-medium text-gray-900">{category}</span>
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-700">
                        <i className="ri-edit-line"></i>
                      </button>
                      <button className="text-red-600 hover:text-red-700">
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* KYC Fields */}
          {activeTab === 'kyc' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Campos do Processo KYC</h3>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <i className="ri-add-line mr-2"></i>
                  Novo Campo
                </button>
              </div>
              
              <div className="space-y-4">
                {kycFields.map((field, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <span className="font-medium text-gray-900">{field.name}</span>
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                        {field.type}
                      </span>
                      {field.required && (
                        <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                          Obrigatório
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-700">
                        <i className="ri-edit-line"></i>
                      </button>
                      <button className="text-red-600 hover:text-red-700">
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Configurações de Notificação</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Notificações por E-mail</h4>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="mr-3" />
                      <span className="text-gray-700">Nova solicitação recebida</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="mr-3" />
                      <span className="text-gray-700">Vencimento próximo</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span className="text-gray-700">Novo documento do cliente</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="mr-3" />
                      <span className="text-gray-700">Mudança de status KYC</span>
                    </label>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Notificações por WhatsApp</h4>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span className="text-gray-700">Nova solicitação recebida</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="mr-3" />
                      <span className="text-gray-700">Vencimento próximo</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span className="text-gray-700">Novo documento do cliente</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="mr-3" />
                      <span className="text-gray-700">Mudança de status KYC</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Template Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                {selectedTemplate ? 'Editar Template' : 'Novo Template'}
              </h2>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nome do Template</label>
                <input
                  type="text"
                  defaultValue={selectedTemplate?.name || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Assunto</label>
                <input
                  type="text"
                  defaultValue={selectedTemplate?.subject || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tipo</label>
                <select
                  defaultValue={selectedTemplate?.type || 'welcome'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="welcome">Boas-vindas</option>
                  <option value="request_received">Solicitação Recebida</option>
                  <option value="request_completed">Solicitação Concluída</option>
                  <option value="kyc_approved">KYC Aprovado</option>
                  <option value="document_shared">Documento Compartilhado</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Conteúdo</label>
                <textarea
                  rows={8}
                  defaultValue={selectedTemplate?.content || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-600 mt-1">
                  Use variáveis como {`{{nome}}`}, {`{{numero}}`}, etc.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
              <button
                onClick={() => setShowTemplateModal(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Salvar Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}