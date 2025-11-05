
'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  url: string;
  uploadDate: string;
  lastModified: string;
  folder?: string;
  description?: string;
  tags?: string[];
  comments?: Comment[];
}

interface Comment {
  id: string;
  user: string;
  message: string;
  date: string;
}

interface Folder {
  id: string;
  name: string;
  documents: number;
  createdDate: string;
}

export default function GerenciamentoDocumentosPage() {
  const [activeTab, setActiveTab] = useState<'pastas' | 'documentos' | 'pesquisa'>('documentos');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [commentingDocument, setCommentingDocument] = useState<Document | null>(null);
  const [sharingDocument, setSharingDocument] = useState<Document | null>(null);
  const [newComment, setNewComment] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [shareEmail, setShareEmail] = useState('');
  const [shareMessage, setShareMessage] = useState('');

  const user = {
    name: 'João Silva',
    plan: 'Ouro',
    type: 'client' as const
  };

  const [folders, setFolders] = useState<Folder[]>([
    {
      id: '1',
      name: 'Documentos Fiscais',
      documents: 12,
      createdDate: '2024-01-15'
    },
    {
      id: '2',
      name: 'Contratos',
      documents: 8,
      createdDate: '2024-01-10'
    },
    {
      id: '3',
      name: 'Certificados',
      documents: 5,
      createdDate: '2024-01-05'
    },
    {
      id: '4',
      name: 'Licenças',
      documents: 3,
      createdDate: '2023-12-20'
    }
  ]);

  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Invoice_2024_001.pdf',
      type: 'PDF',
      size: '2.4 MB',
      url: '/documents/invoice_001.pdf',
      uploadDate: '2024-01-15',
      lastModified: '2024-01-15',
      folder: 'Documentos Fiscais',
      description: 'Fatura de importação do lote 001',
      tags: ['fiscal', 'importação'],
      comments: [
        { id: '1', user: 'Maria Santos', message: 'Documento revisado e aprovado', date: '2024-01-16' }
      ]
    },
    {
      id: '2',
      name: 'Contrato_Fornecedor_ABC.docx',
      type: 'DOCX',
      size: '1.8 MB',
      url: '/documents/contrato_abc.docx',
      uploadDate: '2024-01-14',
      lastModified: '2024-01-14',
      folder: 'Contratos',
      description: 'Contrato de fornecimento com ABC Corp',
      tags: ['contrato', 'fornecedor'],
      comments: []
    },
    {
      id: '3',
      name: 'Certificado_Qualidade.jpg',
      type: 'JPG',
      size: '3.2 MB',
      url: '/documents/certificado.jpg',
      uploadDate: '2024-01-13',
      lastModified: '2024-01-13',
      folder: 'Certificados',
      description: 'Certificado de qualidade do produto',
      tags: ['certificado', 'qualidade'],
      comments: [
        { id: '2', user: 'Carlos Lima', message: 'Certificado válido até dezembro 2024', date: '2024-01-14' }
      ]
    },
    {
      id: '4',
      name: 'Licenca_Importacao.pdf',
      type: 'PDF',
      size: '1.1 MB',
      url: '/documents/licenca.pdf',
      uploadDate: '2024-01-12',
      lastModified: '2024-01-12',
      folder: 'Licenças',
      description: 'Licença de importação vigente',
      tags: ['licença', 'importação'],
      comments: []
    },
    {
      id: '5',
      name: 'Planilha_Custos.xlsx',
      type: 'XLSX',
      size: '890 KB',
      url: '/documents/custos.xlsx',
      uploadDate: '2024-01-11',
      lastModified: '2024-01-11',
      description: 'Planilha de análise de custos',
      tags: ['custos', 'análise'],
      comments: []
    }
  ]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setIsUploading(true);
      setUploadProgress(0);

      // Simulação de upload
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsUploading(false);
            return 100;
          }
          return prev + 10;
        });
      }, 200);
    }
  };

  const openDocument = (doc: Document) => {
    window.open(doc.url, '_blank');
  };

  const editDocument = (doc: Document) => {
    setEditingDocument(doc);
  };

  const saveDocumentChanges = () => {
    if (editingDocument) {
      setDocuments(docs => 
        docs.map(doc => 
          doc.id === editingDocument.id ? editingDocument : doc
        )
      );
      setEditingDocument(null);
    }
  };

  const openComments = (doc: Document) => {
    setCommentingDocument(doc);
    setNewComment('');
  };

  const addComment = () => {
    if (commentingDocument && newComment.trim()) {
      const comment: Comment = {
        id: Date.now().toString(),
        user: user.name,
        message: newComment,
        date: new Date().toISOString().split('T')[0]
      };
      
      setDocuments(docs => 
        docs.map(doc => 
          doc.id === commentingDocument.id 
            ? { ...doc, comments: [...(doc.comments || []), comment] }
            : doc
        )
      );
      
      setNewComment('');
      setCommentingDocument(null);
    }
  };

  const openFolder = (folder: Folder) => {
    setSelectedFolder(folder.id);
  };

  const editFolder = (folder: Folder) => {
    setEditingFolder(folder);
    setNewFolderName(folder.name);
  };

  const saveFolderChanges = () => {
    if (editingFolder && newFolderName.trim()) {
      setFolders(folders => 
        folders.map(folder => 
          folder.id === editingFolder.id 
            ? { ...folder, name: newFolderName }
            : folder
        )
      );
      setEditingFolder(null);
      setNewFolderName('');
    }
  };

  const deleteFolder = (folderId: string) => {
    if (confirm('Tem certeza que deseja deletar esta pasta?')) {
      setFolders(folders => folders.filter(folder => folder.id !== folderId));
    }
  };

  const filteredDocuments = selectedFolder 
    ? documents.filter(doc => doc.folder === folders.find(f => f.id === selectedFolder)?.name)
    : documents;

  const stats = [
    {
      title: 'Pastas',
      value: folders.length,
      icon: 'ri-folder-3-line',
      color: 'text-[#0F3D6D]',
      bgColor: 'bg-gradient-to-r from-[#0F3D6D]/10 to-[#0EA5E9]/10 border border-[#0F3D6D]/20'
    },
    {
      title: 'Documentos',
      value: documents.length,
      icon: 'ri-file-text-line',
      color: 'text-[#16A34A]',
      bgColor: 'bg-gradient-to-r from-[#16A34A]/10 to-[#0F3D6D]/10 border border-[#16A34A]/20'
    },
    {
      title: 'Armazenado',
      value: '12.4 GB',
      icon: 'ri-database-2-line',
      color: 'text-[#E0202A]',
      bgColor: 'bg-gradient-to-r from-[#E0202A]/10 to-[#0F3D6D]/10 border border-[#E0202A]/20'
    },
    {
      title: 'Pendente',
      value: '3',
      icon: 'ri-time-line',
      color: 'text-[#F59E0B]',
      bgColor: 'bg-gradient-to-r from-[#F59E0B]/10 to-[#E0202A]/10 border border-[#F59E0B]/20'
    }
  ];

  const downloadDocument = (doc: Document) => {
    // Criar um link temporário para download
    const link = document.createElement('a');
    link.href = doc.url;
    link.download = doc.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const shareDocument = (doc: Document) => {
    setSharingDocument(doc);
    setShareEmail('');
    setShareMessage('');
  };

  const sendShareDocument = () => {
    if (sharingDocument && shareEmail.trim()) {
      // Aqui seria implementada a lógica real de compartilhamento
      alert(`Documento "${sharingDocument.name}" compartilhado com ${shareEmail}`);
      setSharingDocument(null);
      setShareEmail('');
      setShareMessage('');
    }
  };

  const deleteDocument = (doc: Document) => {
    if (confirm(`Tem certeza que deseja deletar o documento "${doc.name}"?`)) {
      setDocuments(docs => docs.filter(d => d.id !== doc.id));
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-[#0F172A]">Gerenciamento de Documentos</h1>
              <p className="text-[#0F172A]/70 mt-1">Organize e gerencie todos os seus documentos de importação</p>
            </div>

            <div className="flex items-center space-x-4">
              <Button 
                variant="outline" 
                size="sm" 
                className="whitespace-nowrap cursor-pointer"
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              >
                <i className={`${viewMode === 'grid' ? 'ri-list-check' : 'ri-grid-line'} mr-2`}></i>
                {viewMode === 'grid' ? 'Lista' : 'Grade'}
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <Card key={index} className="p-6 border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#0F172A]/70">{stat.title}</p>
                    <p className="text-2xl font-bold text-[#0F172A]">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.bgColor}`}>
                    <i className={`${stat.icon} ${stat.color} text-xl`}></i>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Upload Section */}
        <Card className="p-6 border border-[#E5E7EB] shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-[#0F172A]">Upload de Documentos</h3>
              <p className="text-sm text-[#0F172A]/70">Envie seus documentos de importação</p>
            </div>
          </div>

          <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-8 text-center hover:border-[#E0202A]/50 transition-colors">
            <div className="w-12 h-12 bg-gradient-to-r from-[#E0202A]/10 to-[#0F3D6D]/10 rounded-lg flex items-center justify-center mx-auto mb-4 border border-[#E0202A]/20">
              <i className="ri-upload-cloud-2-line text-2xl text-[#E0202A]"></i>
            </div>
            <p className="text-[#0F172A] font-medium mb-2">Arraste arquivos aqui ou clique para selecionar</p>
            <p className="text-[#0F172A]/70 text-sm mb-4">Suporte para PDF, DOC, XLS, JPG, PNG (máx. 10MB)</p>
            
            <input
              type="file"
              id="file-upload"
              className="hidden"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
              onChange={handleFileUpload}
            />
            <label htmlFor="file-upload">
              <Button variant="accent" className="whitespace-nowrap cursor-pointer">
                <i className="ri-upload-line mr-2"></i>
                Selecionar Arquivos
              </Button>
            </label>

            {isUploading && (
              <div className="mt-4">
                <div className="bg-[#E5E7EB] rounded-full h-2 mb-2 max-w-xs mx-auto">
                  <div 
                    className="bg-[#E0202A] h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-sm text-[#0F172A]/70">Enviando... {uploadProgress}%</p>
              </div>
            )}
          </div>
        </Card>

        {/* Navigation Tabs */}
        <Card className="border border-[#E5E7EB] shadow-sm mb-8">
          <div className="border-b border-[#E5E7EB]">
            <div className="flex space-x-1 p-2">
              <button
                onClick={() => { setActiveTab('pastas'); setSelectedFolder(null); }}
                className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'pastas'
                    ? 'bg-[#E0202A] text-white shadow-sm'
                    : 'text-[#0F172A]/70 hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <i className="ri-folder-line mr-2"></i>
                Pastas
              </button>
              <button
                onClick={() => setActiveTab('documentos')}
                className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'documentos'
                    ? 'bg-[#E0202A] text-white shadow-sm'
                    : 'text-[#0F172A]/70 hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <i className="ri-file-text-line mr-2"></i>
                Documentos
              </button>
              <button
                onClick={() => setActiveTab('pesquisa')}
                className={`flex-1 px-4 py-3 text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'pesquisa'
                    ? 'bg-[#E0202A] text-white shadow-sm'
                    : 'text-[#0F172A]/70 hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <i className="ri-search-line mr-2"></i>
                Pesquisa Avançada
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Folders Tab */}
            {activeTab === 'pastas' && (
              <div>
                {selectedFolder ? (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <button 
                          onClick={() => setSelectedFolder(null)}
                          className="w-10 h-10 flex items-center justify-center hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer border border-[#E5E7EB]"
                        >
                          <i className="ri-arrow-left-line text-[#0F172A]"></i>
                        </button>
                        <div>
                          <h3 className="text-lg font-semibold text-[#0F172A]">
                            {folders.find(f => f.id === selectedFolder)?.name}
                          </h3>
                          <p className="text-sm text-[#0F172A]/70">Documentos da pasta</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-4'}>
                      {filteredDocuments.map(doc => (
                        <Card key={doc.id} className={`p-4 border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow ${viewMode === 'list' ? 'flex items-center justify-between' : ''}`}>
                          {viewMode === 'grid' ? (
                            <>
                              <div className="flex items-center space-x-3 mb-4">
                                <div className="w-10 h-10 bg-gradient-to-r from-[#0F3D6D]/10 to-[#0EA5E9]/10 rounded-lg flex items-center justify-center border border-[#0F3D6D]/20">
                                  <i className={`ri-file-${doc.type.toLowerCase()}-line text-[#0F3D6D] text-lg`}></i>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-[#0F172A] truncate">{doc.name}</p>
                                  <p className="text-xs text-[#0F172A]/70">{doc.size}</p>
                                </div>
                              </div>
                              <div className="text-xs text-[#0F172A]/70 mb-4">
                                <p>Enviado: {doc.uploadDate}</p>
                                <p>Modificado: {doc.lastModified}</p>
                              </div>
                              <div className="flex gap-2 mb-3">
                                <Button
                                  variant="primary"
                                  size="sm"
                                  className="flex-1 whitespace-nowrap cursor-pointer"
                                  onClick={() => openDocument(doc)}
                                >
                                  <i className="ri-eye-line mr-1"></i>
                                  Abrir
                                </Button>
                                <button
                                  onClick={() => downloadDocument(doc)}
                                  className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-xs hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-center justify-center"
                                  title="Baixar"
                                >
                                  <i className="ri-download-line text-[#16A34A]"></i>
                                </button>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => shareDocument(doc)}
                                  className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-xs hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-center justify-center"
                                  title="Compartilhar"
                                >
                                  <i className="ri-share-line text-[#0F3D6D]"></i>
                                </button>
                                <button
                                  onClick={() => editDocument(doc)}
                                  className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-xs hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-center justify-center"
                                  title="Editar"
                                >
                                  <i className="ri-edit-line text-[#0F172A]/70"></i>
                                </button>
                                <button
                                  onClick={() => openComments(doc)}
                                  className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-xs hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-center justify-center relative"
                                  title="Comentários"
                                >
                                  <i className="ri-chat-3-line text-[#0F172A]/70"></i>
                                  {doc.comments && doc.comments.length > 0 && (
                                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E0202A] text-white text-xs rounded-full flex items-center justify-center">
                                      {doc.comments.length}
                                    </span>
                                  )}
                                </button>
                                <button
                                  onClick={() => deleteDocument(doc)}
                                  className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-xs hover:bg-[#FEF2F2] transition-colors cursor-pointer flex items-center justify-center"
                                  title="Deletar"
                                >
                                  <i className="ri-delete-bin-line text-[#E0202A]"></i>
                                </button>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex items-center space-x-4 flex-1">
                                <div className="w-10 h-10 bg-gradient-to-r from-[#0F3D6D]/10 to-[#0EA5E9]/10 rounded-lg flex items-center justify-center border border-[#0F3D6D]/20">
                                  <i className={`ri-file-${doc.type.toLowerCase()}-line text-[#0F3D6D] text-lg`}></i>
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium text-[#0F172A]">{doc.name}</p>
                                  <p className="text-sm text-[#0F172A]/70">{doc.size} • Enviado: {doc.uploadDate}</p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Button
                                  variant="primary"
                                  size="sm"
                                  className="whitespace-nowrap cursor-pointer"
                                  onClick={() => openDocument(doc)}
                                >
                                  <i className="ri-eye-line mr-2"></i>
                                  Abrir
                                </Button>
                                <button
                                  onClick={() => downloadDocument(doc)}
                                  className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                                  title="Baixar"
                                >
                                  <i className="ri-download-line text-[#16A34A]"></i>
                                </button>
                                <button
                                  onClick={() => shareDocument(doc)}
                                  className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                                  title="Compartilhar"
                                >
                                  <i className="ri-share-line text-[#0F3D6D]"></i>
                                </button>
                                <button
                                  onClick={() => editDocument(doc)}
                                  className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                                  title="Editar"
                                >
                                  <i className="ri-edit-line text-[#0F172A]/70"></i>
                                </button>
                                <button
                                  onClick={() => openComments(doc)}
                                  className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm hover:bg-[#F8FAFC] transition-colors cursor-pointer relative"
                                  title="Comentários"
                                >
                                  <i className="ri-chat-3-line text-[#0F172A]/70"></i>
                                  {doc.comments && doc.comments.length > 0 && (
                                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E0202A] text-white text-xs rounded-full flex items-center justify-center">
                                      {doc.comments.length}
                                    </span>
                                  )}
                                </button>
                                <button
                                  onClick={() => deleteDocument(doc)}
                                  className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                                  title="Deletar"
                                >
                                  <i className="ri-delete-bin-line text-[#E0202A]"></i>
                                </button>
                              </div>
                            </>
                          )}
                        </Card>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {folders.map(folder => (
                      <Card key={folder.id} className="p-6 border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-[#F59E0B]/10 to-[#E0202A]/10 rounded-lg flex items-center justify-center border border-[#F59E0B]/20">
                            <i className="ri-folder-3-fill text-[#F59E0B] text-xl"></i>
                          </div>
                          <div className="flex space-x-1">
                            <button
                              onClick={() => editFolder(folder)}
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
                            >
                              <i className="ri-edit-line text-[#0F172A]/70 text-sm"></i>
                            </button>
                            <button
                              onClick={() => deleteFolder(folder.id)}
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                            >
                              <i className="ri-delete-bin-line text-[#E0202A] text-sm"></i>
                            </button>
                          </div>
                        </div>
                        <h3 className="font-semibold text-[#0F172A] mb-2">{folder.name}</h3>
                        <p className="text-sm text-[#0F172A]/70 mb-2">{folder.documents} documentos</p>
                        <p className="text-xs text-[#0F172A]/50 mb-4">Criado: {folder.createdDate}</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full whitespace-nowrap cursor-pointer"
                          onClick={() => openFolder(folder)}
                        >
                          <i className="ri-folder-open-line mr-2"></i>
                          Abrir Pasta
                        </Button>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Documents Tab */}
            {activeTab === 'documentos' && (
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-4'}>
                {documents.map(doc => (
                  <Card key={doc.id} className={`p-4 border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow ${viewMode === 'list' ? 'flex items-center justify-between' : ''}`}>
                    {viewMode === 'grid' ? (
                      <>
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="w-10 h-10 bg-gradient-to-r from-[#0F3D6D]/10 to-[#0EA5E9]/10 rounded-lg flex items-center justify-center border border-[#0F3D6D]/20">
                            <i className={`ri-file-${doc.type.toLowerCase()}-line text-[#0F3D6D] text-lg`}></i>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#0F172A] truncate">{doc.name}</p>
                            <p className="text-xs text-[#0F172A]/70">{doc.size}</p>
                          </div>
                        </div>
                        {doc.folder && (
                          <div className="mb-3">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-[#F8FAFC] text-[#0F172A]/70 border border-[#E5E7EB]">
                              <i className="ri-folder-line mr-1"></i>
                              {doc.folder}
                            </span>
                          </div>
                        )}
                        <div className="text-xs text-[#0F172A]/70 mb-4">
                          <p>Enviado: {doc.uploadDate}</p>
                          <p>Modificado: {doc.lastModified}</p>
                        </div>
                        {doc.tags && doc.tags.length > 0 && (
                          <div className="mb-4">
                            <div className="flex flex-wrap gap-1">
                              {doc.tags.map((tag, index) => (
                                <span key={index} className="px-2 py-1 bg-[#0F3D6D]/10 text-[#0F3D6D] text-xs rounded border border-[#0F3D6D]/20">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="flex gap-2 mb-3">
                          <Button
                            variant="primary"
                            size="sm"
                            className="flex-1 whitespace-nowrap cursor-pointer"
                            onClick={() => openDocument(doc)}
                          >
                            <i className="ri-eye-line mr-1"></i>
                            Abrir
                          </Button>
                          <button
                            onClick={() => downloadDocument(doc)}
                            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-xs hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-center justify-center"
                            title="Baixar"
                          >
                            <i className="ri-download-line text-[#16A34A]"></i>
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => shareDocument(doc)}
                            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-xs hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-center justify-center"
                            title="Compartilhar"
                          >
                            <i className="ri-share-line text-[#0F3D6D]"></i>
                          </button>
                          <button
                            onClick={() => editDocument(doc)}
                            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-xs hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-center justify-center"
                            title="Editar"
                          >
                            <i className="ri-edit-line text-[#0F172A]/70"></i>
                          </button>
                          <button
                            onClick={() => openComments(doc)}
                            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-xs hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-center justify-center relative"
                            title="Comentários"
                          >
                            <i className="ri-chat-3-line text-[#0F172A]/70"></i>
                            {doc.comments && doc.comments.length > 0 && (
                              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E0202A] text-white text-xs rounded-full flex items-center justify-center">
                                {doc.comments.length}
                              </span>
                            )}
                          </button>
                          <button
                            onClick={() => deleteDocument(doc)}
                            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-xs hover:bg-[#FEF2F2] transition-colors cursor-pointer flex items-center justify-center"
                            title="Deletar"
                          >
                            <i className="ri-delete-bin-line text-[#E0202A]"></i>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="w-10 h-10 bg-gradient-to-r from-[#0F3D6D]/10 to-[#0EA5E9]/10 rounded-lg flex items-center justify-center border border-[#0F3D6D]/20">
                            <i className={`ri-file-${doc.type.toLowerCase()}-line text-[#0F3D6D] text-lg`}></i>
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-[#0F172A]">{doc.name}</p>
                            <div className="flex items-center gap-4 text-sm text-[#0F172A]/70">
                              <span>{doc.size}</span>
                              <span>Enviado: {doc.uploadDate}</span>
                              {doc.folder && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-[#F8FAFC] text-[#0F172A]/70 border border-[#E5E7EB]">
                                  <i className="ri-folder-line mr-1"></i>
                                  {doc.folder}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="primary"
                            size="sm"
                            className="whitespace-nowrap cursor-pointer"
                            onClick={() => openDocument(doc)}
                          >
                            <i className="ri-eye-line mr-2"></i>
                            Abrir
                          </Button>
                          <button
                            onClick={() => downloadDocument(doc)}
                            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                            title="Baixar"
                          >
                            <i className="ri-download-line text-[#16A34A]"></i>
                          </button>
                          <button
                            onClick={() => shareDocument(doc)}
                            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                            title="Compartilhar"
                          >
                            <i className="ri-share-line text-[#0F3D6D]"></i>
                          </button>
                          <button
                            onClick={() => editDocument(doc)}
                            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <i className="ri-edit-line text-[#0F172A]/70"></i>
                          </button>
                          <button
                            onClick={() => openComments(doc)}
                            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm hover:bg-[#F8FAFC] transition-colors cursor-pointer relative"
                            title="Comentários"
                          >
                            <i className="ri-chat-3-line text-[#0F172A]/70"></i>
                            {doc.comments && doc.comments.length > 0 && (
                              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#A0202A] text-white text-xs rounded-full flex items-center justify-center">
                                {doc.comments.length}
                              </span>
                            )}
                          </button>
                          <button
                            onClick={() => deleteDocument(doc)}
                            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                            title="Deletar"
                          >
                            <i className="ri-delete-bin-line text-[#E0202A]"></i>
                          </button>
                        </div>
                      </>
                    )}
                  </Card>
                ))}
              </div>
            )}

            {/* Search Tab */}
            {activeTab === 'pesquisa' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-2">Buscar por nome</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#A0202A] focus:border-transparent text-[#0F172A]"
                      placeholder="Nome do arquivo..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-2">Tipo de arquivo</label>
                    <select className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#A0202A] focus:border-transparent pr-8 text-[#0F172A]">
                      <option value="">Todos os tipos</option>
                      <option value="PDF">PDF</option>
                      <option value="DOCX">Word</option>
                      <option value="XLSX">Excel</option>
                      <option value="JPG">Imagem</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-2">Pasta</label>
                    <select className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent pr-8 text-[#0F172A]">
                      <option value="">Todas as pastas</option>
                      {folders.map(folder => (
                        <option key={folder.id} value={folder.name}>{folder.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-2">Data de envio (de)</label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-2">Data de envio (até)</label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent text-[#0F172A]"
                    />
                  </div>
                </div>

                <div className="flex justify-center">
                  <Button variant="accent" className="whitespace-nowrap cursor-pointer">
                    <i className="ri-search-line mr-2"></i>
                    Buscar Documentos
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Share Document Modal */}
      {sharingDocument && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-[#0F172A]">Compartilhar Documento</h3>
                <button
                  onClick={() => setSharingDocument(null)}
                  className="w-8 h-8 flex items-center justify-center hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
                >
                  <i className="ri-close-line text-[#0F172A]/70"></i>
                </button>
              </div>

              <div className="mb-4">
                <p className="text-sm text-[#0F172A]/70 mb-4">Documento: {sharingDocument.name}</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-2">Email do destinatário</label>
                  <input
                    type="email"
                    value={shareEmail}
                    onChange={(e) => setShareEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent text-[#0F172A]"
                    placeholder="exemplo@email.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-2">Mensagem (opcional)</label>
                  <textarea
                    value={shareMessage}
                    onChange={(e) => setShareMessage(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent text-[#0F172A]"
                    rows={3}
                    placeholder="Adicione uma mensagem..."
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button
                  variant="outline"
                  className="flex-1 whitespace-nowrap cursor-pointer"
                  onClick={() => setSharingDocument(null)}
                >
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  className="flex-1 whitespace-nowrap cursor-pointer"
                  onClick={sendShareDocument}
                  disabled={!shareEmail.trim()}
                >
                  <i className="ri-share-line mr-2"></i>
                  Compartilhar
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Edit Document Modal */}
      {editingDocument && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-[#0F172A]">Editar Informações</h3>
                <button
                  onClick={() => setEditingDocument(null)}
                  className="w-8 h-8 flex items-center justify-center hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
                >
                  <i className="ri-close-line text-[#0F172A]/70"></i>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-2">Nome do arquivo</label>
                  <input
                    type="text"
                    value={editingDocument.name}
                    onChange={(e) => setEditingDocument({...editingDocument, name: e.target.value})}
                    className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-2">Descrição</label>
                  <textarea
                    value={editingDocument.description || ''}
                    onChange={(e) => setEditingDocument({...editingDocument, description: e.target.value})}
                    className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent text-[#0F172A]"
                    rows={3}
                    placeholder="Descrição do documento..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-2">Tags</label>
                  <input
                    type="text"
                    value={editingDocument.tags?.join(', ') || ''}
                    onChange={(e) => setEditingDocument({...editingDocument, tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)})}
                    className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent text-[#0F172A]"
                    placeholder="tag1, tag2, tag3..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-2">Pasta</label>
                  <select
                    value={editingDocument.folder || ''}
                    onChange={(e) => setEditingDocument({...editingDocument, folder: e.target.value})}
                    className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent pr-8 text-[#0F172A]"
                  >
                    <option value="">Sem pasta</option>
                    {folders.map(folder => (
                      <option key={folder.id} value={folder.name}>{folder.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button
                  variant="outline"
                  className="flex-1 whitespace-nowrap cursor-pointer"
                  onClick={() => setEditingDocument(null)}
                >
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  className="flex-1 whitespace-nowrap cursor-pointer"
                  onClick={saveDocumentChanges}
                >
                  Salvar
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Edit Folder Modal */}
      {editingFolder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-[#0F172A]">Editar Pasta</h3>
                <button
                  onClick={() => setEditingFolder(null)}
                  className="w-8 h-8 flex items-center justify-center hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
                >
                  <i className="ri-close-line text-[#0F172A]/70"></i>
                </button>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-[#0F172A] mb-2">Nome da pasta</label>
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent text-[#0F172A]"
                  placeholder="Nome da pasta..."
                />
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 whitespace-nowrap cursor-pointer"
                  onClick={() => setEditingFolder(null)}
                >
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  className="flex-1 whitespace-nowrap cursor-pointer"
                  onClick={saveFolderChanges}
                >
                  Salvar
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Comments Modal */}
      {commentingDocument && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-[#0F172A]">Comentários</h3>
                <button
                  onClick={() => setCommentingDocument(null)}
                  className="w-8 h-8 flex items-center justify-center hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
                >
                  <i className="ri-close-line text-[#0F172A]/70"></i>
                </button>
              </div>

              <div className="mb-4">
                <p className="text-sm text-[#0F172A]/70 mb-2">Documento: {commentingDocument.name}</p>
              </div>

              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                {commentingDocument.comments && commentingDocument.comments.length > 0 ? (
                  commentingDocument.comments.map(comment => (
                    <div key={comment.id} className="bg-[#F8FAFC] p-4 rounded-lg border border-[#E5E7EB]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-[#0F172A]">{comment.user}</span>
                        <span className="text-xs text-[#0F172A]/70">{comment.date}</span>
                      </div>
                      <p className="text-sm text-[#0F172A]/80">{comment.message}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-[#0F172A]/70 text-center py-4">Nenhum comentário ainda</p>
                )}
              </div>

              <div className="space-y-3">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#E0202A] focus:border-transparent text-[#0F172A]"
                  rows={3}
                  placeholder="Adicione seu comentário..."
                />
                
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 whitespace-nowrap cursor-pointer"
                    onClick={() => setCommentingDocument(null)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="primary"
                    className="flex-1 whitespace-nowrap cursor-pointer"
                    onClick={addComment}
                    disabled={!newComment.trim()}
                  >
                    Comentar
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
