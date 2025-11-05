
'use client';

import { useState } from 'react';

interface OnboardingItem {
  id: string;
  client: string;
  clientEmail: string;
  assignedAnalyst: string;
  status: 'pending' | 'in_progress' | 'review' | 'approved' | 'rejected';
  progress: number;
  createdAt: string;
  lastUpdate: string;
  documents: KYCDocument[];
  checklist: ChecklistItem[];
  comments: Comment[];
  rejectionReason?: string;
}

interface KYCDocument {
  id: string;
  name: string;
  type: 'identity' | 'address' | 'business' | 'financial' | 'tax' | 'other';
  status: 'pending' | 'uploaded' | 'verified' | 'rejected';
  uploadedAt?: string;
  rejectionReason?: string;
}

interface ChecklistItem {
  id: string;
  title: string;
  category: string;
  required: boolean;
  completed: boolean;
  completedAt?: string;
  notes?: string;
}

interface Comment {
  id: string;
  user: string;
  message: string;
  timestamp: string;
  type: 'info' | 'warning' | 'success' | 'error';
}

const mockOnboardingItems: OnboardingItem[] = [
  {
    id: '1',
    client: 'TechMobile Ltda',
    clientEmail: 'contato@techmobile.com',
    assignedAnalyst: 'Ana Costa',
    status: 'in_progress',
    progress: 65,
    createdAt: '2024-01-10',
    lastUpdate: '2024-01-15',
    documents: [
      { id: '1', name: 'CNPJ', type: 'business', status: 'verified', uploadedAt: '2024-01-12' },
      { id: '2', name: 'Contrato Social', type: 'business', status: 'verified', uploadedAt: '2024-01-12' },
      { id: '3', name: 'Comprovante Endereço', type: 'address', status: 'uploaded', uploadedAt: '2024-01-14' },
      { id: '4', name: 'Declaração IR', type: 'tax', status: 'pending' }
    ],
    checklist: [
      { id: '1', title: 'Documentos da Empresa', category: 'Documentação', required: true, completed: true, completedAt: '2024-01-12' },
      { id: '2', title: 'Verificação KYC', category: 'Compliance', required: true, completed: true, completedAt: '2024-01-13' },
      { id: '3', title: 'Análise Financeira', category: 'Financeiro', required: true, completed: false },
      { id: '4', title: 'Aprovação Final', category: 'Aprovação', required: true, completed: false }
    ],
    comments: [
      { id: '1', user: 'Ana Costa', message: 'Documentos iniciais recebidos e verificados', timestamp: '2024-01-13 10:30', type: 'success' },
      { id: '2', user: 'Pedro Silva', message: 'Aguardando comprovante de renda atualizado', timestamp: '2024-01-14 15:20', type: 'warning' }
    ]
  },
  {
    id: '2',
    client: 'InfoTech Corp',
    clientEmail: 'admin@infotech.com',
    assignedAnalyst: 'Pedro Silva',
    status: 'review',
    progress: 90,
    createdAt: '2024-01-05',
    lastUpdate: '2024-01-16',
    documents: [
      { id: '5', name: 'CNPJ', type: 'business', status: 'verified' },
      { id: '6', name: 'Balanço Patrimonial', type: 'financial', status: 'verified' },
      { id: '7', name: 'Certidões Negativas', type: 'tax', status: 'verified' }
    ],
    checklist: [
      { id: '5', title: 'Documentos da Empresa', category: 'Documentação', required: true, completed: true },
      { id: '6', title: 'Verificação KYC', category: 'Compliance', required: true, completed: true },
      { id: '7', title: 'Análise Financeira', category: 'Financeiro', required: true, completed: true },
      { id: '8', title: 'Aprovação Final', category: 'Aprovação', required: true, completed: false }
    ],
    comments: [
      { id: '3', user: 'Pedro Silva', message: 'Todos os documentos verificados. Aguardando aprovação final.', timestamp: '2024-01-16 09:15', type: 'info' }
    ]
  }
];

