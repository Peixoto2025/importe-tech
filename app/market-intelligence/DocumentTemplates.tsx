
'use client';

import { useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface Document {
  id: string;
  name: string;
  originalName: string;
  type: string;
  size: number;
  uploadDate: string;
  category: 'comercial' | 'transporte' | 'alfandega' | 'financeiro';
  orderId?: string;
  supplierName?: string;
  tags: string[];
  url: string;
  status: 'uploaded' | 'processing' | 'approved' | 'rejected';
}

interface Folder {
  id: string;
  name: string;
  category: 'comercial' | 'transporte' | 'alfandega' | 'financeiro';
  orderId: string;
  supplierName: string;
  createdDate: string;
  documentsCount: number;
  lastActivity: string;
  status: 'active' | 'completed' | 'pending';
}

export default function DocumentTemplates() {
  const [activeView, setActiveView] = useState<'folders' | 'documents'>('folders');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);
  const [isEditFolderModalOpen, setIsEditFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [newFolderData, setNewFolderData] = useState({
    name: '',
    category: 'comercial' as const,
    orderId: '',
    supplierName: ''
  });

  // Mock data - em produção viria do backend
  const [folders, setFolders] = useState<Folder[]>([
    {
      id: 'folder-1',
      name: 'Importação Smartphones China',
      category: 'comercial',
      orderId: 'PED-2024-001',
      supplierName: 'Shenzhen Tech Co.',
      createdDate: '2024-01-15',
      documentsCount: 8,
      lastActivity: '2024-01-20',
      status: 'active'
    },
    {
      id: 'folder-2',
      name: 'Roupas Esportivas Vietnam',
      category: 'transporte',
      orderId: 'PED-2024-002',
      supplierName: 'Vietnam Textile Ltd.',
      createdDate: '2024-01-10',
      documentsCount: 12,
      lastActivity: '2024-01-18',
      status: 'completed'
    },
    {
      id: 'folder-3',
      name: 'Eletrônicos Coréia do Sul',
      category: 'alfandega',
      orderId: 'PED-2024-003',
      supplierName: 'Seoul Electronics',
      createdDate: '2024-01-12',
      documentsCount: 5,
      lastActivity: '2024-01-19',
      status: 'pending'
    }
  ]);

  const [documents, setDocuments] = useState<Document[]>([
    {
      id: 'doc-1',
      name: 'Commercial Invoice',
      originalName: 'invoice_shenzhen_001.pdf',
      type: 'PDF',
      size: 245000,
      uploadDate: '2024-01-20',
      category: 'comercial',
      orderId: 'PED-2024-001',
      supplierName: 'Shenzhen Tech Co.',
      tags: ['fatura', 'comercial', 'original'],
      url: '/documents/invoice_shenzhen_001.pdf',
      status: 'approved'
    },
    {
      id: 'doc-2',
      name: 'Packing List',
      originalName: 'packing_list_smartphones.xlsx',
      type: 'XLSX',
      size: 89000,
      uploadDate: '2024-01-19',
      category: 'transporte',
      orderId: 'PED-2024-001',
      supplierName: 'Shenzhen Tech Co.',
      tags: ['embalagem', 'lista', 'peso'],
      url: '/documents/packing_list_smartphones.xlsx',
      status: 'approved'
    }
  ]);

  const categories = [
    { value: 'todos', label: 'Todas as Categorias', icon: 'ri-folder-line', color: 'gray' },
    { value: 'comercial', label: 'Documentos Comerciais', icon: 'ri-file-text-line', color: 'blue' },
    { value: 'transporte', label: 'Transporte e Logística', icon: 'ri-truck-line', color: 'green' },
    { value: 'alfandega', label: 'Documentos Alfandegários', icon: 'ri-government-line', color: 'purple' },
    { value: 'financeiro', label: 'Documentos Financeiros', icon: 'ri-bank-line', color: 'orange' }
  ];

  const filteredFolders = folders.filter(folder => {
    const matchesCategory = selectedCategory === 'todos' || folder.category === selectedCategory;
    const matchesSearch = folder.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         folder.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         folder.orderId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredDocuments = documents.filter(doc => {
    const matchesFolder = !selectedFolder || doc.orderId === selectedFolder;
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.originalName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  // CORRIGIDO: Função para criar pasta com melhor feedback visual
  const handleCreateFolder = () => {
    if (!newFolderData.name.trim() || !newFolderData.orderId.trim()) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const newFolder: Folder = {
      id: `folder-${Date.now()}`,
      name: newFolderData.name.trim(),
      category: newFolderData.category,
      orderId: newFolderData.orderId.trim(),
      supplierName: newFolderData.supplierName.trim(),
      createdDate: new Date().toISOString().split('T')[0],
      documentsCount: 0,
      lastActivity: new Date().toISOString().split('T')[0],
      status: 'active'
    };

    // CORRIGIDO: Atualiza o estado de forma imutável
    setFolders(prevFolders => [...prevFolders, newFolder]);
    setIsCreateFolderModalOpen(false);
    
    // CORRIGIDO: Reset do formulário
    setNewFolderData({ 
      name: '', 
      category: 'comercial', 
      orderId: 'IDC-', 
      supplierName: '' 
    });

    // Feedback visual
    alert(`Pasta "${newFolder.name}" criada com sucesso!`);
  };

  const handleEditFolder = (folder: Folder) => {
    setEditingFolder(folder);
    setNewFolderData({
      name: folder.name,
      category: folder.category,
      orderId: folder.orderId,
      supplierName: folder.supplierName
    });
    setIsEditFolderModalOpen(true);
  };

  const handleUpdateFolder = () => {
    if (!editingFolder) return;

    setFolders(folders.map(folder => 
      folder.id === editingFolder.id 
        ? {
            ...folder,
            name: newFolderData.name,
            category: newFolderData.category,
            orderId: newFolderData.orderId,
            supplierName: newFolderData.supplierName,
            lastActivity: new Date().toISOString().split('T')[0]
          }
        : folder
    ));

    // Atualizar documentos relacionados
    setDocuments(documents.map(doc => 
      doc.orderId === editingFolder.orderId
        ? {
            ...doc,
            orderId: newFolderData.orderId,
            supplierName: newFolderData.supplierName,
            category: newFolderData.category
          }
        : doc
    ));

    setIsEditFolderModalOpen(false);
    setEditingFolder(null);
    setNewFolderData({ name: '', category: 'comercial', orderId: '', supplierName: '' });
  };

  const handleDeleteFolder = (folderId: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta pasta? Todos os documentos serão removidos.')) {
      const folderToDelete = folders.find(f => f.id === folderId);
      if (folderToDelete) {
        // Remove a pasta
        setFolders(folders.filter(f => f.id !== folderId));
        
        // Remove documentos relacionados
        setDocuments(documents.filter(doc => doc.orderId !== folderToDelete.orderId));
        
        // Se estava visualizando esta pasta, volta para a lista
        if (selectedFolder === folderToDelete.orderId) {
          setSelectedFolder(null);
          setActiveView('folders');
        }
      }
    }
  };

  const handleFileUpload = (files: FileList | null, folderId?: string) => {
    if (!files) return;
    
    Array.from(files).forEach(file => {
      const newDocument: Document = {
        id: `doc-${Date.now()}-${Math.random()}`,
        name: file.name.split('.')[0],
        originalName: file.name,
        type: file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
        size: file.size,
        uploadDate: new Date().toISOString().split('T')[0],
        category: 'comercial',
        orderId: folderId || '',
        supplierName: '',
        tags: [],
        url: URL.createObjectURL(file),
        status: 'processing'
      };

      setDocuments(prev => [...prev, newDocument]);
    });

    // Atualizar contador da pasta
    if (folderId) {
      setFolders(prev => prev.map(folder => 
        folder.orderId === folderId 
          ? { ...folder, documentsCount: folder.documentsCount + files.length }
          : folder
      ));
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      comercial: 'bg-blue-100 text-blue-800 border-blue-200',
      transporte: 'bg-green-100 text-green-800 border-green-200',
      alfandega: 'bg-purple-100 text-purple-800 border-purple-200',
      financeiro: 'bg-orange-100 text-orange-800 border-orange-200'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusColor = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      completed: 'bg-blue-100 text-blue-800',
      pending: 'bg-yellow-100 text-yellow-800',
      uploaded: 'bg-gray-100 text-gray-800',
      processing: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Card title="Gerenciamento de Documentos" className="h-full">
      <div className="space-y-6">
        {/* Header com Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveView('folders')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                activeView === 'folders'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Pastas
            </button>
            <button
              onClick={() => setActiveView('documents')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                activeView === 'documents'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Arquivos
            </button>
          </div>
          <Button size="sm" onClick={() => setIsCreateFolderModalOpen(true)}>
            <i className="ri-folder-add-line mr-1"></i>
            Nova
          </Button>
        </div>

        {/* Busca Simplificada */}
        <div>
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <i className="ri-search-line absolute left-2.5 top-2.5 text-gray-400 text-sm"></i>
          </div>
        </div>

        {/* Vista de Pastas Simplificada */}
        {activeView === 'folders' && (
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {filteredFolders.length > 0 ? filteredFolders.map(folder => (
              <div key={folder.id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div 
                    className="flex items-center space-x-3 flex-1 cursor-pointer"
                    onClick={() => {
                      setSelectedFolder(folder.orderId);
                      setActiveView('documents');
                    }}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getCategoryColor(folder.category)}`}>
                      <i className="ri-folder-line text-sm"></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 text-sm truncate">
                        {folder.name}
                      </h4>
                      <p className="text-xs text-gray-600">{folder.documentsCount} arquivos</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(folder.status)}`}>
                    {folder.status === 'active' ? 'Ativo' : 
                     folder.status === 'completed' ? 'Concluído' : 'Pendente'}
                  </span>
                </div>
              </div>
            )) : (
              <div className="text-center py-8">
                <i className="ri-folder-line text-3xl text-gray-300 mb-2"></i>
                <p className="text-sm text-gray-600">Nenhuma pasta encontrada</p>
              </div>
            )}
          </div>
        )}

        {/* Vista de Documentos Simplificada */}
        {activeView === 'documents' && (
          <div className="space-y-3">
            {/* Upload Area Compacta */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
              <label htmlFor="document-upload" className="cursor-pointer">
                <i className="ri-cloud-upload-line text-2xl text-gray-400 mb-2"></i>
                <p className="text-sm text-gray-600">Clique para fazer upload</p>
                <p className="text-xs text-gray-500">PDF, DOC, XLS, IMG</p>
              </label>
              <input
                id="document-upload"
                type="file"
                multiple
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                onChange={(e) => handleFileUpload(e.target.files, selectedFolder || undefined)}
              />
            </div>

            {/* Lista de Documentos Compacta */}
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {filteredDocuments.length > 0 ? filteredDocuments.map(document => (
                <div key={document.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <i className={`text-sm ${ 
                      document.type === 'PDF' ? 'ri-file-pdf-line text-red-500' :
                      document.type.includes('XLS') ? 'ri-file-excel-line text-green-500' :
                      document.type.includes('DOC') ? 'ri-file-word-line text-blue-500' :
                      'ri-file-line text-gray-500'
                    }`}></i>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h5 className="font-medium text-gray-900 text-sm truncate">
                      {document.name}
                    </h5>
                    <p className="text-xs text-gray-600">
                      {formatFileSize(document.size)} • {document.type}
                    </p>
                  </div>

                  <div className="flex items-center space-x-1">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(document.status)}`}>
                      {document.status === 'approved' ? 'OK' :
                       document.status === 'processing' ? '...' :
                       document.status === 'rejected' ? 'X' : '↑'}
                    </span>
                    <button className="p-1 text-gray-400 hover:text-blue-600 rounded">
                      <i className="ri-download-line text-sm"></i>
                    </button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8">
                  <i className="ri-file-upload-line text-3xl text-gray-300 mb-2"></i>
                  <p className="text-sm text-gray-600">Nenhum documento encontrado</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Breadcrumb */}
        {selectedFolder && activeView === 'documents' && (
          <div className="flex items-center space-x-2 text-xs text-gray-600 pt-2 border-t">
            <button
              onClick={() => setSelectedFolder(null)}
              className="hover:text-blue-600"
            >
              Pastas
            </button>
            <i className="ri-arrow-right-s-line"></i>
            <span className="text-gray-900">
              {folders.find(f => f.orderId === selectedFolder)?.name}
            </span>
          </div>
        )}
      </div>

      {/* Modais existentes mantidos... */}
      {/* Modal Criar Pasta */}
      {isCreateFolderModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Nova Pasta</h3>
              <button
                onClick={() => setIsCreateFolderModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Pasta
                </label>
                <input
                  type="text"
                  value={newFolderData.name}
                  onChange={(e) => setNewFolderData({...newFolderData, name: e.target.value})}
                  placeholder="Ex: Importação Smartphones"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoria
                </label>
                <div className="relative">
                  <select
                    value={newFolderData.category}
                    onChange={(e) => setNewFolderData({...newFolderData, category: e.target.value as any})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                  >
                    <option value="comercial">Documentos Comerciais</option>
                    <option value="transporte">Transporte e Logística</option>
                    <option value="alfandega">Documentos Alfandegários</option>
                    <option value="financeiro">Documentos Financeiros</option>
                  </select>
                  <i className="ri-arrow-down-s-line absolute right-2 top-3 pointer-events-none text-gray-400"></i>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ID do Pedido
                </label>
                <input
                  type="text"
                  value={newFolderData.orderId}
                  onChange={(e) => {
                    let value = e.target.value;
                    if (!value.startsWith('IDC-')) {
                      value = 'IDC-' + value.replace(/^IDC-?/, '');
                    }
                    setNewFolderData({...newFolderData, orderId: value});
                  }}
                  placeholder="IDC-"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Fornecedor
                </label>
                <input
                  type="text"
                  value={newFolderData.supplierName}
                  onChange={(e) => setNewFolderData({...newFolderData, supplierName: e.target.value})}
                  placeholder="Ex: China Electronics Co."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setIsCreateFolderModalOpen(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCreateFolder}
                className="flex-1"
                disabled={!newFolderData.name || !newFolderData.orderId}
              >
                Criar Pasta
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Pasta */}
      {isEditFolderModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Editar Pasta</h3>
              <button
                onClick={() => {
                  setIsEditFolderModalOpen(false);
                  setEditingFolder(null);
                  setNewFolderData({ name: '', category: 'comercial', orderId: '', supplierName: '' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Pasta
                </label>
                <input
                  type="text"
                  value={newFolderData.name}
                  onChange={(e) => setNewFolderData({...newFolderData, name: e.target.value})}
                  placeholder="Ex: Importação Smartphones"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoria
                </label>
                <div className="relative">
                  <select
                    value={newFolderData.category}
                    onChange={(e) => setNewFolderData({...newFolderData, category: e.target.value as any})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                  >
                    <option value="comercial">Documentos Comerciais</option>
                    <option value="transporte">Transporte e Logística</option>
                    <option value="alfandega">Documentos Alfandegários</option>
                    <option value="financeiro">Documentos Financeiros</option>
                  </select>
                  <i className="ri-arrow-down-s-line absolute right-2 top-3 pointer-events-none text-gray-400"></i>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ID do Pedido
                </label>
                <input
                  type="text"
                  value={newFolderData.orderId}
                  onChange={(e) => {
                    let value = e.target.value;
                    if (!value.startsWith('IDC-')) {
                      value = 'IDC-' + value.replace(/^IDC-?/, '');
                    }
                    setNewFolderData({...newFolderData, orderId: value});
                  }}
                  placeholder="IDC-"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Fornecedor
                </label>
                <input
                  type="text"
                  value={newFolderData.supplierName}
                  onChange={(e) => setNewFolderData({...newFolderData, supplierName: e.target.value})}
                  placeholder="Ex: China Electronics Co."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditFolderModalOpen(false);
                  setEditingFolder(null);
                  setNewFolderData({ name: '', category: 'comercial', orderId: '', supplierName: '' });
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleUpdateFolder}
                className="flex-1"
                disabled={!newFolderData.name || !newFolderData.orderId}
              >
                Salvar Alterações
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
