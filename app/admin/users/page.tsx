'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase-client';

const roleConfig = {
  super_admin: { label: 'Super Admin', color: 'bg-red-100 text-red-800', permissions: 'Acesso total do sistema' },
  admin: { label: 'Admin', color: 'bg-purple-100 text-purple-800', permissions: 'Acesso administrativo' },
  manager: { label: 'Manager', color: 'bg-blue-100 text-blue-800', permissions: 'Gestão de equipe' },
  analyst: { label: 'Analista', color: 'bg-green-100 text-green-800', permissions: 'Clientes atribuídos' },
  client: { label: 'Cliente', color: 'bg-cyan-100 text-cyan-800', permissions: 'Acesso de cliente' },
  viewer: { label: 'Visualizador', color: 'bg-gray-100 text-gray-800', permissions: 'Somente leitura' }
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

  const roleInfo = roleConfig[user.role] || roleConfig.viewer;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
            {(user.full_name || user.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{user.full_name || 'Nome não informado'}</h3>
            <p className="text-sm text-gray-600">{user.email || 'Email não informado'}</p>
            <p className="text-xs text-gray-500">ID: {user.id.slice(0, 8)}...</p>
          </div>
        </div>
        
        <div className="flex flex-col items-end space-y-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${roleInfo.color}`}>
            {roleInfo.label}
          </span>
          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
            Ativo
          </span>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Role:</span>
          <span className="text-gray-900">{user.role}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Cadastrado em:</span>
          <span className="text-gray-900">{new Date(user.created_at).toLocaleDateString('pt-BR')}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Última atualização:</span>
          <span className="text-gray-900">{new Date(user.updated_at).toLocaleDateString('pt-BR')}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Permissões:</span>
          <span className="text-gray-900 text-xs">{roleInfo.permissions}</span>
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
            title="Contato"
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
    role: user?.role || 'client'
  });

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        email: user.email || '',
        role: user.role || 'client'
      });
    }
  }, [user]);

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          email: formData.email,
          role: formData.role,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) {
        alert('Erro ao salvar: ' + error.message);
        return;
      }

      onSave({ ...user, ...formData });
      onClose();
      alert('Usuário atualizado com sucesso!');
    } catch (err) {
      alert('Erro inesperado ao salvar');
    }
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
              <option value="client">Cliente</option>
              <option value="viewer">Visualizador</option>
              <option value="analyst">Analista</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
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
      text: `Usuário ${user?.full_name || 'sem nome'} cadastrado no sistema.`,
      date: user?.created_at || new Date().toISOString(),
      type: 'info'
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
          <h2 className="text-xl font-bold text-gray-900">Comentários - {user?.full_name || 'Usuário'}</h2>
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
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [commentsModalOpen, setCommentsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar usuários:', error);
        setError('Erro ao carregar usuários: ' + error.message);
        return;
      }

      console.log('Usuários encontrados:', data);
      setUsers(data || []);
    } catch (err) {
      console.error('Erro na busca:', err);
      setError('Erro inesperado ao carregar usuários');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      (user.full_name && user.full_name.toLowerCase().includes(searchLower)) ||
      (user.email && user.email.toLowerCase().includes(searchLower)) ||
      user.id.toLowerCase().includes(searchLower);
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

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
    alert(`Contato: ${user.full_name || 'Usuário'}\nEmail: ${user.email || 'Não informado'}`);
  };

  const handleUserSettings = (user: any) => {
    alert(`Configurações para ${user.full_name || 'Usuário'}`);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="h-6 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <i className="ri-error-warning-line text-red-600 mr-2"></i>
            <span className="text-red-800">{error}</span>
          </div>
          <button 
            onClick={fetchUsers}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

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
            onClick={fetchUsers}
            className="px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors font-medium whitespace-nowrap cursor-pointer"
          >
            <i className="ri-refresh-line mr-2"></i>
            Atualizar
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
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="analyst">Analista</option>
            <option value="client">Cliente</option>
            <option value="viewer">Visualizador</option>
          </select>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Total:</span>
            <span className="font-semibold text-blue-600">{users.length}</span>
          </div>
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
              <p className="text-sm text-gray-600">Total Usuários</p>
              <p className="text-xl font-bold text-gray-900">{users.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-user-settings-line text-blue-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Clientes</p>
              <p className="text-xl font-bold text-gray-900">
                {users.filter(u => u.role === 'client').length}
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
                {users.filter(u => u.role === 'admin' || u.role === 'super_admin').length}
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
              <p className="text-sm text-gray-600">Novos (30 dias)</p>
              <p className="text-xl font-bold text-gray-900">
                {users.filter(u => {
                  const thirtyDaysAgo = new Date();
                  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                  return new Date(u.created_at) > thirtyDaysAgo;
                }).length}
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
      {filteredUsers.length === 0 && !loading && (
        <div className="text-center py-12">
          <i className="ri-team-line text-4xl text-gray-300 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {users.length === 0 ? 'Nenhum usuário cadastrado' : 'Nenhum usuário encontrado'}
          </h3>
          <p className="text-gray-600 mb-6">
            {users.length === 0 
              ? 'Ainda não há usuários cadastrados no sistema.' 
              : 'Tente ajustar os filtros de busca.'}
          </p>
          {users.length === 0 && (
            <Link
              href="/admin/users/new"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
            >
              Criar Primeiro Usuário
            </Link>
          )}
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