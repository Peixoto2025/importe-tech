
'use client';

import { useState } from 'react';

export default function AdminContatosPage() {
  const [selectedClient, setSelectedClient] = useState<string>('1');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [showContactModal, setShowContactModal] = useState(false);
  const [selectedContact, setSelectedContact] = useState<any>(null);

  const clients = [
    { id: '1', name: 'TechCorp Brasil', status: 'active' },
    { id: '2', name: 'Global Imports', status: 'active' },
    { id: '3', name: 'Supply Chain SA', status: 'pending' },
    { id: '4', name: 'Import Solutions', status: 'active' },
    { id: '5', name: 'Trade Masters', status: 'inactive' }
  ];

  const contacts = [
    {
      id: '1',
      name: 'Carlos Silva',
      email: 'carlos@techcorp.com',
      phone: '+55 11 99999-9999',
      position: 'Diretor de Compras',
      company: 'TechCorp Brasil',
      department: 'Procurement',
      lastContact: '2024-01-15',
      status: 'active',
      tags: ['VIP', 'Decision Maker'],
      notes: 'Principal contato para importações de equipamentos',
      avatar: 'https://readdy.ai/api/search-image?query=professional%20business%20executive%20portrait%2C%20modern%20office%20background%2C%20confident%20smile%2C%20business%20suit%2C%20corporate%20headshot%20style&width=100&height=100&seq=contact1&orientation=squarish'
    },
    {
      id: '2',
      name: 'Ana Costa',
      email: 'ana@globalimports.com',
      phone: '+55 21 88888-8888',
      position: 'Gerente de Operações',
      company: 'Global Imports',
      department: 'Operations',
      lastContact: '2024-01-14',
      status: 'active',
      tags: ['Operational'],
      notes: 'Responsável pela logística e documentação',
      avatar: 'https://readdy.ai/api/search-image?query=professional%20businesswoman%20portrait%2C%20modern%20office%20environment%2C%20friendly%20smile%2C%20business%20attire%2C%20corporate%20professional%20headshot&width=100&height=100&seq=contact2&orientation=squarish'
    },
    {
      id: '3',
      name: 'Roberto Lima',
      email: 'roberto@supplychain.com',
      phone: '+55 11 77777-7777',
      position: 'CEO',
      company: 'Supply Chain SA',
      department: 'Executive',
      lastContact: '2024-01-12',
      status: 'pending',
      tags: ['CEO', 'Strategic'],
      notes: 'Aguardando aprovação final do contrato',
      avatar: 'https://readdy.ai/api/search-image?query=senior%20business%20executive%20portrait%2C%20modern%20corporate%20office%2C%20confident%20leadership%20presence%2C%20executive%20suit%2C%20professional%20headshot&width=100&height=100&seq=contact3&orientation=squarish'
    }
  ];

  const filteredContacts = selectedClient 
    ? contacts.filter(contact => contact.company === clients.find(c => c.id === selectedClient)?.name)
    : contacts;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestão de Contatos</h1>
          <p className="text-gray-600 mt-1">Controle completo dos contatos de todos os clientes</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <i className="ri-building-line text-gray-500"></i>
            <select 
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Todos os Clientes</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 whitespace-nowrap">
            <i className="ri-add-line"></i>
            Novo Contato
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Contatos</p>
              <p className="text-2xl font-bold text-gray-900">847</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-contacts-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2">+24 novos este mês</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ativos</p>
              <p className="text-2xl font-bold text-green-600">789</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-user-check-line text-green-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2">93.2% dos contatos</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Decision Makers</p>
              <p className="text-2xl font-bold text-purple-600">156</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="ri-vip-crown-line text-purple-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-purple-600 mt-2">18.4% são decisores</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Último Contato</p>
              <p className="text-2xl font-bold text-orange-600">2.1</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-calendar-line text-orange-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-orange-600 mt-2">dias (média)</p>
        </div>
      </div>

      {/* Filters and View Toggle */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                placeholder="Buscar contatos..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">Todos os Status</option>
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
              <option value="pending">Pendente</option>
            </select>
            <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">Todos os Departamentos</option>
              <option value="procurement">Procurement</option>
              <option value="operations">Operations</option>
              <option value="executive">Executive</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <i className="ri-list-check text-lg"></i>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <i className="ri-grid-line text-lg"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Contacts List/Grid */}
      {viewMode === 'list' ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Lista de Contatos</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contato</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Empresa</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cargo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contato</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredContacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img 
                          src={contact.avatar} 
                          alt={contact.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{contact.name}</div>
                          <div className="text-sm text-gray-500">{contact.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{contact.company}</div>
                      <div className="text-sm text-gray-500">{contact.department}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {contact.position}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{contact.phone}</div>
                      <div className="text-sm text-gray-500">Último: {contact.lastContact}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        contact.status === 'active' ? 'bg-green-100 text-green-800' :
                        contact.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {contact.status === 'active' ? 'Ativo' : 
                         contact.status === 'pending' ? 'Pendente' : 'Inativo'}
                      </span>
                      <div className="flex gap-1 mt-1">
                        {contact.tags.map((tag, index) => (
                          <span key={index} className="inline-flex px-1 py-0.5 text-xs bg-blue-100 text-blue-800 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button className="text-blue-600 hover:text-blue-900">
                          <i className="ri-edit-line"></i>
                        </button>
                        <button className="text-green-600 hover:text-green-900">
                          <i className="ri-phone-line"></i>
                        </button>
                        <button className="text-purple-600 hover:text-purple-900">
                          <i className="ri-mail-line"></i>
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <i className="ri-more-line"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredContacts.map((contact) => (
            <div key={contact.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <img 
                  src={contact.avatar} 
                  alt={contact.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  contact.status === 'active' ? 'bg-green-100 text-green-800' :
                  contact.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {contact.status === 'active' ? 'Ativo' : 
                   contact.status === 'pending' ? 'Pendente' : 'Inativo'}
                </span>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{contact.name}</h3>
              <p className="text-sm text-gray-600 mb-2">{contact.position}</p>
              <p className="text-sm font-medium text-gray-900 mb-4">{contact.company}</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <i className="ri-mail-line text-gray-400"></i>
                  {contact.email}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <i className="ri-phone-line text-gray-400"></i>
                  {contact.phone}
                </div>
              </div>
              
              <div className="flex gap-1 mb-4 flex-wrap">
                {contact.tags.map((tag, index) => (
                  <span key={index} className="inline-flex px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                    {tag}
                  </span>
                ))}
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Último: {contact.lastContact}</span>
                <div className="flex items-center gap-2">
                  <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200">
                    <i className="ri-edit-line"></i>
                  </button>
                  <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-green-100 text-green-600 hover:bg-green-200">
                    <i className="ri-phone-line"></i>
                  </button>
                  <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-purple-100 text-purple-600 hover:bg-purple-200">
                    <i className="ri-mail-line"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mb-3">
              <i className="ri-add-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Novo Contato</h4>
            <p className="text-sm text-gray-600">Adicionar novo contato</p>
          </button>

          <button className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center mb-3">
              <i className="ri-upload-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Importar Contatos</h4>
            <p className="text-sm text-gray-600">Upload de arquivo CSV</p>
          </button>

          <button className="p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center mb-3">
              <i className="ri-mail-send-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Email em Massa</h4>
            <p className="text-sm text-gray-600">Comunicação em lote</p>
          </button>

          <button className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center mb-3">
              <i className="ri-download-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Exportar Lista</h4>
            <p className="text-sm text-gray-600">Download da base</p>
          </button>
        </div>
      </div>
    </div>
  );
}
