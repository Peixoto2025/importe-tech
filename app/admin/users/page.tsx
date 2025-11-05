
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// Mock data para usuários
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
    avatar_url: 'https://readdy.ai/api/search-image?query=professional%20business%20man%20portrait&width=40&height=40&seq=user1&orientation=squarish',
    assigned_clients: 0, // Administrador vê todos
    completed_requests: 0,
    settings: {
      notifications: true,
      email_alerts: true,
      theme: 'light'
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
    avatar_url: 'https://readdy.ai/api/search-image?query=professional%20business%20woman%20portrait&width=40&height=40&seq=user2&orientation=squarish',
    assigned_clients: 25,
    completed_requests: 42,
    settings: {
      notifications: true,
      email_alerts: true,
      theme: 'light'
    }
  },
  {
    id: '3',
    full_name: 'Pedro Silva',
    email: 'pedro.silva@importpro.com',
    role: 'analyst' as const,
    status: 'active' as const,
    department: 'Sourcing',
    phone: '(11) 77777-7777',
    hired_at: '2023-06-10',
    last_login_at: '2024-01-16T07:45:00Z',
    avatar_url: 'https://readdy.ai/api/search-image?query=young%20professional%20man%20portrait&width=40&height=40&seq=user3&orientation=squarish',
    assigned_clients: 18,
    completed_requests: 28,
    settings: {
      notifications: true,
      email_alerts: false,
      theme: 'dark'
    }
  },
  {
    id: '4',
    full_name: 'Mariana Lima',
    email: 'mariana.lima@importpro.com',
    role: 'analyst' as const,
    status: 'active' as const,
    department: 'Sourcing',
    phone: '(11) 66666-6666',
    hired_at: '2023-08-05',
    last_login_at: '2024-01-15T18:20:00Z',
    avatar_url: 'https://readdy.ai/api/search-image?query=professional%20woman%20analyst%20portrait&width=40&height=40&seq=user4&orientation=squarish',
    assigned_clients: 22,
    completed_requests: 35,
    settings: {
      notifications: true,
      email_alerts: true,
      theme: 'light'
    }
  },
  {
    id: '5',
    full_name: 'Roberto Santos',
    email: 'roberto.santos@importpro.com',
    role: 'viewer' as const,
    status: 'pending' as const,
    department: 'Comercial',
    phone: '(11) 55555-5555',
    hired_at: '2024-01-10',
    last_login_at: null,
    avatar_url: 'https://readdy.ai/api/search-image?query=business%20man%20professional%20portrait&width=40&height=40&seq=user5&orientation=squarish',
    assigned_clients: 0,
    completed_requests: 0,
    settings: {
      notifications: false,
      email_alerts: false,
      theme: 'light'
    }
  },
  {
    id: '6',
    full_name: 'Fernanda Oliveira',
    email: 'fernanda.oliveira@importpro.com',
    role: 'analyst' as const,
    status: 'inactive' as const,
    department: 'Sourcing',
    phone: '(11) 44444-4444',
    hired_at: '2023-02-15',
    last_login_at: '2023-12-20T16:30:00Z',
    avatar_url: 'https://readdy.ai/api/search-image?query=professional%20woman%20business%20portrait&width=40&height=40&seq=user6&orientation=squarish',
    assigned_clients: 12,
    completed_requests: 18,
    settings: {
      notifications: false,
      email_alerts: false,
      theme: 'light'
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

const UserCard = ({ user, onEdit, onComment, onCall, onSettings }: { 
  user: any; 
  onEdit: (user: any) => void;
  onComment: (user: any) => void;
  onCall: (user: any) => void;
  onSettings: (user: any) => void;
}) => {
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

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          <img
            src={user.avatar_url}
            alt={user.full_name}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{user.full_name}</h3>
            <p className="text-sm text-gray-600">{user.email}</p>
            <p className="text-xs text-gray-500">{user.department}</p>
          </div>
        </div>
        
        <div className="flex flex-col items-end space-y-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${roleConfig[user.role].color}`}>
            {roleConfig[user.role].label}
          </span>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusConfig[user.status].color}`}>
            {statusConfig[user.status].label}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <p className="text-2xl font-bold text-gray-900">{user.assigned_clients}</p>
          <p className="text-xs text-gray-500">Clientes Atribuídos</p>
        </div>
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <p className="text-2xl font-bold text-blue-600">{user.completed_requests}</p>
          <p className="text-xs text-gray-500">Solicitações Concluídas</p>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Telefone:</span>
          <span className="text-gray-900">{user.phone}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Contratado em:</span>
          <span className="text-gray-900">{new Date(user.hired_at).toLocaleDateString('pt-BR')}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Último acesso:</span>
          <span className="text-gray-900">{formatLastLogin(user.last_login_at)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Permissões:</span>
          <span className="text-gray-900">{roleConfig[user.role].permissions}</span>
        </div>
      </div>

      {/* Settings Status */}
      <div className="flex items-center space-x-4 mb-4 text-xs">
        <div className={`flex items-center ${user.settings.notifications ? 'text-green-600' : 'text-gray-400'}`}>
          <i className={`ri-notification-${user.settings.notifications ? 'fill' : 'line'} mr-1`}></i>
          Notificações
        </div>
        <div className={`flex items-center ${user.settings.email_alerts ? 'text-blue-600' : 'text-gray-400'}`}>
          <i className={`ri-mail-${user.settings.email_alerts ? 'fill' : 'line'} mr-1`}></i>
          Email
        </div>
        <div className={`flex items-center ${user.settings.theme === 'dark' ? 'text-purple-600' : 'text-gray-400'}`}>
          <i className={`ri-${user.settings.theme === 'dark' ? 'moon' : 'sun'}-line mr-1`}></i>
          Tema
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center space-x-2">
          <Link
            href={`/admin/users/${user.id}`}
            className="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors font-medium whitespace-nowrap cursor-pointer"
          >
            Ver Perfil
          </Link>
          <button 
            onClick={() => onEdit(user)}
            className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Editar
          </button>
        </div>
        
        <div className="flex items-center space-x-1">
          <button 
            onClick={() => onComment(user)}
            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
            title="Comentários"
          >
            <i className="ri-message-3-line text-sm"></i>
          </button>
          <button 
            onClick={() => onCall(user)}
            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors cursor-pointer"
            title="Ligar"
          >
            <i className="ri-phone-line text-sm"></i>
          </button>
          <button 
            onClick={() => onSettings(user)}
            className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
            title="Configurações"
          >
            <i className="ri-settings-line text-sm"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

// Modal de Edição
const EditUserModal = ({ user, isOpen, onClose, onSave }: any) => {
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    role: user?.role || 'viewer',
    status: user?.status || 'active',
    department: user?.department || '',
    phone: user?.phone || ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        status: user.status,
        department: user.department,
        phone: user.phone
      });
    }
  }, [user]);

  const handleSave = () => {
    onSave({ ...user, ...formData });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Editar Usuário</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nome Completo</label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Função</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
            >
              <option value="viewer">Visualizador</option>
              <option value="analyst">Analista</option>
              <option value="manager">Manager</option>
              <option value="owner_admin">Owner Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
            >
              <option value="active">Ativo</option>
              <option value="pending">Pendente</option>
              <option value="inactive">Inativo</option>
              <option value="suspended">Suspenso</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Departamento</label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Telefone</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            Salvar Alterações
          </button>
        </div>
      </div>
    </div>
  );
};

// Modal de Comentários
const CommentsModal = ({ user, isOpen, onClose }: any) => {
  const [comments, setComments] = useState([
    {
      id: 1,
      author: 'Admin',
      text: 'Usuário muito proativo nas solicitações de sourcing.',
      date: '2024-01-15T10:30:00Z',
      type: 'positive'
    },
    {
      id: 2,
      author: 'Manager',
      text: 'Precisa melhorar a documentação dos processos.',
      date: '2024-01-10T14:20:00Z',
      type: 'improvement'
    }
  ]);
  const [newComment, setNewComment] = useState('');

  const addComment = () => {
    if (newComment.trim()) {
      setComments([
        {
          id: Date.now(),
          author: 'Admin',
          text: newComment,
          date: new Date().toISOString(),
          type: 'neutral'
        },
        ...comments
      ]);
      setNewComment('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4 max-h-[80vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Comentários - {user?.full_name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>

        {/* Novo Comentário */}
        <div className="mb-6">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Adicionar comentário sobre o usuário..."
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
          />
          <div className="flex justify-end mt-2">
            <button
              onClick={addComment}
              disabled={!newComment.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              Adicionar Comentário
            </button>
          </div>
        </div>

        {/* Lista de Comentários */}
        <div className="flex-1 overflow-y-auto space-y-4">
          {comments.map(comment => (
            <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900">{comment.author}</span>
                <span className="text-xs text-gray-500">
                  {new Date(comment.date).toLocaleDateString('pt-BR')}
                </span>
              </div>
              <p className="text-gray-700 text-sm">{comment.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default function UsersPage() {
  const [users, setUsers] = useState(mockUsers);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [commentsModalOpen, setCommentsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    // Simular carregamento
    setTimeout(() => setLoading(false), 1000);
  }, []);

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleExportList = async () => {
    setIsExporting(true);
    
    // Simular processo de exportação
    setTimeout(() => {
      // Criar arquivo CSV
      const headers = ['Nome', 'Email', 'Função', 'Status', 'Departamento', 'Telefone', 'Contratado em'];
      const csvContent = [
        headers.join(','),
        ...filteredUsers.map(user => [
          user.full_name,
          user.email,
          roleConfig[user.role].label,
          statusConfig[user.status].label,
          user.department,
          user.phone,
          new Date(user.hired_at).toLocaleDateString('pt-BR')
        ].join(','))
      ].join('\n');

      // Download do arquivo
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `usuarios_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      
      setIsExporting(false);
    }, 2000);
  };

  const handleEditUser = (user: any) => {
    setSelectedUser(user);
    setEditModalOpen(true);
  };

  const handleSaveUser = (updatedUser: any) => {
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const handleCommentUser = (user: any) => {
    setSelectedUser(user);
    setCommentsModalOpen(true);
  };

  const handleCallUser = (user: any) => {
    // Simular chamada
    alert(`Iniciando chamada para ${user.full_name} (${user.phone})`);
  };

  const handleUserSettings = (user: any) => {
    // Simular configurações
    alert(`Configurações para ${user.full_name}`);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestão de Usuários</h1>
          <p className="text-gray-600 mt-1">
            {filteredUsers.length} de {users.length} usuários
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleExportList}
            disabled={isExporting}
            className="px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors font-medium whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <i className={`${isExporting ? 'ri-loader-line animate-spin' : 'ri-download-line'} mr-2`}></i>
            {isExporting ? 'Exportando...' : 'Exportar Lista'}
          </button>
          <Link
            href="/admin/users/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
          >
            <i className="ri-add-line mr-2"></i>
            Novo Usuário
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              placeholder="Buscar usuários..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
          >
            <option value="all">Todas as funções</option>
            <option value="owner_admin">Owner Admin</option>
            <option value="manager">Manager</option>
            <option value="analyst">Analista</option>
            <option value="viewer">Visualizador</option>
          </select>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
          >
            <option value="all">Todos os status</option>
            <option value="active">Ativos</option>
            <option value="pending">Pendentes</option>
            <option value="inactive">Inativos</option>
            <option value="suspended">Suspensos</option>
          </select>
          
          <button className="px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors font-medium whitespace-nowrap cursor-pointer">
            <i className="ri-settings-line mr-2"></i>
            Configurações
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-user-check-line text-green-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Usuários Ativos</p>
              <p className="text-xl font-bold text-gray-900">
                {users.filter(u => u.status === 'active').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-user-settings-line text-blue-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Analistas</p>
              <p className="text-xl font-bold text-gray-900">
                {users.filter(u => u.role === 'analyst').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-user-add-line text-yellow-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Pendentes</p>
              <p className="text-xl font-bold text-gray-900">
                {users.filter(u => u.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-admin-line text-purple-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Administradores</p>
              <p className="text-xl font-bold text-gray-900">
                {users.filter(u => u.role === 'owner_admin' || u.role === 'manager').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map(user => (
          <UserCard 
            key={user.id} 
            user={user} 
            onEdit={handleEditUser}
            onComment={handleCommentUser}
            onCall={handleCallUser}
            onSettings={handleUserSettings}
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <i className="ri-team-line text-4xl text-gray-300 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum usuário encontrado</h3>
          <p className="text-gray-600 mb-6">
            Tente ajustar os filtros ou criar um novo usuário.
          </p>
          <Link
            href="/admin/users/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
          >
            Criar Primeiro Usuário
          </Link>
        </div>
      )}

      {/* Modais */}
      <EditUserModal
        user={selectedUser}
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSave={handleSaveUser}
      />

      <CommentsModal
        user={selectedUser}
        isOpen={commentsModalOpen}
        onClose={() => setCommentsModalOpen(false)}
      />
    </div>
  );
}
