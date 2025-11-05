
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const mockUsers = [
  {
    id: '1',
    full_name: 'Carlos Silva',
    email: 'carlos@importpro.com',
    role: 'owner_admin' as const,
    status: 'active' as const,
    department: 'Administração',
    phone: '(11) 99999-9999',
    hired_at: '2023-01-15',
    last_login_at: '2024-01-16T08:30:00Z',
    avatar_url: 'https://readdy.ai/api/search-image?query=professional%20business%20man%20portrait&width=120&height=120&seq=profile1&orientation=squarish',
    assigned_clients: 0,
    completed_requests: 0,
    settings: {
      notifications: true,
      email_alerts: true,
      theme: 'light'
    },
    biography: 'Administrador principal com mais de 15 anos de experiência em comércio exterior.',
    permissions: ['read', 'write', 'delete', 'admin'],
    address: {
      street: 'Rua Augusta, 123',
      city: 'São Paulo',
      state: 'SP',
      zipcode: '01234-567'
    }
  },
  {
    id: '2',
    full_name: 'Ana Costa',
    email: 'ana.costa@importpro.com',
    role: 'manager' as const,
    status: 'active' as const,
    department: 'Sourcing',
    phone: '(11) 88888-8888',
    hired_at: '2023-03-20',
    last_login_at: '2024-01-16T09:15:00Z',
    avatar_url: 'https://readdy.ai/api/search-image?query=professional%20business%20woman%20portrait&width=120&height=120&seq=profile2&orientation=squarish',
    assigned_clients: 25,
    completed_requests: 42,
    settings: {
      notifications: true,
      email_alerts: true,
      theme: 'light'
    },
    biography: 'Especialista em sourcing internacional com foco em mercados asiáticos.',
    permissions: ['read', 'write', 'manage_team'],
    address: {
      street: 'Av. Paulista, 456',
      city: 'São Paulo',
      state: 'SP',
      zipcode: '01234-567'
    }
  }
];

const roleConfig = {
  owner_admin: { label: 'Owner Admin', color: 'bg-purple-100 text-purple-800', permissions: 'Acesso total' },
  manager: { label: 'Manager', color: 'bg-blue-100 text-blue-800', permissions: 'Gestão de equipe' },
  analyst: { label: 'Analista', color: 'bg-green-100 text-green-800', permissions: 'Clientes atribuídos' },
  viewer: { label: 'Visualizador', color: 'bg-gray-100 text-gray-800', permissions: 'Somente leitura' }
};

const statusConfig = {
  active: { label: 'Ativo', color: 'bg-green-100 text-green-800' },
  inactive: { label: 'Inativo', color: 'bg-red-100 text-red-800' },
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
  suspended: { label: 'Suspenso', color: 'bg-gray-100 text-gray-800' }
};

