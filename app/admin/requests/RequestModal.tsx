'use client';

import { useState, useRef } from 'react';

interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  role: string;
}

interface Comment {
  id: string;
  user: string;
  avatar: string;
  message: string;
  timestamp: string;
  type: 'comment' | 'system' | 'status_change';
}

interface Request {
  id: string;
  title: string;
  client: string;
  analyst: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
  attachments: number;
  suppliersFound: number;
  quotesReceived: number;
  estimatedCost?: number;
  finalCost?: number;
  description: string;
  tags: string[];
  internalNotes?: string;
  clientFeedback?: string;
  status: string;
  teamMembers: TeamMember[];
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

interface RequestModalProps {
  request: Request | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (request: Request) => void;
}

const availableTeamMembers: TeamMember[] = [
  { id: '1', name: 'Ana Costa', avatar: 'AC', role: 'Account Manager' },
  { id: '2', name: 'Pedro Silva', avatar: 'PS', role: 'Analista Sourcing' },
  { id: '3', name: 'Mariana Lima', avatar: 'ML', role: 'Analista Sourcing' },
  { id: '4', name: 'Carlos Santos', avatar: 'CS', role: 'Account Manager' },
  { id: '5', name: 'Julia Ferreira', avatar: 'JF', role: 'Analista Junior' },
  { id: '6', name: 'Lucas Pereira', avatar: 'LP', role: 'Coordenador' }
];

const availableClients = [
  'Tech Solutions', 'Indústria ABC', 'Fashion Corp', 'Global Import SA', 
  'Smart Devices Inc', 'AutoParts Brasil', 'MedTech Ltda', 'Electronics Plus'
];

export default function RequestModal({ request, isOpen, onClose, onSave }: RequestModalProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'team' | 'notes' | 'attachments' | 'comments'>('details');
  const [formData, setFormData] = useState<Partial<Request>>(request || {});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [showTeamDropdown, setShowTeamDropdown] = useState(false);
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mockComments: Comment[] = [
    {
      id: '1',
      user: 'Ana Costa',
      avatar: 'AC',
      message: 'Iniciando pesquisa de fornecedores na China e Coreia do Sul. Foco em empresas com certificação ISO.',
      timestamp: '2024-01-15 10:30',
      type: 'comment'
    },
    {
      id: '2', 
      user: 'Sistema',
      avatar: 'SYS',
      message: 'Status alterado de "Nova" para "Em Pesquisa"',
      timestamp: '2024-01-15 10:35',
      type: 'system'
    },
    {
      id: '3',
      user: 'Pedro Silva',
      avatar: 'PS',
      message: 'Encontrei 8 fornecedores potenciais. Enviando RFQs para todos. Prazo estimado: 3-5 dias para respostas.',
      timestamp: '2024-01-15 14:20',
      type: 'comment'
    },
    {
      id: '4',
      user: 'Ana Costa',
      avatar: 'AC',
      message: 'Recebi 5 cotações até agora. Melhor preço: $89/unidade com MOQ 500pcs da Shenzhen Electronics Co.',
      timestamp: '2024-01-16 09:15',
      type: 'comment'
    },
    {
      id: '5',
      user: 'Sistema',
      avatar: 'SYS',
      message: 'Pedro Silva adicionado à equipe',
      timestamp: '2024-01-16 11:00',
      type: 'system'
    }
  ];

  const mockAttachments = [
    { 
      id: '1', 
      name: 'especificacoes_produto.pdf', 
      size: '2.1 MB', 
      type: 'application/pdf', 
      uploadedAt: '2024-01-15',
      uploadedBy: 'Ana Costa'
    },
    { 
      id: '2', 
      name: 'imagens_referencia.zip', 
      size: '5.8 MB', 
      type: 'application/zip', 
      uploadedAt: '2024-01-15',
      uploadedBy: 'Cliente'
    },
    { 
      id: '3', 
      name: 'cotacao_fornecedor_A.xlsx', 
      size: '1.2 MB', 
      type: 'application/excel', 
      uploadedAt: '2024-01-16',
      uploadedBy: 'Pedro Silva'
    },
    { 
      id: '4', 
      name: 'certificacoes_iso.pdf', 
      size: '3.5 MB', 
      type: 'application/pdf', 
      uploadedAt: '2024-01-16',
      uploadedBy: 'Fornecedor'
    }
  ];

  if (!isOpen || !request) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const updatedRequest = { 
        ...request, 
        ...formData,
        updatedAt: new Date().toISOString().split('T')[0]
      } as Request;
      
      onSave(updatedRequest);
      
      // Mostrar mensagem de sucesso
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successMessage.innerHTML = `
        <div class="flex items-center">
          <i class="ri-check-line mr-2"></i>
          <span>Solicitação "${request.title}" atualizada com sucesso!</span>
        </div>
      `;
      document.body.appendChild(successMessage);
      
      setTimeout(() => {
        if (document.body.contains(successMessage)) {
          document.body.removeChild(successMessage);
        }
      }, 3000);
      
      onClose();
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar alterações. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    
    const comment: Comment = {
      id: Date.now().toString(),
      user: 'Ana Costa', // Usuário atual
      avatar: 'AC',
      message: newComment,
      timestamp: new Date().toLocaleString('pt-BR'),
      type: 'comment'
    };
    
    mockComments.unshift(comment);
    setNewComment('');
    
    // Feedback visual
    const message = document.createElement('div');
    message.className = 'fixed top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    message.innerHTML = `
      <div class="flex items-center">
        <i class="ri-message-line mr-2"></i>
        <span>Comentário adicionado!</span>
      </div>
    `;
    document.body.appendChild(message);
    
    setTimeout(() => {
      if (document.body.contains(message)) {
        document.body.removeChild(message);
      }
    }, 2000);
  };

  const handleAddTeamMember = (member: TeamMember) => {
    const currentMembers = formData.teamMembers || request.teamMembers || [];
    if (!currentMembers.find(m => m.id === member.id)) {
      setFormData({
        ...formData,
        teamMembers: [...currentMembers, member]
      });
      
      // Adicionar comentário do sistema
      const systemComment: Comment = {
        id: Date.now().toString(),
        user: 'Sistema',
        avatar: 'SYS',
        message: `${member.name} foi adicionado à equipe`,
        timestamp: new Date().toLocaleString('pt-BR'),
        type: 'system'
      };
      mockComments.unshift(systemComment);
    }
    setShowTeamDropdown(false);
  };

  const handleRemoveTeamMember = (memberId: string) => {
    const currentMembers = formData.teamMembers || request.teamMembers || [];
    const member = currentMembers.find(m => m.id === memberId);
    
    setFormData({
      ...formData,
      teamMembers: currentMembers.filter(m => m.id !== memberId)
    });
    
    if (member) {
      const systemComment: Comment = {
        id: Date.now().toString(),
        user: 'Sistema',
        avatar: 'SYS',
        message: `${member.name} foi removido da equipe`,
        timestamp: new Date().toLocaleString('pt-BR'),
        type: 'system'
      };
      mockComments.unshift(systemComment);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'Urgente';
      case 'high': return 'Alta';
      case 'medium': return 'Média';
      case 'low': return 'Baixa';
      default: return 'Normal';
    }
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return 'ri-file-pdf-line text-red-500';
    if (type.includes('excel') || type.includes('spreadsheet')) return 'ri-file-excel-line text-green-500';
    if (type.includes('word')) return 'ri-file-word-line text-blue-500';
    if (type.includes('zip') || type.includes('rar')) return 'ri-file-zip-line text-purple-500';
    if (type.includes('image')) return 'ri-image-line text-pink-500';
    return 'ri-file-line text-gray-500';
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('pt-BR');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className={`w-3 h-3 rounded-full ${getPriorityColor(request.priority)}`}></div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{request.title}</h2>
              <p className="text-sm text-gray-600">Cliente: {formData.client || request.client}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex space-x-8 px-6">
            {[
              { key: 'details', label: 'Detalhes', icon: 'ri-information-line' },
              { key: 'team', label: 'Equipe', icon: 'ri-team-line' },
              { key: 'notes', label: 'Anotações', icon: 'ri-sticky-note-line' },
              { key: 'attachments', label: 'Anexos', icon: 'ri-attachment-line' },
              { key: 'comments', label: 'Comentários', icon: 'ri-chat-3-line', badge: mockComments.length }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center space-x-2 py-4 border-b-2 transition-colors relative ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <i className={tab.icon}></i>
                <span className="font-medium">{tab.label}</span>
                {tab.badge && (
                  <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {activeTab === 'details' && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Informações Básicas */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Informações Básicas</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Título da Solicitação
                    </label>
                    <input
                      type="text"
                      value={formData.title || request.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cliente
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowClientDropdown(!showClientDropdown)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-left flex items-center justify-between"
                    >
                      <span>{formData.client || request.client}</span>
                      <i className="ri-arrow-down-s-line"></i>
                    </button>
                    
                    {showClientDropdown && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
                        {availableClients.map((client) => (
                          <button
                            key={client}
                            type="button"
                            onClick={() => {
                              setFormData({ ...formData, client });
                              setShowClientDropdown(false);
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-gray-100 first:rounded-t-lg last:rounded-b-lg"
                          >
                            {client}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descrição
                    </label>
                    <textarea
                      rows={4}
                      value={formData.description || request.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Prioridade
                      </label>
                      <select
                        value={formData.priority || request.priority}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                        className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="low">Baixa</option>
                        <option value="medium">Média</option>
                        <option value="high">Alta</option>
                        <option value="urgent">Urgente</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Prazo
                      </label>
                      <input
                        type="date"
                        value={formData.dueDate || request.dueDate}
                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Custos e Métricas */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Custos e Progresso</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Custo Estimado (USD)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.estimatedCost || request.estimatedCost || ''}
                        onChange={(e) => setFormData({ ...formData, estimatedCost: parseFloat(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Custo Final (USD)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.finalCost || request.finalCost || ''}
                        onChange={(e) => setFormData({ ...formData, finalCost: parseFloat(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fornecedores Encontrados
                      </label>
                      <input
                        type="number"
                        value={formData.suppliersFound || request.suppliersFound}
                        onChange={(e) => setFormData({ ...formData, suppliersFound: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cotações Recebidas
                      </label>
                      <input
                        type="number"
                        value={formData.quotesReceived || request.quotesReceived}
                        onChange={(e) => setFormData({ ...formData, quotesReceived: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Status Indicators */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">Status da Pesquisa</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{request.suppliersFound}</div>
                        <div className="text-sm text-gray-600">Fornecedores</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{request.quotesReceived}</div>
                        <div className="text-sm text-gray-600">Cotações</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}

          {activeTab === 'team' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Equipe da Solicitação</h3>
                <div className="relative">
                  <button
                    onClick={() => setShowTeamDropdown(!showTeamDropdown)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    <i className="ri-user-add-line mr-2"></i>
                    Adicionar Membro
                  </button>
                  
                  {showTeamDropdown && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                      <div className="py-2">
                        {availableTeamMembers
                          .filter(member => !(formData.teamMembers || request.teamMembers || []).find(m => m.id === member.id))
                          .map((member) => (
                          <button
                            key={member.id}
                            onClick={() => handleAddTeamMember(member)}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-semibold mr-3">
                              {member.avatar}
                            </div>
                            <div className="text-left">
                              <div className="font-medium">{member.name}</div>
                              <div className="text-xs text-gray-500">{member.role}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(formData.teamMembers || request.teamMembers || []).map((member) => (
                  <div key={member.id} className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {member.avatar}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{member.name}</p>
                        <p className="text-sm text-gray-600">{member.role}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveTeamMember(member.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <i className="ri-close-line"></i>
                    </button>
                  </div>
                ))}
              </div>

              {(formData.teamMembers || request.teamMembers || []).length === 0 && (
                <div className="text-center py-8">
                  <i className="ri-team-line text-4xl text-gray-300 mb-4"></i>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum membro na equipe</h3>
                  <p className="text-gray-600">Adicione membros da equipe para colaborar nesta solicitação.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Anotações Internas</h3>
                <textarea
                  rows={6}
                  value={formData.internalNotes || request.internalNotes || ''}
                  onChange={(e) => setFormData({ ...formData, internalNotes: e.target.value })}
                  placeholder="Adicione anotações internas sobre a pesquisa, contatos, observações..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Feedback do Cliente</h3>
                <textarea
                  rows={4}
                  value={formData.clientFeedback || request.clientFeedback || ''}
                  onChange={(e) => setFormData({ ...formData, clientFeedback: e.target.value })}
                  placeholder="Feedback recebido do cliente sobre as cotações..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {activeTab === 'attachments' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Anexos ({mockAttachments.length})</h3>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  <i className="ri-upload-line mr-2"></i>
                  Adicionar Anexo
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  multiple
                />
              </div>

              <div className="grid grid-cols-1 gap-3">
                {mockAttachments.map((attachment) => (
                  <div key={attachment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <i className={`${getFileIcon(attachment.type)} text-2xl`}></i>
                      <div>
                        <p className="font-medium text-gray-900">{attachment.name}</p>
                        <p className="text-sm text-gray-600">
                          {attachment.size} • {attachment.uploadedAt} • por {attachment.uploadedBy}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <i className="ri-download-line"></i>
                      </button>
                      <button className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                        <i className="ri-eye-line"></i>
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Conversa da Equipe</h3>
              
              {/* Add Comment */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                    AC
                  </div>
                  <div className="flex-1">
                    <textarea
                      rows={3}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Adicione um comentário..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                    <div className="flex justify-between items-center mt-2">
                      <div className="text-xs text-gray-500">
                        Markdown suportado
                      </div>
                      <button
                        onClick={handleAddComment}
                        disabled={!newComment.trim()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                      >
                        <i className="ri-send-plane-line mr-2"></i>
                        Comentar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Comments List */}
              <div className="space-y-4 max-h-64 overflow-y-auto">
                {mockComments.map((comment) => (
                  <div key={comment.id} className="flex space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold ${
                      comment.type === 'system' 
                        ? 'bg-gray-500' 
                        : 'bg-gradient-to-r from-blue-500 to-purple-600'
                    }`}>
                      {comment.avatar === 'SYS' ? <i className="ri-settings-line"></i> : comment.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-gray-900 text-sm">{comment.user}</span>
                        <span className="text-xs text-gray-500">{formatTimestamp(comment.timestamp)}</span>
                        {comment.type === 'system' && (
                          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                            sistema
                          </span>
                        )}
                      </div>
                      <div className={`p-3 rounded-lg text-sm ${
                        comment.type === 'system'
                          ? 'bg-gray-100 text-gray-700 italic'
                          : 'bg-blue-50 text-blue-900'
                      }`}>
                        {comment.message}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>Analista: {request.analyst}</span>
            <span>•</span>
            <span>Prioridade: {getPriorityLabel(request.priority)}</span>
            <span>•</span>
            <span>Atualizado: {request.updatedAt}</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              {isSubmitting && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
              <span>Salvar Alterações</span>
            </button>
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <i className="ri-mail-send-line mr-2"></i>
              Enviar ao Cliente
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}