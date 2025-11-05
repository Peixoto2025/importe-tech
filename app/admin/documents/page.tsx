
'use client';

import { useState } from 'react';

export default function AdminDocumentsPage() {
  const [selectedClient, setSelectedClient] = useState<string>('1');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const clients = [
    { id: '1', name: 'TechCorp Brasil', status: 'active' },
    { id: '2', name: 'Global Imports', status: 'active' },
    { id: '3', name: 'Supply Chain SA', status: 'pending' },
    { id: '4', name: 'Import Solutions', status: 'active' },
    { id: '5', name: 'Trade Masters', status: 'inactive' }
  ];

  const categories = [
    { id: 'contratos', name: 'Contratos', count: 45, color: 'blue' },
    { id: 'faturas', name: 'Faturas', count: 178, color: 'green' },
    { id: 'documentos-aduaneiros', name: 'Documentos Aduaneiros', count: 89, color: 'purple' },
    { id: 'certificados', name: 'Certificados', count: 67, color: 'orange' },
    { id: 'propostas', name: 'Propostas', count: 234, color: 'red' },
    { id: 'outros', name: 'Outros', count: 123, color: 'gray' }
  ];

  const documents = [
    {
      id: '1',
      name: 'Contrato_TechCorp_2024.pdf',
      category: 'Contratos',
      client: 'TechCorp Brasil',
      size: '2.4 MB',
      uploadDate: '2024-01-15',
      uploadedBy: 'Ana Silva',
      status: 'aprovado',
      tags: ['Importante', 'Assinado'],
      description: 'Contrato principal de fornecimento 2024',
      version: '2.1',
      expiryDate: '2024-12-31'
    },
    {
      id: '2',
      name: 'Fatura_Global_Janeiro.pdf',
      category: 'Faturas',
      client: 'Global Imports',
      size: '1.8 MB',
      uploadDate: '2024-01-14',
      uploadedBy: 'Carlos Costa',
      status: 'pendente',
      tags: ['Pagamento'],
      description: 'Fatura referente às importações de janeiro',
      version: '1.0',
      expiryDate: '2024-02-15'
    },
    {
      id: '3',
      name: 'DI_Supply_Chain_001.pdf',
      category: 'Documentos Aduaneiros',
      client: 'Supply Chain SA',
      size: '956 KB',
      uploadDate: '2024-01-12',
      uploadedBy: 'Maria Santos',
      status: 'processando',
      tags: ['Urgente', 'Desembaraço'],
      description: 'Declaração de Importação - Lote 001',
      version: '1.0',
      expiryDate: '2024-01-30'
    }
  ];

  const filteredDocuments = selectedClient 
    ? documents.filter(doc => doc.client === clients.find(c => c.id === selectedClient)?.name)
    : documents;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestão de Documentos</h1>
          <p className="text-gray-600 mt-1">Controle completo dos documentos de todos os clientes</p>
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
            <i className="ri-upload-line"></i>
            Upload Documento
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Documentos</p>
              <p className="text-2xl font-bold text-gray-900">1,736</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-file-text-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2">+156 este mês</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pendentes</p>
              <p className="text-2xl font-bold text-orange-600">47</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-orange-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-orange-600 mt-2">Aguardando aprovação</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Aprovados</p>
              <p className="text-2xl font-bold text-green-600">1,689</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2">97.3% taxa aprovação</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Armazenamento</p>
              <p className="text-2xl font-bold text-purple-600">2.8</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="ri-hard-drive-line text-purple-600 text-xl"></i>
            </div>
          </div>
          <p className="text-xs text-purple-600 mt-2">GB utilizados</p>
        </div>
      </div>

      {/* Categories */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Categorias de Documentos</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedCategory === category.id 
                  ? `border-${category.color}-500 bg-${category.color}-50` 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <h4 className="font-medium text-gray-900">{category.name}</h4>
                  <p className="text-sm text-gray-600">{category.count} documentos</p>
                </div>
                <div className={`w-10 h-10 bg-${category.color}-100 rounded-lg flex items-center justify-center`}>
                  <i className={`ri-file-text-line text-${category.color}-600`}></i>
                </div>
              </div>
            </button>
          ))}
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
                placeholder="Buscar documentos..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">Todos os Status</option>
              <option value="aprovado">Aprovado</option>
              <option value="pendente">Pendente</option>
              <option value="processando">Processando</option>
              <option value="rejeitado">Rejeitado</option>
            </select>
            <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">Todas as Categorias</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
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

      {/* Documents List/Grid */}
      {viewMode === 'list' ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Lista de Documentos</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Documento</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoria</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Detalhes</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                          <i className="ri-file-pdf-line text-red-600"></i>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{doc.name}</div>
                          <div className="text-sm text-gray-500">v{doc.version} • {doc.size}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{doc.client}</div>
                      <div className="text-sm text-gray-500">Por: {doc.uploadedBy}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {doc.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">Upload: {doc.uploadDate}</div>
                      <div className="text-sm text-gray-500">Expira: {doc.expiryDate}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        doc.status === 'aprovado' ? 'bg-green-100 text-green-800' :
                        doc.status === 'pendente' ? 'bg-yellow-100 text-yellow-800' :
                        doc.status === 'processando' ? 'bg-blue-100 text-blue-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                      </span>
                      <div className="flex gap-1 mt-1">
                        {doc.tags.map((tag, index) => (
                          <span key={index} className="inline-flex px-1 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button className="text-blue-600 hover:text-blue-900">
                          <i className="ri-download-line"></i>
                        </button>
                        <button className="text-green-600 hover:text-green-900">
                          <i className="ri-eye-line"></i>
                        </button>
                        <button className="text-purple-600 hover:text-purple-900">
                          <i className="ri-share-line"></i>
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
          {filteredDocuments.map((doc) => (
            <div key={doc.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <i className="ri-file-pdf-line text-red-600 text-xl"></i>
                </div>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  doc.status === 'aprovado' ? 'bg-green-100 text-green-800' :
                  doc.status === 'pendente' ? 'bg-yellow-100 text-yellow-800' :
                  doc.status === 'processando' ? 'bg-blue-100 text-blue-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                </span>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate">{doc.name}</h3>
              <p className="text-sm text-gray-600 mb-3">{doc.description}</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Cliente:</span>
                  <span className="text-gray-900">{doc.client}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Categoria:</span>
                  <span className="text-blue-600">{doc.category}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tamanho:</span>
                  <span className="text-gray-900">{doc.size}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Versão:</span>
                  <span className="text-gray-900">v{doc.version}</span>
                </div>
              </div>
              
              <div className="flex gap-1 mb-4 flex-wrap">
                {doc.tags.map((tag, index) => (
                  <span key={index} className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                    {tag}
                  </span>
                ))}
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  Upload: {doc.uploadDate}
                </span>
                <div className="flex items-center gap-2">
                  <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200">
                    <i className="ri-download-line"></i>
                  </button>
                  <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-green-100 text-green-600 hover:bg-green-200">
                    <i className="ri-eye-line"></i>
                  </button>
                  <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-purple-100 text-purple-600 hover:bg-purple-200">
                    <i className="ri-share-line"></i>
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
              <i className="ri-upload-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Upload Documento</h4>
            <p className="text-sm text-gray-600">Adicionar novo arquivo</p>
          </button>

          <button className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center mb-3">
              <i className="ri-scan-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Escanear Documento</h4>
            <p className="text-sm text-gray-600">Digitalizar físico</p>
          </button>

          <button className="p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center mb-3">
              <i className="ri-folder-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Organizar Pastas</h4>
            <p className="text-sm text-gray-600">Estruturar arquivos</p>
          </button>

          <button className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center mb-3">
              <i className="ri-download-line text-white"></i>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Backup</h4>
            <p className="text-sm text-gray-600">Download completo</p>
          </button>
        </div>
      </div>
    </div>
  );
}
