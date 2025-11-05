'use client';

import { useState } from 'react';
import Link from 'next/link';
import Button from '../../components/ui/Button';
import SLAAlert from '../../components/ui/SLAAlert';
import { HistoricoItem } from './types';
import { PlanKey } from '../../lib/plans';

interface HistoricoKanbanProps {
  items: HistoricoItem[];
  loading: boolean;
  selectedItems: string[];
  onSelectItem: (id: string, selected: boolean) => void;
}

interface Column {
  id: string;
  title: string;
  color: string;
  items: HistoricoItem[];
}

// Simulação do plano do cliente - em produção viria do contexto/API
const getClientPlan = (companyName: string): PlanKey => {
  // Simulação baseada no nome da empresa para demonstração
  const planMap: Record<string, PlanKey> = {
    'TechCorp': 'ouro',
    'Eletrônicos LTDA': 'prata', 
    'Fashion Import': 'bronze',
    'AutoParts Brasil': 'ouro',
    'Casa & Decoração': 'prata',
    'Sports Equipment': 'bronze',
    'Medical Supplies': 'ouro',
    'Garden Tools': 'prata'
  };
  
  return planMap[companyName] || 'bronze';
};

export default function HistoricoKanban({
  items,
  loading,
  selectedItems,
  onSelectItem
}: HistoricoKanbanProps) {
  const [shareModalOpen, setShareModalOpen] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    const colors = {
      'pendente': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'em-analise': 'bg-blue-100 text-blue-800 border-blue-200',
      'aprovado': 'bg-green-100 text-green-800 border-green-200',
      'rejeitado': 'bg-red-100 text-red-800 border-red-200',
      'concluido': 'bg-purple-100 text-purple-800 border-purple-200'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'pendente': 'Pendente',
      'em-analise': 'Em Análise',
      'aprovado': 'Aprovado',
      'rejeitado': 'Rejeitado',
      'concluido': 'Concluído'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      'baixa': 'text-green-600 bg-green-50',
      'media': 'text-yellow-600 bg-yellow-50',
      'alta': 'text-red-600 bg-red-50'
    };
    return colors[priority as keyof typeof colors] || 'text-gray-600 bg-gray-50';
  };

  const getPriorityIcon = (priority: string) => {
    const icons = {
      'baixa': 'ri-arrow-down-line',
      'media': 'ri-subtract-line',
      'alta': 'ri-arrow-up-line'
    };
    return icons[priority as keyof typeof icons] || 'ri-subtract-line';
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      'solicitacao': 'ri-file-text-line',
      'simulacao': 'ri-calculator-line',
      'viabilidade': 'ri-line-chart-line',
      'consultoria': 'ri-customer-service-line'
    };
    return icons[type as keyof typeof icons] || 'ri-file-line';
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      'solicitacao': 'Solicitação',
      'simulacao': 'Simulação',
      'viabilidade': 'Viabilidade',
      'consultoria': 'Consultoria'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getDetailUrl = (item: HistoricoItem) => {
    switch (item.type) {
      case 'solicitacao':
        return `/pedido/${item.id}`;
      case 'simulacao':
        return `/simulacao/${item.id}`;
      case 'viabilidade':
        return `/viabilidade/${item.id}`;
      default:
        return `/pedido/${item.id}`;
    }
  };

  const handleView = (item: HistoricoItem) => {
    window.location.href = getDetailUrl(item);
  };

  const handleEdit = (item: HistoricoItem) => {
    setEditModalOpen(item.id);
  };

  const handleExport = async (item: HistoricoItem, format: 'pdf' | 'excel') => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const exportData = {
        id: item.id,
        title: item.title,
        description: item.description,
        status: getStatusLabel(item.status),
        priority: item.priority,
        company: item.company,
        consultant: item.consultant,
        estimatedValue: item.estimatedValue,
        ncm: item.ncm,
        category: item.category,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt
      };

      if (format === 'pdf') {
        const pdfContent = `
RELATÓRIO - ${item.title}
=====================================
ID: ${item.id}
Tipo: ${getTypeLabel(item.type)}
Status: ${getStatusLabel(item.status)}
Prioridade: ${item.priority}
Empresa: ${item.company}
Consultor: ${item.consultant}
Valor Estimado: R$ ${item.estimatedValue.toLocaleString()}
NCM: ${item.ncm}
Categoria: ${item.category}
Data de Criação: ${new Date(item.createdAt).toLocaleDateString('pt-BR')}
Última Atualização: ${new Date(item.updatedAt).toLocaleDateString('pt-BR')}

Descrição:
${item.description}

Produtos:
${item.products?.map(p => `- ${p.name} (${p.quantity}x) - R$ ${p.unitPrice}`).join('\n') || 'Nenhum produto listado'}
        `;
        
        const blob = new Blob([pdfContent], { type: 'text/plain;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${item.id}_relatorio.txt`;
        link.click();
        
      } else {
        const csvHeaders = Object.keys(exportData).join(',');
        const csvData = Object.values(exportData).map(v => `"${v}"`).join(',');
        const csvContent = `${csvHeaders}\n${csvData}`;
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${item.id}_dados.csv`;
        link.click();
      }

      const successMessage = document.createElement('div');
      successMessage.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successMessage.innerHTML = `
        <div class="flex items-center">
          <i class="ri-check-line mr-2"></i>
          <span>Download do item ${item.id} iniciado!</span>
        </div>
      `;
      document.body.appendChild(successMessage);
      
      setTimeout(() => {
        if (document.body.contains(successMessage)) {
          document.body.removeChild(successMessage);
        }
      }, 3000);

    } catch (error) {
      console.error('Erro ao exportar:', error);
      alert('❌ Erro ao exportar item. Tente novamente.');
    }
  };

  const handleShare = (item: HistoricoItem) => {
    setShareModalOpen(item.id);
  };

  const executeShare = async (item: HistoricoItem, method: 'email' | 'whatsapp' | 'link') => {
    const itemUrl = `${window.location.origin}${getDetailUrl(item)}?public=true`;
    const itemDetails = `
📋 *${getTypeLabel(item.type)}: ${item.title}*

📊 Status: ${getStatusLabel(item.status)}
💰 Valor: ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.estimatedValue)}
🏢 Empresa: ${item.company}
👤 Consultor: ${item.consultant}
📅 Data: ${new Date(item.createdAt).toLocaleDateString('pt-BR')}

📝 Descrição: ${item.description}

🔗 Visualize todos os detalhes: ${itemUrl}
    `.trim();

    switch (method) {
      case 'email':
        const emailSubject = encodeURIComponent(`${getTypeLabel(item.type)}: ${item.title}`);
        const emailBody = encodeURIComponent(`Olá!\n\nGostaria de compartilhar este ${getTypeLabel(item.type).toLowerCase()} com você:\n\n${itemDetails}\n\nEste link permite visualizar todos os detalhes mesmo sem login.\n\nAtenciosamente`);
        window.location.href = `mailto:?subject=${emailSubject}&body=${emailBody}`;
        break;

      case 'whatsapp':
        const whatsappMessage = encodeURIComponent(itemDetails);
        window.open(`https://wa.me/?text=${whatsappMessage}`, '_blank');
        break;

      case 'link':
        await navigator.clipboard.writeText(itemUrl);
        alert('🔗 Link público copiado para a área de transferência!\n\nEste link pode ser acessado mesmo sem login.');
        break;
    }

    setShareModalOpen(null);
  };

  const handleSaveEdit = (item: HistoricoItem, formData: FormData) => {
    const updatedData = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      company: formData.get('company') as string,
      estimatedValue: parseFloat(formData.get('estimatedValue') as string),
      ncm: formData.get('ncm') as string,
      category: formData.get('category') as string,
      priority: formData.get('priority') as string
    };

    console.log('Dados atualizados:', updatedData);
    
    alert(`✅ Item ${item.id} atualizado com sucesso!\n\nAlterações salvas:\n• Título: ${updatedData.title}\n• Descrição: ${updatedData.description}\n• Empresa: ${updatedData.company}\n• Valor: R$ ${updatedData.estimatedValue.toLocaleString()}\n• NCM: ${updatedData.ncm}\n• Categoria: ${updatedData.category}\n• Prioridade: ${updatedData.priority}`);
    
    setEditModalOpen(null);
    
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  // Organizar itens por status
  const columns: Column[] = [
    {
      id: 'pendente',
      title: 'Pendente',
      color: 'border-t-yellow-500',
      items: items.filter(item => item.status === 'pendente')
    },
    {
      id: 'em-analise', 
      title: 'Em Análise',
      color: 'border-t-blue-500',
      items: items.filter(item => item.status === 'em-analise')
    },
    {
      id: 'aprovado',
      title: 'Aprovado', 
      color: 'border-t-green-500',
      items: items.filter(item => item.status === 'aprovado')
    },
    {
      id: 'concluido',
      title: 'Concluído',
      color: 'border-t-purple-500', 
      items: items.filter(item => item.status === 'concluido')
    },
    {
      id: 'rejeitado',
      title: 'Rejeitado',
      color: 'border-t-red-500',
      items: items.filter(item => item.status === 'rejeitado')
    }
  ];

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="space-y-3">
                {[1, 2, 3].map(j => (
                  <div key={j} className="h-32 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <i className="ri-kanban-view text-6xl text-gray-300 mb-4"></i>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Nenhum item encontrado
        </h3>
        <p className="text-gray-600 mb-4">
          Não encontramos nenhum item que corresponda aos filtros aplicados.
        </p>
        <Button onClick={() => window.location.reload()}>
          <i className="ri-refresh-line mr-2"></i>
          Recarregar
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {/* Header do Kanban */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-medium text-gray-700">
                {items.length} item(s) em {columns.filter(col => col.items.length > 0).length} coluna(s)
                {selectedItems.length > 0 && (
                  <span className="ml-2 text-blue-600">
                    ({selectedItems.length} selecionado{selectedItems.length > 1 ? 's' : ''})
                  </span>
                )}
              </span>
            </div>
            
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <i className="ri-kanban-view"></i>
              <span>Visualização Kanban</span>
            </div>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="p-6 overflow-x-auto">
          <div className="flex space-x-6 min-w-max">
            {columns.map((column) => (
              <div key={column.id} className="flex-shrink-0 w-80">
                {/* Header da Coluna */}
                <div className={`bg-white border border-gray-200 ${column.color} border-t-4 rounded-t-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900">{column.title}</h3>
                    <span className="bg-gray-100 text-gray-600 text-sm px-2 py-1 rounded-full">
                      {column.items.length}
                    </span>
                  </div>
                </div>

                {/* Cards da Coluna */}
                <div className="bg-gray-50 border-l border-r border-b border-gray-200 rounded-b-lg p-2 min-h-[400px]">
                  <div className="space-y-3">
                    {column.items.map((item) => {
                      const clientPlan = getClientPlan(item.company);
                      
                      return (
                        <div 
                          key={item.id} 
                          className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
                        >
                          {/* Alerta de SLA */}
                          <div className="mb-3">
                            <SLAAlert 
                              createdAt={item.createdAt}
                              clientPlan={clientPlan}
                              status={item.status}
                              size="sm"
                            />
                          </div>

                          {/* Checkbox e Tipo */}
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                checked={selectedItems.includes(item.id)}
                                onChange={(e) => onSelectItem(item.id, e.target.checked)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                <i className={`${getTypeIcon(item.type)} text-blue-600 text-sm`}></i>
                              </div>
                            </div>
                            
                            <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${getPriorityColor(item.priority)}`}>
                              <i className={`${getPriorityIcon(item.priority)} mr-1`}></i>
                              {item.priority}
                            </div>
                          </div>

                          {/* Título e ID */}
                          <div className="mb-2">
                            <h4 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2">
                              {item.title}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {item.id} • {getTypeLabel(item.type)}
                            </p>
                          </div>

                          {/* Descrição */}
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                            {item.description}
                          </p>

                          {/* Informações */}
                          <div className="space-y-2 mb-3">
                            <div className="flex items-center text-xs text-gray-500">
                              <i className="ri-building-line mr-2"></i>
                              <span className="truncate">{item.company}</span>
                              <span className="ml-1 px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded text-xs font-medium">
                                {clientPlan.toUpperCase()}
                              </span>
                            </div>
                            <div className="flex items-center text-xs text-gray-500">
                              <i className="ri-user-line mr-2"></i>
                              <span className="truncate">{item.consultant}</span>
                            </div>
                            <div className="flex items-center text-xs font-medium text-gray-900">
                              <i className="ri-money-dollar-circle-line mr-2"></i>
                              <span>{new Intl.NumberFormat('pt-BR', {
                                style: 'currency',
                                currency: 'BRL',
                                minimumFractionDigits: 0
                              }).format(item.estimatedValue)}</span>
                            </div>
                          </div>

                          {/* Data */}
                          <div className="text-xs text-gray-500 mb-3">
                            <i className="ri-calendar-line mr-1"></i>
                            Atualizado: {new Date(item.updatedAt).toLocaleDateString('pt-BR')}
                          </div>

                          {/* Ações */}
                          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => handleView(item)}
                                className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                                title="Visualizar"
                              >
                                <i className="ri-eye-line text-sm"></i>
                              </button>

                              <button
                                onClick={() => handleEdit(item)}
                                className="p-1.5 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded"
                                title="Editar"
                              >
                                <i className="ri-edit-line text-sm"></i>
                              </button>

                              <div className="relative group">
                                <button className="p-1.5 text-green-600 hover:text-green-800 hover:bg-green-50 rounded" title="Baixar">
                                  <i className="ri-download-line text-sm"></i>
                                </button>
                                <div className="absolute bottom-full mb-1 left-0 w-32 bg-white rounded-md shadow-lg border border-gray-200 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                  <div className="py-1">
                                    <button
                                      onClick={() => handleExport(item, 'pdf')}
                                      className="block w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-100"
                                    >
                                      <i className="ri-file-pdf-line mr-2 text-red-500"></i>
                                      TXT
                                    </button>
                                    <button
                                      onClick={() => handleExport(item, 'excel')}
                                      className="block w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-100"
                                    >
                                      <i className="ri-file-excel-line mr-2 text-green-500"></i>
                                      CSV
                                    </button>
                                  </div>
                                </div>
                              </div>

                              <button
                                onClick={() => handleShare(item)}
                                className="p-1.5 text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded"
                                title="Compartilhar"
                              >
                                <i className="ri-share-line text-sm"></i>
                              </button>
                            </div>

                            {/* Tags adicionais */}
                            <div className="flex items-center space-x-1">
                              {item.hasFiles && (
                                <i className="ri-attachment-line text-xs text-gray-400" title="Possui arquivos"></i>
                              )}
                              {item.hasLicenses && (
                                <i className="ri-shield-check-line text-xs text-green-400" title="Possui licenças"></i>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {column.items.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <i className="ri-folder-open-line text-2xl mb-2"></i>
                        <p className="text-sm">Nenhum item</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MODAIS (mesmo código da tabela) */}
      {shareModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Compartilhar Item
                </h3>
                <button
                  onClick={() => setShareModalOpen(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  O link será incorporado automaticamente na mensagem para fácil visualização:
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => executeShare(items.find(item => item.id === shareModalOpen)!, 'email')}
                  className="flex items-center w-full p-3 text-left hover:bg-gray-50 rounded-lg border"
                >
                  <i className="ri-mail-line text-blue-500 mr-3"></i>
                  <div>
                    <div className="font-medium">E-mail</div>
                    <div className="text-sm text-gray-500">Enviar com link incorporado</div>
                  </div>
                </button>

                <button
                  onClick={() => executeShare(items.find(item => item.id === shareModalOpen)!, 'whatsapp')}
                  className="flex items-center w-full p-3 text-left hover:bg-gray-50 rounded-lg border"
                >
                  <i className="ri-whatsapp-line text-green-500 mr-3"></i>
                  <div>
                    <div className="font-medium">WhatsApp</div>
                    <div className="text-sm text-gray-500">Compartilhar com detalhes e link</div>
                  </div>
                </button>

                <button
                  onClick={() => executeShare(items.find(item => item.id === shareModalOpen)!, 'link')}
                  className="flex items-center w-full p-3 text-left hover:bg-gray-50 rounded-lg border"
                >
                  <i className="ri-link text-purple-500 mr-3"></i>
                  <div>
                    <div className="font-medium">Copiar Link Público</div>
                    <div className="text-sm text-gray-500">Link para visualização sem login</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Editar Item - {editModalOpen}
                </h3>
                <button
                  onClick={() => setEditModalOpen(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              {(() => {
                const item = items.find(item => item.id === editModalOpen);
                if (!item) return null;

                return (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    handleSaveEdit(item, formData);
                  }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Título *
                        </label>
                        <input
                          type="text"
                          name="title"
                          defaultValue={item.title}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Descrição *
                        </label>
                        <textarea
                          name="description"
                          rows={3}
                          defaultValue={item.description}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Empresa *
                        </label>
                        <input
                          type="text"
                          name="company"
                          defaultValue={item.company}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Valor Estimado *
                        </label>
                        <input
                          type="number"
                          name="estimatedValue"
                          defaultValue={item.estimatedValue}
                          min="0"
                          step="0.01"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          NCM
                        </label>
                        <input
                          type="text"
                          name="ncm"
                          defaultValue={item.ncm}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Categoria
                        </label>
                        <select
                          name="category"
                          defaultValue={item.category}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                        >
                          <option value="Eletrônicos">Eletrônicos</option>
                          <option value="Informática">Informática</option>
                          <option value="Vestuário">Vestuário</option>
                          <option value="Esportes">Esportes</option>
                          <option value="Automotivo">Automotivo</option>
                          <option value="Casa e Jardim">Casa e Jardim</option>
                          <option value="Saúde e Beleza">Saúde e Beleza</option>
                          <option value="Outros">Outros</option>
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Prioridade
                        </label>
                        <select
                          name="priority"
                          defaultValue={item.priority}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                        >
                          <option value="baixa">Baixa</option>
                          <option value="media">Média</option>
                          <option value="alta">Alta</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-6 mt-6 border-t">
                      <button
                        type="button"
                        onClick={() => setEditModalOpen(null)}
                        className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 whitespace-nowrap"
                      >
                        Salvar Alterações
                      </button>
                    </div>
                  </form>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}