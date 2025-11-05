
'use client';

import { useState } from 'react';
import Link from 'next/link';
import Button from '../../components/ui/Button';
import { HistoricoItem } from './types';

interface HistoricoTableProps {
  items: HistoricoItem[];
  loading: boolean;
  selectedItems: string[];
  onSelectItem: (id: string, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
}

export default function HistoricoTable({
  items,
  loading,
  selectedItems,
  onSelectItem,
  onSelectAll
}: HistoricoTableProps) {
  const [shareModalOpen, setShareModalOpen] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    const colors = {
      'pendente': 'bg-yellow-100 text-yellow-800',
      'em-analise': 'bg-blue-100 text-blue-800',
      'aprovado': 'bg-green-100 text-green-800',
      'rejeitado': 'bg-red-100 text-red-800',
      'concluido': 'bg-purple-100 text-purple-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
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
      'baixa': 'text-green-600',
      'media': 'text-yellow-600',
      'alta': 'text-red-600'
    };
    return colors[priority as keyof typeof colors] || 'text-gray-600';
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

  // NOVA FUNÇÃO: Visualizar item
  const handleView = (item: HistoricoItem) => {
    window.location.href = getDetailUrl(item);
  };

  // NOVA FUNÇÃO: Editar item - AGORA PERMITE EDITAR QUALQUER INFORMAÇÃO
  const handleEdit = (item: HistoricoItem) => {
    setEditModalOpen(item.id);
  };

  // NOVA FUNÇÃO: Exportar item - DOWNLOAD FUNCIONAL
  const handleExport = async (item: HistoricoItem, format: 'pdf' | 'excel') => {
    try {
      // Simular processo de exportação
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Criar dados para download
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
        // Simular download PDF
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
        // Simular download Excel (CSV)
        const csvHeaders = Object.keys(exportData).join(',');
        const csvData = Object.values(exportData).map(v => `"${v}"`).join(',');
        const csvContent = `${csvHeaders}\n${csvData}`;
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${item.id}_dados.csv`;
        link.click();
      }

      // Mostrar mensagem de sucesso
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

  // NOVA FUNÇÃO: Compartilhar item - COM LINK INCORPORADO
  const handleShare = (item: HistoricoItem) => {
    setShareModalOpen(item.id);
  };

  // NOVA FUNÇÃO: Efetuar compartilhamento COM LINK DO PEDIDO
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

  // NOVA FUNÇÃO: Salvar edição COMPLETA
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

    // Simular salvamento
    console.log('Dados atualizados:', updatedData);
    
    alert(`✅ Item ${item.id} atualizado com sucesso!\n\nAlterações salvas:\n• Título: ${updatedData.title}\n• Descrição: ${updatedData.description}\n• Empresa: ${updatedData.company}\n• Valor: R$ ${updatedData.estimatedValue.toLocaleString()}\n• NCM: ${updatedData.ncm}\n• Categoria: ${updatedData.category}\n• Prioridade: ${updatedData.priority}`);
    
    setEditModalOpen(null);
    
    // Simular atualização na interface (em produção seria um refetch)
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="border-b border-gray-200 py-4">
                <div className="flex items-center space-x-4">
                  <div className="w-4 h-4 bg-gray-200 rounded"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-20"></div>
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <i className="ri-file-list-line text-6xl text-gray-300 mb-4"></i>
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
        {/* Header da Tabela */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={selectedItems.length === items.length}
                onChange={(e) => onSelectAll(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">
                {items.length} item(s)
                {selectedItems.length > 0 && (
                  <span className="ml-2 text-blue-600">
                    ({selectedItems.length} selecionado{selectedItems.length > 1 ? 's' : ''})
                  </span>
                )}
              </span>
            </div>
            
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <span>Ordenado por: Data de atualização</span>
            </div>
          </div>
        </div>

        {/* Tabela */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Consultor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={(e) => onSelectItem(item.id, e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mr-4"
                      />
                      
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <i className={`${getTypeIcon(item.type)} text-blue-600`}></i>
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {item.title}
                            </p>
                            <i className={`${getPriorityIcon(item.priority)} ${getPriorityColor(item.priority)} text-sm`}></i>
                          </div>
                          
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                              {item.id}
                            </span>
                            <span className="text-xs text-gray-500">
                              {getTypeLabel(item.type)}
                            </span>
                            <span className="text-xs text-gray-500">•</span>
                            <span className="text-xs text-gray-500">
                              {item.company}
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-600 truncate mt-1">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{item.consultant}</div>
                    <div className="text-sm text-gray-500">{item.city}</div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {new Intl.NumberFormat('pt-BR', {
                        style: 'currency',
                        currency: 'BRL'
                      }).format(item.estimatedValue)}
                    </div>
                    <div className="text-sm text-gray-500">
                      NCM: {item.ncm}
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(item.updatedAt).toLocaleDateString('pt-BR')}
                    </div>
                    <div className="text-sm text-gray-500">
                      Criado: {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      {/* BOTÃO VISUALIZAR - FUNCIONAL */}
                      <button
                        onClick={() => handleView(item)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                        title="Visualizar"
                      >
                        <i className="ri-eye-line"></i>
                      </button>

                      {/* BOTÃO EDITAR - AGORA PERMITE EDITAR TODAS AS INFORMAÇÕES */}
                      <button
                        onClick={() => handleEdit(item)}
                        className="text-gray-600 hover:text-gray-900 p-1 rounded hover:bg-gray-50"
                        title="Editar"
                      >
                        <i className="ri-edit-line"></i>
                      </button>

                      {/* BOTÃO EXPORTAR - DOWNLOAD FUNCIONAL */}
                      <div className="relative group">
                        <button className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50" title="Baixar">
                          <i className="ri-download-line"></i>
                        </button>
                        <div className="absolute right-0 mt-1 w-32 bg-white rounded-md shadow-lg border border-gray-200 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                          <div className="py-1">
                            <button
                              onClick={() => handleExport(item, 'pdf')}
                              className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              <i className="ri-file-pdf-line mr-2 text-red-500"></i>
                              Relatório TXT
                            </button>
                            <button
                              onClick={() => handleExport(item, 'excel')}
                              className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              <i className="ri-file-excel-line mr-2 text-green-500"></i>
                              Dados CSV
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* BOTÃO COMPARTILHAR - COM LINK INCORPORADO */}
                      <button
                        onClick={() => handleShare(item)}
                        className="text-purple-600 hover:text-purple-900 p-1 rounded hover:bg-purple-50"
                        title="Compartilhar"
                      >
                        <i className="ri-share-line"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DE COMPARTILHAMENTO COM LINK INCORPORADO */}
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

      {/* MODAL DE EDIÇÃO COMPLETA */}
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