export default function CurrencyOnboardingPage() {
  const [onboardingItems, setOnboardingItems] = useState<OnboardingItem[]>(mockOnboardingItems);
  const [selectedItem, setSelectedItem] = useState<OnboardingItem | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<KYCDocument | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [newComment, setNewComment] = useState('');
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [documentToShare, setDocumentToShare] = useState<any>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'review': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'in_progress': return 'Em Andamento';
      case 'review': return 'Em Revisão';
      case 'approved': return 'Aprovado';
      case 'rejected': return 'Rejeitado';
      default: return 'Desconhecido';
    }
  };

  const getDocumentTypeLabel = (type: string) => {
    switch (type) {
      case 'identity': return 'Identidade';
      case 'address': return 'Endereço';
      case 'business': return 'Empresarial';
      case 'financial': return 'Financeiro';
      case 'tax': return 'Fiscal';
      case 'other': return 'Outros';
      default: return 'Desconhecido';
    }
  };

  const handleViewDetails = (item: OnboardingItem) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const handleViewDocument = (document: KYCDocument) => {
    setSelectedDocument(document);
    setShowDocumentModal(true);
  };

  const handleDownloadDocument = (document: KYCDocument) => {
    // Simular download do documento
    const link = document.createElement('a');
    link.href = '#';
    link.download = `${document.name}.pdf`;
    link.click();
    alert(`Download do documento "${document.name}" iniciado!`);
  };

  const handleShareDocument = (doc: any) => {
    const shareDocument = async (method: 'whatsapp' | 'email') => {
      try {
        setIsLoading(true);
        
        // Simular preparação do documento para compartilhamento
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const documentInfo = {
          name: doc.name,
          type: doc.type,
          uploadedBy: doc.uploadedBy,
          date: doc.date,
          size: doc.size || '2.5 MB',
          clientName: 'Maria Silva'
        };

        if (method === 'whatsapp') {
          // Compartilhamento via WhatsApp - redirecionamento personalizado
          const message = `📄 *Documento Câmbio*\n\n` +
                         `👤 *Cliente:* ${documentInfo.clientName}\n` +
                         `📋 *Documento:* ${documentInfo.name}\n` +
                         `📂 *Tipo:* ${documentInfo.type}\n` +
                         `👤 *Enviado por:* ${documentInfo.uploadedBy}\n` +
                         `📅 *Data:* ${documentInfo.date}\n` +
                         `📊 *Tamanho:* ${documentInfo.size}\n\n` +
                         `💼 *Processo de Onboarding Câmbio*\n` +
                         `🏢 *TradeFlow Solutions*\n\n` +
                         `ℹ️ Este documento faz parte do processo de abertura de conta para operações de câmbio.`;
          
          // Usar o redirecionamento personalizado para consultor
          const whatsappUrl = `https://api.whatsapp.com/send/?phone=8613481694048&text=${encodeURIComponent(`Olá! Gostaria de falar com um consultor especializado em importação sobre o documento: ${documentInfo.name}. Preciso de ajuda com meu processo de importação.`)}&type=phone_number&app_absent=0`;
          window.open(whatsappUrl, '_blank');
          setNotification('Redirecionando para conversa com consultor especializado!');
          
        } else if (method === 'email') {
          // Compartilhamento via Email
          const subject = `Documento Câmbio - ${documentInfo.name} - ${documentInfo.clientName}`;
          const body = `Prezado(a),\n\n` +
                      `Segue anexo o documento do processo de onboarding de câmbio:\n\n` +
                      `👤 Cliente: ${documentInfo.clientName}\n` +
                      `📋 Documento: ${documentInfo.name}\n` +
                      `📂 Tipo: ${documentInfo.type}\n` +
                      `👤 Enviado por: ${documentInfo.uploadedBy}\n` +
                      `📅 Data: ${documentInfo.date}\n` +
                      `📊 Tamanho: ${documentInfo.size}\n\n` +
                      `Este documento faz parte do processo de abertura de conta para operações de câmbio.\n\n` +
                      `Para dúvidas ou esclarecimentos, entre em contato conosco.\n\n` +
                      `Atenciosamente,\n` +
                      `Equipe TradeFlow Solutions\n` +
                      `📧 cambio@tradeflow.com.br\n` +
                      `📞 (11) 3000-0000`;

          // Tentar usar Web Share API para email com arquivo
          if (navigator.share) {
            try {
              // Simular criação do arquivo para compartilhamento
              const blob = new Blob([`Documento: ${documentInfo.name}\nProcesso: Onboarding Câmbio\nCliente: ${documentInfo.clientName}`], 
                { type: 'application/pdf' });
              const file = new File([blob], documentInfo.name, { type: 'application/pdf' });
              
              await navigator.share({
                title: subject,
                text: body,
                files: [file]
              });
              
              setNotification('Documento compartilhado via email com sucesso!');
            } catch (err) {
              // Fallback para mailto
              const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              window.location.href = mailtoUrl;
              setNotification('Cliente de email aberto para compartilhamento!');
            }
          } else {
            // Fallback para mailto
            const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            window.location.href = mailtoUrl;
            setNotification('Cliente de email aberto para compartilhamento!');
          }
        }
        
      } catch (error) {
        console.error('Erro ao compartilhar documento:', error);
        setNotification('Erro ao compartilhar documento. Tente novamente.');
      } finally {
        setIsLoading(false);
        setShareModalOpen(false);
        setDocumentToShare(null);
      }
    };

    // Abrir modal de seleção do método de compartilhamento
    setDocumentToShare(doc);
    setShareModalOpen(true);
  };

  const handleShowApprovalModal = () => {
    setShowApprovalModal(true);
  };

  const handleApproveAccount = async () => {
    if (!selectedItem) return;

    setApprovalLoading(true);
    try {
      // Simular processo de aprovação
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Atualizar status do item
      const updatedItems = onboardingItems.map(item =>
        item.id === selectedItem.id
          ? { ...item, status: 'approved' as OnboardingItem['status'], progress: 100 }
          : item
      );
      setOnboardingItems(updatedItems);

      // Atualizar item selecionado
      setSelectedItem({ ...selectedItem, status: 'approved', progress: 100 });

      // Simular notificação ao cliente
      alert(`Conta aprovada com sucesso! ${selectedItem.client} foi notificado por email.`);

      setShowApprovalModal(false);
    } catch (error) {
      console.error('Erro ao aprovar conta:', error);
      alert('Erro ao aprovar conta. Tente novamente.');
    } finally {
      setApprovalLoading(false);
    }
  };

  const handleUpdateStatus = (newStatus: OnboardingItem['status']) => {
    if (!selectedItem) return;

    const updatedItems = onboardingItems.map(item =>
      item.id === selectedItem.id ? { ...item, status: newStatus } : item
    );
    setOnboardingItems(updatedItems);
    setSelectedItem({ ...selectedItem, status: newStatus });
  };

  const handleAddComment = () => {
    if (!newComment.trim() || !selectedItem) return;

    const comment: Comment = {
      id: Date.now().toString(),
      user: 'Admin User',
      message: newComment,
      timestamp: new Date().toLocaleString('pt-BR'),
      type: 'info'
    };

    const updatedItem = {
      ...selectedItem,
      comments: [...selectedItem.comments, comment]
    };

    const updatedItems = onboardingItems.map(item =>
      item.id === selectedItem.id ? updatedItem : item
    );

    setOnboardingItems(updatedItems);
    setSelectedItem(updatedItem);
    setNewComment('');
  };

  const filteredItems = onboardingItems.filter(item =>
    filterStatus === 'all' || item.status === filterStatus
  );

  const stats = {
    total: onboardingItems.length,
    pending: onboardingItems.filter(item => item.status === 'pending').length,
    inProgress: onboardingItems.filter(item => item.status === 'in_progress').length,
    approved: onboardingItems.filter(item => item.status === 'approved').length
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Onboarding de Câmbio</h1>
          <p className="text-gray-600 mt-1">Gerencie o processo KYC e aprovação de clientes</p>
        </div>

        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
          <i className="ri-user-add-line mr-2"></i>
          Novo Onboarding
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total de Processos</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-user-line text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Pendentes</p>
              <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
            </div>
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-gray-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Em Andamento</p>
              <p className="text-3xl font-bold text-gray-900">{stats.inProgress}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <i className="ri-loader-line text-yellow-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Aprovados</p>
              <p className="text-3xl font-bold text-gray-900">{stats.approved}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">Filtrar por Status:</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todos</option>
            <option value="pending">Pendentes</option>
            <option value="in_progress">Em Andamento</option>
            <option value="review">Em Revisão</option>
            <option value="approved">Aprovados</option>
            <option value="rejected">Rejeitados</option>
          </select>
        </div>
      </div>

      {/* Onboarding List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Processos de Onboarding ({filteredItems.length})
          </h3>
        </div>

        <div className="divide-y divide-gray-200">
          {filteredItems.map((item) => (
            <div key={item.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-3">
                    <h4 className="text-lg font-semibold text-gray-900">{item.client}</h4>
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(item.status)}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Email:</p>
                      <p className="font-medium text-gray-900">{item.clientEmail}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Analista:</p>
                      <p className="font-medium text-gray-900">{item.assignedAnalyst}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Criado em:</p>
                      <p className="font-medium text-gray-900">{item.createdAt}</p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Progresso</span>
                      <span className="text-sm text-gray-600">{item.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${item.progress}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Documents Status */}
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1">
                      <i className="ri-file-check-line text-green-500"></i>
                      <span className="text-gray-600">
                        {item.documents.filter(doc => doc.status === 'verified').length} verificados
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-file-upload-line text-blue-500"></i>
                      <span className="text-gray-600">
                        {item.documents.filter(doc => doc.status === 'uploaded').length} enviados
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <i className="ri-file-warning-line text-orange-500"></i>
                      <span className="text-gray-600">
                        {item.documents.filter(doc => doc.status === 'pending').length} pendentes
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handleViewDetails(item)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Ver Detalhes
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {showModal && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selectedItem.client}</h2>
                <p className="text-gray-600">Onboarding de Câmbio</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-96 space-y-6">
              {/* Status and Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(selectedItem.status)}`}>
                    {getStatusLabel(selectedItem.status)}
                  </span>
                  <span className="text-sm text-gray-600">
                    Progresso: {selectedItem.progress}%
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <select
                    value={selectedItem.status}
                    onChange={(e) => handleUpdateStatus(e.target.value as OnboardingItem['status'])}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="pending">Pendente</option>
                    <option value="in_progress">Em Andamento</option>
                    <option value="review">Em Revisão</option>
                    <option value="approved">Aprovado</option>
                    <option value="rejected">Rejeitado</option>
                  </select>
                </div>
              </div>

              {/* Checklist */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Checklist de Onboarding</h3>
                <div className="space-y-3">
                  {selectedItem.checklist.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          item.completed ? 'bg-green-500' : 'bg-gray-300'
                        }`}>
                          {item.completed && <i className="ri-check-line text-white text-xs"></i>}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{item.title}</p>
                          <p className="text-sm text-gray-600">{item.category}</p>
                        </div>
                      </div>
                      {item.required && (
                        <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                          Obrigatório
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Documents */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Documentos KYC</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedItem.documents.map((doc) => (
                    <div key={doc.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{doc.name}</h4>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${
                            doc.status === 'verified' ? 'bg-green-100 text-green-800' :
                              doc.status === 'uploaded' ? 'bg-blue-100 text-blue-800' :
                                doc.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                  'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {doc.status === 'verified' ? 'Verificado' :
                            doc.status === 'uploaded' ? 'Enviado' :
                              doc.status === 'rejected' ? 'Rejeitado' : 'Pendente'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        Tipo: {getDocumentTypeLabel(doc.type)}
                      </p>
                      {doc.uploadedAt && (
                        <p className="text-xs text-gray-500 mb-3">
                          Enviado em: {doc.uploadedAt}
                        </p>
                      )}
                      {doc.rejectionReason && (
                        <p className="text-xs text-red-600 mb-3">
                          Motivo da rejeição: {doc.rejectionReason}
                        </p>
                      )}

                      {/* Botões de ação do documento */}
                      {doc.status !== 'pending' && (
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleViewDocument(doc)}
                            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium flex items-center justify-center"
                          >
                            <i className="ri-eye-line mr-1"></i>
                            Visualizar
                          </button>
                          <button
                            onClick={() => handleDownloadDocument(doc)}
                            className="flex-1 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-xs font-medium flex items-center justify-center"
                          >
                            <i className="ri-download-line mr-1"></i>
                            Baixar
                          </button>
                          <button
                            onClick={() => handleShareDocument(doc)}
                            className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs font-medium flex items-center justify-center"
                          >
                            <i className="ri-share-line mr-1"></i>
                            Compartilhar
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Comments */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Histórico e Comentários</h3>
                <div className="space-y-3 mb-4">
                  {selectedItem.comments.map((comment) => (
                    <div key={comment.id} className="flex space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                        {comment.user.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-gray-900 text-sm">{comment.user}</span>
                          <span className="text-xs text-gray-500">{comment.timestamp}</span>
                        </div>
                        <div
                          className={`p-3 rounded-lg text-sm ${
                            comment.type === 'success' ? 'bg-green-50 text-green-800' :
                              comment.type === 'warning' ? 'bg-yellow-50 text-yellow-800' :
                                comment.type === 'error' ? 'bg-red-50 text-red-800' :
                                  'bg-gray-50 text-gray-800'
                          }`}
                        >
                          {comment.message}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Comment */}
                <div className="flex space-x-3">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Adicionar comentário..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleAddComment}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <i className="ri-send-plane-line"></i>
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
              <div className="text-sm text-gray-600">
                Última atualização: {selectedItem.lastUpdate}
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Fechar
                </button>
                <button
                  onClick={handleShowApprovalModal}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <i className="ri-check-line mr-2"></i>
                  Aprovar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document View Modal */}
      {showDocumentModal && selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selectedDocument.name}</h2>
                <p className="text-gray-600">Visualização do Documento</p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleDownloadDocument(selectedDocument)}
                  className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Baixar documento"
                >
                  <i className="ri-download-line text-lg"></i>
                </button>
                <button
                  onClick={() => handleShareDocument(selectedDocument)}
                  className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Compartilhar documento"
                >
                  <i className="ri-share-line text-lg"></i>
                </button>
                <button
                  onClick={() => setShowDocumentModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            {/* Document Preview */}
            <div className="p-6 overflow-y-auto max-h-96">
              <div className="bg-gray-100 rounded-lg p-8 text-center min-h-[400px] flex items-center justify-center">
                <div>
                  <i className="ri-file-text-line text-6xl text-gray-400 mb-4"></i>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    Prévia do Documento
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {selectedDocument.name} - {getDocumentTypeLabel(selectedDocument.type)}
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">
                      Status: <span className="font-medium">
                        {selectedDocument.status === 'verified' ? 'Verificado' :
                          selectedDocument.status === 'uploaded' ? 'Enviado' :
                            selectedDocument.status === 'rejected' ? 'Rejeitado' : 'Pendente'}
                      </span>
                    </p>
                    {selectedDocument.uploadedAt && (
                      <p className="text-sm text-gray-500">
                        Enviado em: {selectedDocument.uploadedAt}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center space-x-4">
                <span
                  className={`px-3 py-1 text-sm font-medium rounded-full ${
                    selectedDocument.status === 'verified' ? 'bg-green-100 text-green-800' :
                      selectedDocument.status === 'uploaded' ? 'bg-blue-100 text-blue-800' :
                        selectedDocument.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                  }`}
                >
                  {selectedDocument.status === 'verified' ? 'Verificado' :
                    selectedDocument.status === 'uploaded' ? 'Enviado' :
                      selectedDocument.status === 'rejected' ? 'Rejeitado' : 'Pendente'}
                </span>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleDownloadDocument(selectedDocument)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <i className="ri-download-line mr-2"></i>
                  Baixar
                </button>
                <button
                  onClick={() => handleShareDocument(selectedDocument)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <i className="ri-share-line mr-2"></i>
                  Compartilhar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Approval Confirmation Modal */}
      {showApprovalModal && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <i className="ri-check-line text-2xl text-green-600"></i>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Confirmar Aprovação</h3>
                  <p className="text-sm text-gray-600">Aprovar conta do cliente</p>
                </div>
              </div>

              <p className="text-gray-700 mb-6">
                Tem certeza que deseja aprovar a conta de <strong>{selectedItem.client}</strong>? 
                O cliente será notificado automaticamente por email sobre a aprovação.
              </p>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowApprovalModal(false)}
                  disabled={approvalLoading}
                  className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleApproveAccount}
                  disabled={approvalLoading}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {approvalLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Aprovando...
                    </>
                  ) : (
                    <>
                      <i className="ri-check-line mr-2"></i>
                      Sim, Aprovar
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Compartilhamento */}
      {shareModalOpen && documentToShare && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Compartilhar Documento
              </h3>
              <button
                onClick={() => setShareModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="mb-6">
              <div className="p-4 bg-gray-50 rounded-lg mb-4">
                <div className="flex items-center mb-2">
                  <i className="ri-file-text-line text-blue-600 mr-2"></i>
                  <span className="font-medium text-gray-900">{documentToShare.name}</span>
                </div>
                <div className="text-sm text-gray-600">
                  <div>Tipo: {documentToShare.type}</div>
                  <div>Enviado por: {documentToShare.uploadedBy}</div>
                  <div>Data: {documentToShare.date}</div>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-4">
                Escolha como deseja compartilhar este documento:
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => handleShareDocument(documentToShare).then(() => shareDocument('whatsapp'))}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="ri-whatsapp-line mr-2"></i>
                  {isLoading ? 'Compartilhando...' : 'Compartilhar via WhatsApp'}
                </button>

                <button
                  onClick={() => handleShareDocument(documentToShare).then(() => shareDocument('email'))}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="ri-mail-line mr-2"></i>
                  {isLoading ? 'Compartilhando...' : 'Compartilhar via Email'}
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShareModalOpen(false)}
                disabled={isLoading}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