export default function UserProfileContent({ userId }: { userId: string }) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    // Simular carregamento do usuário
    setTimeout(() => {
      const foundUser = mockUsers.find(u => u.id === userId);
      setUser(foundUser);
      setLoading(false);
    }, 1000);
  }, [userId]);

  const formatLastLogin = (dateString: string | null) => {
    if (!dateString) return 'Nunca';
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Agora mesmo';
    if (diffInHours < 24) return `${diffInHours}h atrás`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d atrás`;
    return date.toLocaleDateString('pt-BR');
  };

  const downloadUserData = () => {
    if (!user) return;
    
    const userData = {
      'Informações Pessoais': {
        'Nome': user.full_name,
        'Email': user.email,
        'Telefone': user.phone,
        'Departamento': user.department,
        'Função': roleConfig[user.role].label,
        'Status': statusConfig[user.status].label,
        'Contratado em': new Date(user.hired_at).toLocaleDateString('pt-BR'),
        'Último acesso': formatLastLogin(user.last_login_at)
      },
      'Estatísticas': {
        'Clientes Atribuídos': user.assigned_clients,
        'Solicitações Concluídas': user.completed_requests
      },
      'Configurações': user.settings,
      'Endereço': user.address
    };

    const dataStr = JSON.stringify(userData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `usuario_${user.full_name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center space-x-6 mb-6">
              <div className="w-24 h-24 bg-gray-200 rounded-full"></div>
              <div className="space-y-2">
                <div className="h-6 bg-gray-200 rounded w-48"></div>
                <div className="h-4 bg-gray-200 rounded w-36"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <i className="ri-user-line text-4xl text-gray-300 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Usuário não encontrado</h3>
          <p className="text-gray-600 mb-6">O usuário solicitado não existe ou foi removido.</p>
          <Link
            href="/admin/users"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            Voltar para Lista
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/users"
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <i className="ri-arrow-left-line text-xl"></i>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Perfil do Usuário</h1>
            <p className="text-gray-600 mt-1">Informações detalhadas e configurações</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={downloadUserData}
            className="px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors font-medium whitespace-nowrap"
          >
            <i className="ri-download-line mr-2"></i>
            Baixar Dados
          </button>
          <button className="px-4 py-2 text-gray-600 hover:text-gray-700 hover:bg-gray-50 border border-gray-200 rounded-lg transition-colors font-medium whitespace-nowrap">
            <i className="ri-edit-line mr-2"></i>
            Editar
          </button>
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6">
          <div className="flex items-center space-x-6 mb-6">
            <img
              src={user.avatar_url}
              alt={user.full_name}
              className="w-24 h-24 rounded-full object-cover"
            />
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{user.full_name}</h2>
              <p className="text-gray-600 mb-3">{user.email}</p>
              <div className="flex items-center space-x-3">
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${roleConfig[user.role].color}`}>
                  {roleConfig[user.role].label}
                </span>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${statusConfig[user.status].color}`}>
                  {statusConfig[user.status].label}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-1">Último acesso</p>
              <p className="font-medium text-gray-900">{formatLastLogin(user.last_login_at)}</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">{user.assigned_clients}</p>
              <p className="text-sm text-gray-500">Clientes Atribuídos</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{user.completed_requests}</p>
              <p className="text-sm text-gray-500">Solicitações Concluídas</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">
                {Math.floor((new Date().getTime() - new Date(user.hired_at).getTime()) / (1000 * 60 * 60 * 24))}
              </p>
              <p className="text-sm text-gray-500">Dias na Empresa</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">{user.permissions.length}</p>
              <p className="text-sm text-gray-500">Permissões Ativas</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-t border-gray-100">
          <div className="flex space-x-6 px-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-3 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'overview'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Visão Geral
            </button>
            <button
              onClick={() => setActiveTab('details')}
              className={`py-3 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'details'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Detalhes
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`py-3 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'activity'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Atividades
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-3 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'settings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Configurações
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações Básicas</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Departamento:</span>
                    <span className="text-gray-900">{user.department}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Telefone:</span>
                    <span className="text-gray-900">{user.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Data de Contratação:</span>
                    <span className="text-gray-900">{new Date(user.hired_at).toLocaleDateString('pt-BR')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Permissões:</span>
                    <span className="text-gray-900">{roleConfig[user.role].permissions}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Biografia</h3>
                <p className="text-gray-700 leading-relaxed">{user.biography}</p>
              </div>
            </div>
          )}

          {activeTab === 'details' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Endereço</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-900">{user.address.street}</p>
                  <p className="text-gray-600">{user.address.city}, {user.address.state}</p>
                  <p className="text-gray-600">CEP: {user.address.zipcode}</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Permissões Específicas</h3>
                <div className="flex flex-wrap gap-2">
                  {user.permissions.map((permission: string) => (
                    <span
                      key={permission}
                      className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                    >
                      {permission}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Atividades Recentes</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <i className="ri-login-box-line text-blue-600 text-sm"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium">Login realizado</p>
                    <p className="text-gray-500 text-sm">{formatLastLogin(user.last_login_at)}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="ri-check-line text-green-600 text-sm"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium">Solicitação processada</p>
                    <p className="text-gray-500 text-sm">2 horas atrás</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Preferências do Usuário</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">Notificações Push</p>
                    <p className="text-sm text-gray-500">Receber notificações do sistema</p>
                  </div>
                  <div className={`w-12 h-6 rounded-full ${user.settings.notifications ? 'bg-blue-600' : 'bg-gray-300'}`}>
                    <div className={`w-5 h-5 rounded-full bg-white transform transition-transform ${user.settings.notifications ? 'translate-x-6' : 'translate-x-1'} mt-0.5`}></div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">Alertas por Email</p>
                    <p className="text-sm text-gray-500">Receber alertas importantes por email</p>
                  </div>
                  <div className={`w-12 h-6 rounded-full ${user.settings.email_alerts ? 'bg-blue-600' : 'bg-gray-300'}`}>
                    <div className={`w-5 h-5 rounded-full bg-white transform transition-transform ${user.settings.email_alerts ? 'translate-x-6' : 'translate-x-1'} mt-0.5`}></div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">Tema</p>
                    <p className="text-sm text-gray-500">Preferência de tema da interface</p>
                  </div>
                  <span className="px-3 py-1 bg-gray-200 text-gray-800 text-sm rounded-full">
                    {user.settings.theme === 'dark' ? 'Escuro' : 'Claro'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
