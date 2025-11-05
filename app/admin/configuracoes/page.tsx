'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminConfiguracoesPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'perfil' | 'notificacoes' | 'preferencias' | 'seguranca' | 'sistema'>('perfil');
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(1);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  
  // Dados do perfil admin
  const [perfilData, setPerfilData] = useState({
    nome: 'Carlos Silva',
    email: 'carlos.silva@importpro.com',
    telefone: '+55 11 98765-4321',
    empresa: 'ImportPro Solutions',
    cargo: 'Administrador do Sistema',
    documento: '123.456.789-10',
    nivel: 'Super Admin'
  });

  // Configurações de notificação admin
  const [notificationSettings, setNotificationSettings] = useState({
    emailRequests: true,
    pushUpdates: true,
    weeklyReports: true,
    smsAlerts: true,
    systemUpdates: true,
    securityAlerts: true,
    userRegistrations: true,
    systemErrors: true
  });

  // Configurações de preferências admin
  const [preferences, setPreferences] = useState({
    language: 'pt-BR',
    timezone: 'America/Sao_Paulo',
    currency: 'BRL',
    dateFormat: 'DD/MM/AAAA',
    theme: 'light',
    dashboardLayout: 'default',
    autoLogout: '30'
  });

  // Configurações do sistema
  const [systemSettings, setSystemSettings] = useState({
    maintenanceMode: false,
    debugMode: false,
    apiLogging: true,
    autoBackup: true,
    maxFileSize: '10',
    sessionTimeout: '60'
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
    { id: 1, icon: 'ri-admin-line', color: 'from-blue-500 to-purple-600' },
    { id: 2, icon: 'ri-user-settings-line', color: 'from-green-500 to-blue-600' },
    { id: 3, icon: 'ri-shield-user-line', color: 'from-purple-500 to-pink-600' },
    { id: 4, icon: 'ri-crown-line', color: 'from-red-500 to-orange-600' },
    { id: 5, icon: 'ri-vip-crown-line', color: 'from-indigo-500 to-purple-600' },
    { id: 6, icon: 'ri-user-star-line', color: 'from-teal-500 to-cyan-600' }
  ];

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
    alert('Perfil administrativo atualizado com sucesso!');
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
    alert('Senha administrativa alterada com sucesso!');
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  const handleNotificationsSave = () => {
    alert('Configurações de notificação administrativas salvas com sucesso!');
  };

  const handlePreferencesSave = () => {
    alert('Preferências administrativas salvas com sucesso!');
  };

  const handleSystemSettingsSave = () => {
    alert('Configurações do sistema salvas com sucesso!');
  };

  const confirmLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
  };

  // Usar useEffect para redirecionamento
  useEffect(() => {
    let shouldRedirect = false;
    
    const handleLogout = () => {
      if (shouldRedirect) {
        router.push('/auth/login');
      }
    };

    if (shouldRedirect) {
      handleLogout();
    }

    return () => {
      shouldRedirect = false;
    };
  }, [router]);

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

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Configurações Administrativas</h1>
        <p className="text-gray-600 mt-1">Gerencie configurações do sistema e seu perfil administrativo</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          {/* Menu Lateral */}
          <div className="lg:w-64 bg-gray-50 border-r border-gray-200">
            <div className="p-6">
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('perfil')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    activeTab === 'perfil'
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <i className={`ri-admin-line ${activeTab === 'perfil' ? 'text-blue-700' : 'text-gray-500'}`}></i>
                  <span className="font-medium">Perfil Admin</span>
                </button>

                <button
                  onClick={() => setActiveTab('notificacoes')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    activeTab === 'notificacoes'
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <i className={`ri-notification-line ${activeTab === 'notificacoes' ? 'text-blue-700' : 'text-gray-500'}`}></i>
                  <span className="font-medium">Notificações</span>
                </button>

                <button
                  onClick={() => setActiveTab('preferencias')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    activeTab === 'preferencias'
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <i className={`ri-settings-3-line ${activeTab === 'preferencias' ? 'text-blue-700' : 'text-gray-500'}`}></i>
                  <span className="font-medium">Preferências</span>
                </button>

                <button
                  onClick={() => setActiveTab('seguranca')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    activeTab === 'seguranca'
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <i className={`ri-shield-check-line ${activeTab === 'seguranca' ? 'text-blue-700' : 'text-gray-500'}`}></i>
                  <span className="font-medium">Segurança</span>
                </button>

                <button
                  onClick={() => setActiveTab('sistema')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    activeTab === 'sistema'
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <i className={`ri-server-line ${activeTab === 'sistema' ? 'text-blue-700' : 'text-gray-500'}`}></i>
                  <span className="font-medium">Sistema</span>
                </button>

                <div className="border-t border-gray-200 my-4"></div>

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
            {/* Tab Perfil Admin */}
            {activeTab === 'perfil' && (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Perfil Administrativo</h2>
                    <p className="text-gray-600 mt-1">Gerencie suas informações administrativas e avatar</p>
                  </div>
                </div>

                {/* Avatar Section */}
                <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Avatar Administrativo</h3>
                  <div className="flex items-center space-x-6">
                    <div className={`w-20 h-20 bg-gradient-to-r ${avatarOptions.find(a => a.id === selectedAvatar)?.color || 'from-blue-500 to-purple-600'} rounded-full flex items-center justify-center text-white ring-4 ring-white shadow-lg`}>
                      <i className={`${avatarOptions.find(a => a.id === selectedAvatar)?.icon || 'ri-admin-line'} text-3xl`}></i>
                    </div>
                    <div>
                      <button
                        onClick={() => setIsAvatarModalOpen(true)}
                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all whitespace-nowrap"
                      >
                        <i className="ri-camera-line mr-2"></i>
                        Alterar Avatar Admin
                      </button>
                      <p className="text-sm text-gray-500 mt-2">Escolha entre 6 avatares administrativos únicos</p>
                    </div>
                  </div>
                </div>

                {/* Formulário de Perfil Admin */}
                <form onSubmit={handlePerfilSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nome Completo</label>
                      <input
                        type="text"
                        value={perfilData.nome}
                        onChange={(e) => setPerfilData({ ...perfilData, nome: e.target.value })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Administrativo</label>
                      <input
                        type="email"
                        value={perfilData.email}
                        onChange={(e) => setPerfilData({ ...perfilData, email: e.target.value })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Telefone</label>
                      <input
                        type="tel"
                        value={perfilData.telefone}
                        onChange={(e) => setPerfilData({ ...perfilData, telefone: e.target.value })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Documento (CPF)</label>
                      <input
                        type="text"
                        value={perfilData.documento}
                        onChange={(e) => setPerfilData({ ...perfilData, documento: e.target.value })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Empresa</label>
                      <input
                        type="text"
                        value={perfilData.empresa}
                        onChange={(e) => setPerfilData({ ...perfilData, empresa: e.target.value })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Cargo</label>
                      <input
                        type="text"
                        value={perfilData.cargo}
                        onChange={(e) => setPerfilData({ ...perfilData, cargo: e.target.value })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nível de Acesso</label>
                      <select
                        value={perfilData.nivel}
                        onChange={(e) => setPerfilData({ ...perfilData, nivel: e.target.value })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                      >
                        <option value="Super Admin">Super Admin</option>
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-medium whitespace-nowrap"
                    >
                      <i className="ri-save-line mr-2"></i>
                      Salvar Alterações
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tab Notificações Admin */}
            {activeTab === 'notificacoes' && (
              <div>
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">Notificações Administrativas</h2>
                  <p className="text-gray-600 mt-1">Configure notificações de sistema e alertas administrativos</p>
                </div>

                <div className="space-y-6">
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas de Sistema</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium text-gray-900">Alertas de segurança</span>
                          <p className="text-sm text-gray-600">Notificações sobre tentativas de acesso não autorizadas</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={notificationSettings.securityAlerts}
                            onChange={(e) => setNotificationSettings({
                              ...notificationSettings,
                              securityAlerts: e.target.checked
                            })}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium text-gray-900">Erros do sistema</span>
                          <p className="text-sm text-gray-600">Notificações sobre erros críticos do sistema</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={notificationSettings.systemErrors}
                            onChange={(e) => setNotificationSettings({
                              ...notificationSettings,
                              systemErrors: e.target.checked
                            })}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium text-gray-900">Novos registros de usuários</span>
                          <p className="text-sm text-gray-600">Notificações quando novos usuários se registram</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={notificationSettings.userRegistrations}
                            onChange={(e) => setNotificationSettings({
                              ...notificationSettings,
                              userRegistrations: e.target.checked
                            })}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Notificações Operacionais</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium text-gray-900">Novas solicitações</span>
                          <p className="text-sm text-gray-600">Notificações sobre todas as novas solicitações</p>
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
                          <span className="font-medium text-gray-900">Relatórios administrativos</span>
                          <p className="text-sm text-gray-600">Relatórios semanais de performance do sistema</p>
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
                          <span className="font-medium text-gray-900">Atualizações do sistema</span>
                          <p className="text-sm text-gray-600">Notificações sobre atualizações e manutenções</p>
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

                  <div className="flex justify-end">
                    <button
                      onClick={handleNotificationsSave}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap"
                    >
                      <i className="ri-save-line mr-2"></i>
                      Salvar Configurações
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab Preferências Admin */}
            {activeTab === 'preferencias' && (
              <div>
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">Preferências Administrativas</h2>
                  <p className="text-gray-600 mt-1">Personalize sua experiência administrativa no sistema</p>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Idioma</label>
                      <select 
                        value={preferences.language}
                        onChange={(e) => setPreferences({
                          ...preferences,
                          language: e.target.value
                        })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                      >
                        <option value="pt-BR">Português (Brasil)</option>
                        <option value="en">English</option>
                        <option value="es">Español</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Fuso Horário</label>
                      <select 
                        value={preferences.timezone}
                        onChange={(e) => setPreferences({
                          ...preferences,
                          timezone: e.target.value
                        })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                      >
                        <option value="America/Sao_Paulo">America/Sao_Paulo (UTC-3)</option>
                        <option value="America/New_York">America/New_York (UTC-5)</option>
                        <option value="Europe/London">Europe/London (UTC+0)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Layout do Dashboard</label>
                      <select 
                        value={preferences.dashboardLayout}
                        onChange={(e) => setPreferences({
                          ...preferences,
                          dashboardLayout: e.target.value
                        })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                      >
                        <option value="default">Padrão</option>
                        <option value="compact">Compacto</option>
                        <option value="expanded">Expandido</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Logout Automático (minutos)</label>
                      <select 
                        value={preferences.autoLogout}
                        onChange={(e) => setPreferences({
                          ...preferences,
                          autoLogout: e.target.value
                        })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                      >
                        <option value="15">15 minutos</option>
                        <option value="30">30 minutos</option>
                        <option value="60">1 hora</option>
                        <option value="120">2 horas</option>
                        <option value="never">Nunca</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tema</label>
                      <select 
                        value={preferences.theme}
                        onChange={(e) => setPreferences({
                          ...preferences,
                          theme: e.target.value
                        })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                      >
                        <option value="light">Claro</option>
                        <option value="dark">Escuro</option>
                        <option value="auto">Automático</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Moeda Padrão</label>
                      <select 
                        value={preferences.currency}
                        onChange={(e) => setPreferences({
                          ...preferences,
                          currency: e.target.value
                        })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                      >
                        <option value="BRL">Real (R$)</option>
                        <option value="USD">Dólar Americano (US$)</option>
                        <option value="EUR">Euro (€)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handlePreferencesSave}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap"
                    >
                      <i className="ri-save-line mr-2"></i>
                      Salvar Preferências
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab Segurança Admin */}
            {activeTab === 'seguranca' && (
              <div>
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">Segurança Administrativa</h2>
                  <p className="text-gray-600 mt-1">Gerencie senha e configurações de segurança administrativas</p>
                </div>

                <div className="space-y-8">
                  {/* Alterar Senha Admin */}
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Alterar Senha Administrativa</h3>
                    
                    <form onSubmit={handlePasswordSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Senha Atual</label>
                        <div className="relative">
                          <input
                            type={showCurrentPassword ? "text" : "password"}
                            value={passwordForm.currentPassword}
                            onChange={(e) => setPasswordForm({
                              ...passwordForm,
                              currentPassword: e.target.value
                            })}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                            placeholder="Digite sua senha administrativa atual"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            <i className={`ri-eye${showCurrentPassword ? '-off' : ''}-line`}></i>
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nova Senha</label>
                        <div className="relative">
                          <input
                            type={showNewPassword ? "text" : "password"}
                            value={passwordForm.newPassword}
                            onChange={(e) => setPasswordForm({
                              ...passwordForm,
                              newPassword: e.target.value
                            })}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                            placeholder="Digite a nova senha (mín. 8 caracteres)"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            <i className={`ri-eye${showNewPassword ? '-off' : ''}-line`}></i>
                          </button>
                        </div>
                        
                        {passwordForm.newPassword && (
                          <div className="mt-2">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-gray-600">Força da senha:</span>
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
                        <label className="block text-sm font-medium text-gray-700 mb-2">Confirmar Nova Senha</label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            value={passwordForm.confirmPassword}
                            onChange={(e) => setPasswordForm({
                              ...passwordForm,
                              confirmPassword: e.target.value
                            })}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                            placeholder="Confirme a nova senha"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            <i className={`ri-eye${showConfirmPassword ? '-off' : ''}-line`}></i>
                          </button>
                        </div>
                      </div>

                      <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                        <div className="flex">
                          <i className="ri-shield-check-line text-red-600 mt-0.5 mr-3"></i>
                          <div className="text-sm text-red-800">
                            <p className="font-medium mb-2">Segurança Administrativa:</p>
                            <ul className="space-y-1 text-xs">
                              <li>• Use pelo menos 12 caracteres para contas administrativas</li>
                              <li>• Inclua letras maiúsculas, minúsculas, números e símbolos</li>
                              <li>• Evite informações pessoais ou palavras comuns</li>
                              <li>• Altere a senha regularmente (a cada 90 dias)</li>
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium whitespace-nowrap"
                        >
                          <i className="ri-shield-check-line mr-2"></i>
                          Alterar Senha Admin
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Sessões Administrativas */}
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Sessões Administrativas Ativas</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center space-x-3">
                          <i className="ri-computer-line text-green-600"></i>
                          <div>
                            <p className="font-medium text-gray-900">Desktop - Chrome (Admin)</p>
                            <p className="text-sm text-gray-600">São Paulo, Brasil • Sessão atual</p>
                          </div>
                        </div>
                        <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-1 rounded-full">ATIVO</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <i className="ri-smartphone-line text-gray-600"></i>
                          <div>
                            <p className="font-medium text-gray-900">Mobile - Safari (Admin)</p>
                            <p className="text-sm text-gray-600">São Paulo, Brasil • 1 dia atrás</p>
                          </div>
                        </div>
                        <button className="text-xs text-red-600 hover:text-red-700 font-medium bg-red-50 px-2 py-1 rounded-full hover:bg-red-100 transition-colors">
                          Encerrar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab Sistema */}
            {activeTab === 'sistema' && (
              <div>
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">Configurações do Sistema</h2>
                  <p className="text-gray-600 mt-1">Gerencie configurações globais do sistema</p>
                </div>

                <div className="space-y-6">
                  <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <i className="ri-settings-line text-yellow-600 mr-2"></i>
                      Configurações Críticas
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium text-gray-900">Modo de Manutenção</span>
                          <p className="text-sm text-gray-600">Desabilita o acesso de usuários ao sistema</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={systemSettings.maintenanceMode}
                            onChange={(e) => setSystemSettings({
                              ...systemSettings,
                              maintenanceMode: e.target.checked
                            })}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium text-gray-900">Modo Debug</span>
                          <p className="text-sm text-gray-600">Habilita logs detalhados para desenvolvimento</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={systemSettings.debugMode}
                            onChange={(e) => setSystemSettings({
                              ...systemSettings,
                              debugMode: e.target.checked
                            })}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Configurações Operacionais</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium text-gray-900">Log de API</span>
                          <p className="text-sm text-gray-600">Registra todas as chamadas de API</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={systemSettings.apiLogging}
                            onChange={(e) => setSystemSettings({
                              ...systemSettings,
                              apiLogging: e.target.checked
                            })}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium text-gray-900">Backup Automático</span>
                          <p className="text-sm text-gray-600">Backup diário automático do banco de dados</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={systemSettings.autoBackup}
                            onChange={(e) => setSystemSettings({
                              ...systemSettings,
                              autoBackup: e.target.checked
                            })}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tamanho Máximo de Arquivo (MB)</label>
                      <select 
                        value={systemSettings.maxFileSize}
                        onChange={(e) => setSystemSettings({
                          ...systemSettings,
                          maxFileSize: e.target.value
                        })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                      >
                        <option value="5">5 MB</option>
                        <option value="10">10 MB</option>
                        <option value="25">25 MB</option>
                        <option value="50">50 MB</option>
                        <option value="100">100 MB</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Timeout de Sessão (minutos)</label>
                      <select 
                        value={systemSettings.sessionTimeout}
                        onChange={(e) => setSystemSettings({
                          ...systemSettings,
                          sessionTimeout: e.target.value
                        })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                      >
                        <option value="30">30 minutos</option>
                        <option value="60">1 hora</option>
                        <option value="120">2 horas</option>
                        <option value="240">4 horas</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleSystemSettingsSave}
                      className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium whitespace-nowrap"
                    >
                      <i className="ri-server-line mr-2"></i>
                      Salvar Configurações do Sistema
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Alterar Avatar Admin */}
      {isAvatarModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Escolher Avatar Administrativo</h2>
                <button
                  onClick={() => setIsAvatarModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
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
                        ? 'bg-blue-50 border-2 border-blue-500 ring-2 ring-blue-200' 
                        : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                    }`}
                  >
                    <div className={`w-16 h-16 bg-gradient-to-r ${avatar.color} rounded-full flex items-center justify-center text-white mx-auto mb-2 shadow-lg`}>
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
                  className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    setIsAvatarModalOpen(false);
                    alert('Avatar administrativo atualizado com sucesso!');
                  }}
                  className="flex-1 py-2 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all whitespace-nowrap"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Logout Admin */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-logout-circle-line text-red-600 text-2xl"></i>
              </div>
              
              <h2 className="text-xl font-bold text-gray-900 mb-2">Confirmar Saída Administrativa</h2>
              <p className="text-gray-600 mb-6">Tem certeza que deseja sair da sua conta administrativa? Todas as sessões administrativas serão encerradas.</p>
              
              <div className="bg-red-50 p-3 rounded-lg mb-6 border border-red-200">
                <p className="text-sm text-red-800">
                  <i className="ri-alert-line mr-1"></i>
                  Esta ação encerrará sua sessão administrativa ativa.
                </p>
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setIsLogoutModalOpen(false)}
                  className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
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