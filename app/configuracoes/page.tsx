
'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';

export default function ConfiguracoesPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'perfil' | 'notificacoes' | 'preferencias' | 'seguranca'>('perfil');
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(1);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  
  // Dados do perfil
  const [perfilData, setPerfilData] = useState({
    nome: 'João Silva',
    email: 'joao.silva@empresa.com',
    telefone: '+55 11 99999-9999',
    empresa: 'Silva Importações Ltda',
    cargo: 'Diretor de Importação',
    documento: '123.456.789-10'
  });

  // Configurações de notificação
  const [notificationSettings, setNotificationSettings] = useState({
    emailRequests: true,
    pushUpdates: true,
    weeklyReports: false,
    smsAlerts: true,
    systemUpdates: false
  });

  // Configurações de preferências
  const [preferences, setPreferences] = useState({
    language: 'pt-BR',
    timezone: 'America/Sao_Paulo',
    currency: 'BRL',
    dateFormat: 'DD/MM/AAAA',
    theme: 'light'
  });

  // Formulário de senha
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const avatarOptions = [
    { id: 1, icon: 'ri-user-line', color: 'from-blue-500 to-purple-600' },
    { id: 2, icon: 'ri-user-smile-line', color: 'from-green-500 to-blue-600' },
    { id: 3, icon: 'ri-user-star-line', color: 'from-purple-500 to-pink-600' },
    { id: 4, icon: 'ri-user-heart-line', color: 'from-red-500 to-orange-600' },
    { id: 5, icon: 'ri-account-circle-line', color: 'from-indigo-500 to-purple-600' },
    { id: 6, icon: 'ri-user-3-line', color: 'from-teal-500 to-cyan-600' }
  ];

  // User mock data
  const user = {
    name: 'João Silva',
    plan: 'Prata',
    type: 'client' as const
  };

  // Calcular força da senha
  useEffect(() => {
    const password = passwordForm.newPassword;
    let strength = 0;
    
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    
    setPasswordStrength(strength);
  }, [passwordForm.newPassword]);

  const handlePerfilSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Perfil atualizado com sucesso!');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('As senhas não coincidem');
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      alert('A nova senha deve ter pelo menos 8 caracteres');
      return;
    }
    alert('Senha alterada com sucesso!');
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  const handleNotificationsSave = () => {
    alert('Configurações de notificação salvas com sucesso!');
  };

  const handlePreferencesSave = () => {
    alert('Preferências salvas com sucesso!');
  };

  const confirmLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    router.push('/auth/login');
  };

  const getPasswordStrengthText = () => {
    switch (passwordStrength) {
      case 0:
      case 1: return { text: 'Muito fraca', color: 'text-red-600' };
      case 2: return { text: 'Fraca', color: 'text-orange-600' };
      case 3: return { text: 'Média', color: 'text-yellow-600' };
      case 4: return { text: 'Forte', color: 'text-green-600' };
      case 5: return { text: 'Muito forte', color: 'text-green-700' };
      default: return { text: '', color: '' };
    }
  };

  const getPasswordStrengthWidth = () => {
    return `${(passwordStrength / 5) * 100}%`;
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 1) return 'bg-red-500';
    if (passwordStrength <= 2) return 'bg-orange-500';
    if (passwordStrength <= 3) return 'bg-yellow-500';
    if (passwordStrength <= 4) return 'bg-green-500';
    return 'bg-green-600';
  };

  const handleLogout = () => {
    setIsLogoutModalOpen(true);
  };

  const handleHelpSupport = () => {
    alert('Função de Ajuda e Suporte será implementada em breve!');
  };

  const handleChangePassword = () => {
    router.push('/configuracoes');
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-4">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg border border-blue-100 overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            {/* Menu Lateral */}
            <div className="lg:w-64 bg-gradient-to-b from-slate-50 to-blue-50 border-r-2 border-blue-100">
              <div className="p-6">
                <h1 className="text-2xl font-bold text-slate-900 mb-6">Configurações</h1>
                
                <nav className="space-y-2">
                  <button
                    onClick={() => setActiveTab('perfil')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      activeTab === 'perfil'
                        ? 'bg-gradient-to-r from-red-50 to-blue-50 text-blue-700 border-r-2 border-blue-700'
                        : 'text-slate-700 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <i className={`ri-user-settings-line ${activeTab === 'perfil' ? 'text-blue-700' : 'text-slate-500'}`}></i>
                    <span className="font-medium">Perfil</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('notificacoes')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      activeTab === 'notificacoes'
                        ? 'bg-gradient-to-r from-red-50 to-blue-50 text-blue-700 border-r-2 border-blue-700'
                        : 'text-slate-700 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <i className={`ri-notification-line ${activeTab === 'notificacoes' ? 'text-blue-700' : 'text-slate-500'}`}></i>
                    <span className="font-medium">Notificações</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('preferencias')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      activeTab === 'preferencias'
                        ? 'bg-gradient-to-r from-red-50 to-blue-50 text-blue-700 border-r-2 border-blue-700'
                        : 'text-slate-700 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <i className={`ri-settings-3-line ${activeTab === 'preferencias' ? 'text-blue-700' : 'text-slate-500'}`}></i>
                    <span className="font-medium">Preferências</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('seguranca')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      activeTab === 'seguranca'
                        ? 'bg-gradient-to-r from-red-50 to-blue-50 text-blue-700 border-r-2 border-blue-700'
                        : 'text-slate-700 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <i className={`ri-lock-password-line ${activeTab === 'seguranca' ? 'text-blue-700' : 'text-slate-500'}`}></i>
                    <span className="font-medium">Segurança</span>
                  </button>

                  <div className="border-t-2 border-blue-100 my-4"></div>

                  <button
                    onClick={() => setIsLogoutModalOpen(true)}
                    className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left text-red-600 hover:bg-red-50"
                  >
                    <i className="ri-logout-circle-line"></i>
                    <span className="font-medium">Sair</span>
                  </button>
                </nav>
              </div>
            </div>

            {/* Conteúdo Principal */}
            <div className="flex-1 p-8">
              {/* Tab Perfil */}
              {activeTab === 'perfil' && (
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">Perfil do Usuário</h2>
                      <p className="text-slate-600 mt-1">Gerencie suas informações pessoais e foto do perfil</p>
                    </div>
                  </div>

                  {/* Avatar Section */}
                  <div className="mb-8 p-6 bg-gradient-to-r from-slate-50 to-blue-50 border border-blue-100 rounded-xl">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Foto do Perfil</h3>
                    <div className="flex items-center space-x-6">
                      <div className={`w-20 h-20 bg-gradient-to-r ${avatarOptions.find(a => a.id === selectedAvatar)?.color || 'from-red-500 to-blue-600'} rounded-full flex items-center justify-center text-white shadow-lg`}>
                        <i className={`${avatarOptions.find(a => a.id === selectedAvatar)?.icon || 'ri-user-line'} text-3xl`}></i>
                      </div>
                      <div>
                        <button
                          onClick={() => setIsAvatarModalOpen(true)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-md whitespace-nowrap"
                        >
                          <i className="ri-camera-line mr-2"></i>
                          Alterar Foto
                        </button>
                        <p className="text-sm text-slate-500 mt-2">Escolha entre 6 avatares únicos disponíveis</p>
                      </div>
                    </div>
                  </div>

                  {/* Formulário de Perfil */}
                  <form onSubmit={handlePerfilSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Nome Completo</label>
                        <input
                          type="text"
                          value={perfilData.nome}
                          onChange={(e) => setPerfilData({ ...perfilData, nome: e.target.value })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                        <input
                          type="email"
                          value={perfilData.email}
                          onChange={(e) => setPerfilData({ ...perfilData, email: e.target.value })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Telefone</label>
                        <input
                          type="tel"
                          value={perfilData.telefone}
                          onChange={(e) => setPerfilData({ ...perfilData, telefone: e.target.value })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Documento (CPF/CNPJ)</label>
                        <input
                          type="text"
                          value={perfilData.documento}
                          onChange={(e) => setPerfilData({ ...perfilData, documento: e.target.value })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Empresa</label>
                        <input
                          type="text"
                          value={perfilData.empresa}
                          onChange={(e) => setPerfilData({ ...perfilData, empresa: e.target.value })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Cargo</label>
                        <input
                          type="text"
                          value={perfilData.cargo}
                          onChange={(e) => setPerfilData({ ...perfilData, cargo: e.target.value })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium whitespace-nowrap shadow-md"
                      >
                        <i className="ri-save-line mr-2"></i>
                        Salvar Alterações
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Tab Notificações */}
              {activeTab === 'notificacoes' && (
                <div>
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">Notificações</h2>
                    <p className="text-slate-600 mt-1">Configure como e quando você deseja receber notificações</p>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-gradient-to-r from-slate-50 to-blue-50 border border-blue-100 p-6 rounded-xl">
                      <h3 className="text-lg font-semibold text-slate-900 mb-4">Notificações por Email</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium text-slate-900">Novas solicitações</span>
                            <p className="text-sm text-slate-600">Receba emails quando uma nova solicitação for criada</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={notificationSettings.emailRequests}
                              onChange={(e) => setNotificationSettings({
                                ...notificationSettings,
                                emailRequests: e.target.checked
                              })}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium text-slate-900">Relatórios semanais</span>
                            <p className="text-sm text-slate-600">Resumo semanal das suas atividades de importação</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={notificationSettings.weeklyReports}
                              onChange={(e) => setNotificationSettings({
                                ...notificationSettings,
                                weeklyReports: e.target.checked
                              })}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium text-slate-900">Atualizações do sistema</span>
                            <p className="text-sm text-slate-600">Notificações sobre novas funcionalidades e melhorias</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={notificationSettings.systemUpdates}
                              onChange={(e) => setNotificationSettings({
                                ...notificationSettings,
                                systemUpdates: e.target.checked
                              })}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-slate-50 to-blue-50 border border-blue-100 p-6 rounded-xl">
                      <h3 className="text-lg font-semibold text-slate-900 mb-4">Notificações Push</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium text-slate-900">Atualizações de status</span>
                            <p className="text-sm text-slate-600">Notificações instantâneas sobre mudanças de status</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={notificationSettings.pushUpdates}
                              onChange={(e) => setNotificationSettings({
                                ...notificationSettings,
                                pushUpdates: e.target.checked
                              })}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium text-slate-900">Alertas SMS</span>
                            <p className="text-sm text-slate-600">Mensagens SMS para alertas críticos</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={notificationSettings.smsAlerts}
                              onChange={(e) => setNotificationSettings({
                                ...notificationSettings,
                                smsAlerts: e.target.checked
                              })}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        onClick={handleNotificationsSave}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium whitespace-nowrap shadow-md"
                      >
                        <i className="ri-save-line mr-2"></i>
                        Salvar Configurações
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab Preferências */}
              {activeTab === 'preferencias' && (
                <div>
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">Preferências</h2>
                    <p className="text-slate-600 mt-1">Personalize sua experiência no sistema</p>
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Idioma</label>
                        <select 
                          value={preferences.language}
                          onChange={(e) => setPreferences({
                            ...preferences,
                            language: e.target.value
                          })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                        >
                          <option value="pt-BR">Português (Brasil)</option>
                          <option value="en">English</option>
                          <option value="es">Español</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Fuso Horário</label>
                        <select 
                          value={preferences.timezone}
                          onChange={(e) => setPreferences({
                            ...preferences,
                            timezone: e.target.value
                          })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                        >
                          <option value="America/Sao_Paulo">America/Sao_Paulo (UTC-3)</option>
                          <option value="America/New_York">America/New_York (UTC-5)</option>
                          <option value="Europe/London">Europe/London (UTC+0)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Moeda Padrão</label>
                        <select 
                          value={preferences.currency}
                          onChange={(e) => setPreferences({
                            ...preferences,
                            currency: e.target.value
                          })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                        >
                          <option value="BRL">Real (R$)</option>
                          <option value="USD">Dólar Americano (US$)</option>
                          <option value="EUR">Euro (€)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Formato de Data</label>
                        <select 
                          value={preferences.dateFormat}
                          onChange={(e) => setPreferences({
                            ...preferences,
                            dateFormat: e.target.value
                          })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                        >
                          <option value="DD/MM/AAAA">DD/MM/AAAA</option>
                          <option value="MM/DD/AAAA">MM/DD/AAAA</option>
                          <option value="AAAA/MM/DD">AAAA/MM/DD</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Tema</label>
                        <select 
                          value={preferences.theme}
                          onChange={(e) => setPreferences({
                            ...preferences,
                            theme: e.target.value
                          })}
                          className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                        >
                          <option value="light">Claro</option>
                          <option value="dark">Escuro</option>
                          <option value="auto">Automático</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        onClick={handlePreferencesSave}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium whitespace-nowrap shadow-md"
                      >
                        <i className="ri-save-line mr-2"></i>
                        Salvar Preferências
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab Segurança */}
              {activeTab === 'seguranca' && (
                <div>
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">Segurança</h2>
                    <p className="text-slate-600 mt-1">Gerencie sua senha e configurações de segurança</p>
                  </div>

                  <div className="space-y-8">
                    {/* Alterar Senha */}
                    <div className="border-2 border-blue-100 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-slate-900 mb-4">Alterar Senha</h3>
                      
                      <form onSubmit={handlePasswordSubmit} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Senha Atual</label>
                          <div className="relative">
                            <input
                              type={showCurrentPassword ? "text" : "password"}
                              value={passwordForm.currentPassword}
                              onChange={(e) => setPasswordForm({
                                ...passwordForm,
                                currentPassword: e.target.value
                              })}
                              className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                              placeholder="Digite sua senha atual"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                              <i className={`ri-eye${showCurrentPassword ? '-off' : ''}-line`}></i>
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Nova Senha</label>
                          <div className="relative">
                            <input
                              type={showNewPassword ? "text" : "password"}
                              value={passwordForm.newPassword}
                              onChange={(e) => setPasswordForm({
                                ...passwordForm,
                                newPassword: e.target.value
                              })}
                              className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                              placeholder="Digite a nova senha (mín. 8 caracteres)"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                              <i className={`ri-eye${showNewPassword ? '-off' : ''}-line`}></i>
                            </button>
                          </div>
                          
                          {passwordForm.newPassword && (
                            <div className="mt-2">
                              <div className="flex items-center justify-between text-xs mb-1">
                                <span className="text-slate-600">Força da senha:</span>
                                <span className={getPasswordStrengthText().color}>
                                  {getPasswordStrengthText().text}
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full transition-all ${getPasswordStrengthColor()}`}
                                  style={{ width: getPasswordStrengthWidth() }}
                                ></div>
                              </div>
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Confirmar Nova Senha</label>
                          <div className="relative">
                            <input
                              type={showConfirmPassword ? "text" : "password"}
                              value={passwordForm.confirmPassword}
                              onChange={(e) => setPasswordForm({
                                ...passwordForm,
                                confirmPassword: e.target.value
                              })}
                              className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                              placeholder="Confirme a nova senha"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                              <i className={`ri-eye${showConfirmPassword ? '-off' : ''}-line`}></i>
                            </button>
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-blue-50 to-slate-50 border border-blue-200 p-4 rounded-lg">
                          <div className="flex">
                            <i className="ri-information-line text-blue-600 mt-0.5 mr-3"></i>
                            <div className="text-sm text-blue-800">
                              <p className="font-medium mb-2">Dicas de Segurança:</p>
                              <ul className="space-y-1 text-xs">
                                <li>• Use pelo menos 8 caracteres</li>
                                <li>• Inclua letras maiúsculas e minúsculas</li>
                                <li>• Adicione números e símbolos</li>
                                <li>• Evite informações pessoais</li>
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium whitespace-nowrap shadow-md"
                          >
                            <i className="ri-lock-password-line mr-2"></i>
                            Alterar Senha
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Sessões Ativas */}
                    <div className="border-2 border-blue-100 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-slate-900 mb-4">Sessões Ativas</h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <i className="ri-computer-line text-green-600"></i>
                            <div>
                              <p className="font-medium text-slate-900">Desktop - Chrome</p>
                              <p className="text-sm text-slate-600">São Paulo, Brasil • Sessão atual</p>
                            </div>
                          </div>
                          <span className="text-xs text-green-600 font-medium">ATIVO</span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-blue-50 border border-blue-100 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <i className="ri-smartphone-line text-slate-600"></i>
                            <div>
                              <p className="font-medium text-slate-900">Mobile - Safari</p>
                              <p className="text-sm text-slate-600">São Paulo, Brasil • 2 dias atrás</p>
                            </div>
                          </div>
                          <button className="text-xs text-red-600 hover:text-red-700 font-medium">
                            Encerrar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Alterar Avatar */}
      {isAvatarModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-blue-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">Escolher Avatar</h2>
                <button
                  onClick={() => setIsAvatarModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                {avatarOptions.map((avatar) => (
                  <button
                    key={avatar.id}
                    onClick={() => setSelectedAvatar(avatar.id)}
                    className={`p-4 rounded-xl transition-all ${
                      selectedAvatar === avatar.id 
                        ? 'bg-gradient-to-r from-red-50 to-blue-50 border-2 border-blue-500' 
                        : 'bg-slate-50 border-2 border-transparent hover:bg-blue-50'
                    }`}
                  >
                    <div className={`w-16 h-16 bg-gradient-to-r ${avatar.color} rounded-full flex items-center justify-center text-white mx-auto mb-2 shadow-md`}>
                      <i className={`${avatar.icon} text-2xl`}></i>
                    </div>
                    {selectedAvatar === avatar.id && (
                      <i className="ri-check-line text-blue-600 text-lg"></i>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setIsAvatarModalOpen(false)}
                  className="flex-1 py-2 px-4 border border-blue-300 text-slate-700 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    setIsAvatarModalOpen(false);
                    alert('Avatar atualizado com sucesso!');
                  }}
                  className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all whitespace-nowrap shadow-md"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Logout */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full border border-blue-200">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-logout-circle-line text-red-600 text-2xl"></i>
              </div>
              
              <h2 className="text-xl font-bold text-slate-900 mb-2">Confirmar Saída</h2>
              <p className="text-slate-600 mb-6">Tem certeza que deseja sair da sua conta? Todas as sessões serão encerradas.</p>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setIsLogoutModalOpen(false)}
                  className="flex-1 py-2 px-4 border border-blue-300 text-slate-700 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmLogout}
                  className="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap"
                >
                  <i className="ri-logout-circle-line mr-1"></i>
                  Sair
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
