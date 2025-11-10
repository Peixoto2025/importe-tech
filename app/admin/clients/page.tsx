'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase-client';

const ClientCard = ({ client }: { client: any }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between mb-4">
      <div className="flex-1">
        <div className="flex items-center space-x-3 mb-2">
          <h3 className="text-lg font-semibold text-gray-900">{client.full_name || 'Nome não informado'}</h3>
          <span className={`px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800`}>
            Ativo
          </span>
        </div>
        <p className="text-sm text-gray-600 mb-1">Email: {client.email || 'Não informado'}</p>
        <p className="text-sm text-gray-600 mb-3">ID: {client.id}</p>
        
        <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
          <span className="flex items-center">
            <i className="ri-mail-line mr-1"></i>
            {client.email || 'Não informado'}
          </span>
          <span className="flex items-center">
            <i className="ri-calendar-line mr-1"></i>
            {new Date(client.created_at).toLocaleDateString('pt-BR')}
          </span>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <span className={`px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800`}>
          Cliente
        </span>
      </div>
    </div>

    <div className="border-t border-gray-100 pt-4">
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">Role</p>
          <p className="text-sm font-medium text-gray-900">{client.role}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Cadastrado em</p>
          <p className="text-sm font-medium text-gray-900">
            {new Date(client.created_at).toLocaleDateString('pt-BR')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">Última Atualização</p>
          <p className="text-sm font-medium text-gray-900">
            {new Date(client.updated_at).toLocaleDateString('pt-BR')}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Status</p>
          <p className="text-sm font-medium text-gray-900">Ativo</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Link
            href={`/admin/clients/${client.id}`}
            className="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors font-medium"
          >
            Ver Detalhes
          </Link>
          <button className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
            Editar
          </button>
        </div>
        
        <div className="flex items-center space-x-1">
          <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
            <i className="ri-message-3-line text-sm"></i>
          </button>
          <button className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors">
            <i className="ri-phone-line text-sm"></i>
          </button>
          <button className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
            <i className="ri-more-2-line text-sm"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      setError('');
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'client')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar clientes:', error);
        setError('Erro ao carregar clientes: ' + error.message);
        return;
      }

      console.log('Clientes encontrados:', data);
      setClients(data || []);
    } catch (err) {
      console.error('Erro na busca:', err);
      setError('Erro inesperado ao carregar clientes');
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = clients.filter(client => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (client.full_name && client.full_name.toLowerCase().includes(searchLower)) ||
      (client.email && client.email.toLowerCase().includes(searchLower)) ||
      client.id.toLowerCase().includes(searchLower)
    );
  });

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
            onClick={fetchClients}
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
          <h1 className="text-2xl font-bold text-gray-900">Gestão de Clientes</h1>
          <p className="text-gray-600 mt-1">
            {filteredClients.length} de {clients.length} clientes
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={fetchClients}
            className="px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors font-medium"
          >
            <i className="ri-refresh-line mr-2"></i>
            Atualizar
          </button>
          <Link
            href="/admin/clients/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <i className="ri-add-line mr-2"></i>
            Novo Cliente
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
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Total de clientes:</span>
            <span className="font-semibold text-blue-600">{clients.length}</span>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-user-check-line text-green-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Clientes</p>
              <p className="text-xl font-bold text-gray-900">{clients.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-mail-check-line text-blue-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Com Email</p>
              <p className="text-xl font-bold text-gray-900">
                {clients.filter(c => c.email).length}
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
                {clients.filter(c => {
                  const thirtyDaysAgo = new Date();
                  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                  return new Date(c.created_at) > thirtyDaysAgo;
                }).length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
              <i className="ri-calendar-line text-purple-600"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Hoje</p>
              <p className="text-xl font-bold text-gray-900">
                {clients.filter(c => {
                  const today = new Date().toDateString();
                  return new Date(c.created_at).toDateString() === today;
                }).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.map(client => (
          <ClientCard key={client.id} client={client} />
        ))}
      </div>

      {/* Empty State */}
      {filteredClients.length === 0 && !loading && (
        <div className="text-center py-12">
          <i className="ri-user-line text-4xl text-gray-300 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {clients.length === 0 ? 'Nenhum cliente cadastrado' : 'Nenhum cliente encontrado'}
          </h3>
          <p className="text-gray-600 mb-6">
            {clients.length === 0 
              ? 'Ainda não há clientes cadastrados no sistema.' 
              : 'Tente ajustar os filtros de busca.'}
          </p>
          {clients.length === 0 && (
            <Link
              href="/admin/clients/new"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Criar Primeiro Cliente
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
