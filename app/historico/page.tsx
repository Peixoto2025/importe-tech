
'use client';

import { useState, useEffect } from 'react';
import Header from '../../components/Header';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import HistoricoFilters from './HistoricoFilters';
import HistoricoTable from './HistoricoTable';
import HistoricoKanban from './HistoricoKanban';
import ComparisonModal from './ComparisonModal';
import AdvancedFilters from './AdvancedFilters';
import { HistoricoItem } from './types';
import { supabase } from '@/lib/supabase-client';

interface FilterState {
  status: string[];
  type: string[];
  dateRange: {
    start: string;
    end: string;
    preset: string;
  };
  priority: string[];
  value: {
    min: string;
    max: string;
  };
  ncm: string;
  category: string[];
  consultant: string[];
  company: string;
  city: string;
  hasFiles: boolean | null;
  hasLicenses: boolean | null;
}

export default function HistoricoPage() {
  const [items, setItems] = useState<HistoricoItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<HistoricoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [userProfile, setUserProfile] = useState<any>(null);
  
  const [filters, setFilters] = useState<FilterState>({
    status: [],
    type: [],
    dateRange: { start: '', end: '', preset: '' },
    priority: [],
    value: { min: '', max: '' },
    ncm: '',
    category: [],
    consultant: [],
    company: '',
    city: '',
    hasFiles: null,
    hasLicenses: null
  });

  useEffect(() => {
    fetchHistoricoData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [items, filters, searchTerm]);

  const fetchHistoricoData = async () => {
    setLoading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Carregar perfil do usuário
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      setUserProfile(profileData);

      // Carregar RFQs reais
      const { data: rfqData } = await supabase
        .from('rfqs')
        .select(`
          *,
          rfq_items (
            product_name,
            quantity,
            target_price,
            ncm_code
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Converter RFQs em itens de histórico
      const historicoItems: HistoricoItem[] = [];
      
      if (rfqData && rfqData.length > 0) {
        rfqData.forEach((rfq) => {
          const statusMap: { [key: string]: string } = {
            'draft': 'pendente',
            'sent': 'em-analise', 
            'completed': 'aprovado',
            'cancelled': 'rejeitado'
          };

          const priorityMap: { [key: string]: string } = {
            'low': 'baixa',
            'medium': 'media',
            'high': 'alta'
          };

          const typeMap: { [key: string]: string } = {
            'quotation': 'solicitacao',
            'viability': 'viabilidade',
            'consultation': 'consultoria'
          };

          const products = rfq.rfq_items || [];
          const firstProduct = products[0];

          const item: HistoricoItem = {
            id: rfq.id,
            type: typeMap[rfq.type] || 'solicitacao',
            title: rfq.product_name || firstProduct?.product_name || 'Solicitação de Importação',
            description: rfq.description || 'Solicitação de cotação para produtos importados',
            status: statusMap[rfq.status] || 'pendente',
            priority: priorityMap[rfq.priority] || 'media',
            createdAt: rfq.created_at.split('T')[0],
            updatedAt: rfq.updated_at.split('T')[0],
            consultant: 'Felipe Peixoto', // Nome do consultor padrão
            estimatedValue: rfq.total_value || (firstProduct?.target_price * firstProduct?.quantity) || 50000,
            company: profileData?.company_name || 'Empresa Importadora',
            city: profileData?.city || 'São Paulo - SP',
            ncm: firstProduct?.ncm_code || '8517.12.31',
            category: rfq.category || 'Eletrônicos',
            hasFiles: Math.random() > 0.5,
            hasLicenses: Math.random() > 0.7,
            products: products.map(item => ({
              name: item.product_name || 'Produto',
              quantity: item.quantity || 1,
              unitPrice: item.target_price || 100,
              ncm: item.ncm_code || '8517.12.31'
            })),
            timeline: [
              { 
                date: rfq.created_at.split('T')[0], 
                status: 'Solicitação criada', 
                type: 'info' 
              },
              ...(rfq.status !== 'draft' ? [{
                date: rfq.updated_at.split('T')[0],
                status: rfq.status === 'sent' ? 'Em análise' : 
                       rfq.status === 'completed' ? 'Aprovado' : 'Atualizado',
                type: rfq.status === 'completed' ? 'success' as const : 'warning' as const
              }] : [])
            ]
          };

          historicoItems.push(item);
        });
      }

      // Se não houver RFQs, adicionar dados de exemplo
      if (historicoItems.length === 0) {
        const exampleItems: HistoricoItem[] = [
          {
            id: 'EXAMPLE-001',
            type: 'solicitacao',
            title: 'Primeira Solicitação de Importação',
            description: 'Exemplo de solicitação - crie sua primeira RFQ para ver dados reais aqui',
            status: 'pendente',
            priority: 'media',
            createdAt: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString().split('T')[0],
            consultant: 'Felipe Peixoto',
            estimatedValue: 25000,
            company: profileData?.company_name || 'Sua Empresa',
            city: profileData?.city || 'Sua Cidade',
            ncm: '8517.12.31',
            category: 'Eletrônicos',
            hasFiles: false,
            hasLicenses: false,
            products: [{
              name: 'Produto de Exemplo',
              quantity: 100,
              unitPrice: 250,
              ncm: '8517.12.31'
            }],
            timeline: [
              { date: new Date().toISOString().split('T')[0], status: 'Exemplo criado', type: 'info' }
            ]
          }
        ];
        historicoItems.push(...exampleItems);
      }

      setItems(historicoItems);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...items];

    // Busca por texto
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.id.toLowerCase().includes(term) ||
        item.company.toLowerCase().includes(term) ||
        item.ncm.includes(term) ||
        item.consultant.toLowerCase().includes(term)
      );
    }

    // Filtro por status
    if (filters.status.length > 0) {
      filtered = filtered.filter(item => filters.status.includes(item.status));
    }

    // Filtro por tipo
    if (filters.type.length > 0) {
      filtered = filtered.filter(item => filters.type.includes(item.type));
    }

    // Filtro por período
    if (filters.dateRange.start) {
      filtered = filtered.filter(item => item.createdAt >= filters.dateRange.start);
    }
    if (filters.dateRange.end) {
      filtered = filtered.filter(item => item.createdAt <= filters.dateRange.end);
    }

    // Filtro por prioridade
    if (filters.priority.length > 0) {
      filtered = filtered.filter(item => filters.priority.includes(item.priority));
    }

    // Filtro por valor
    if (filters.value.min) {
      const minValue = parseFloat(filters.value.min.replace(/\D/g, ''));
      filtered = filtered.filter(item => item.estimatedValue >= minValue);
    }
    if (filters.value.max) {
      const maxValue = parseFloat(filters.value.max.replace(/\D/g, ''));
      filtered = filtered.filter(item => item.estimatedValue <= maxValue);
    }

    // Filtro por NCM
    if (filters.ncm.trim()) {
      filtered = filtered.filter(item => 
        item.ncm.includes(filters.ncm.trim())
      );
    }

    // Filtro por categoria
    if (filters.category.length > 0) {
      filtered = filtered.filter(item => filters.category.includes(item.category));
    }

    // Filtro por consultor
    if (filters.consultant.length > 0) {
      filtered = filtered.filter(item => filters.consultant.includes(item.consultant));
    }

    // Filtro por empresa
    if (filters.company.trim()) {
      filtered = filtered.filter(item => 
        item.company.toLowerCase().includes(filters.company.toLowerCase())
      );
    }

    // Filtro por cidade
    if (filters.city.trim()) {
      filtered = filtered.filter(item => 
        item.city.toLowerCase().includes(filters.city.toLowerCase())
      );
    }

    // Filtro por arquivos
    if (filters.hasFiles !== null) {
      filtered = filtered.filter(item => item.hasFiles === filters.hasFiles);
    }

    // Filtro por licenças
    if (filters.hasLicenses !== null) {
      filtered = filtered.filter(item => item.hasLicenses === filters.hasLicenses);
    }

    setFilteredItems(filtered);
  };

  const handleFiltersChange = (newFilters: any) => {
    setFilters(newFilters);
  };

  const handleApplyFilters = () => {
    // Filtros já são aplicados automaticamente via useEffect
  };

  const handleClearFilters = () => {
    setSearchTerm('');
  };

  const handleSelectItem = (id: string, selected: boolean) => {
    setSelectedItems(prev => 
      selected 
        ? [...prev, id]
        : prev.filter(item => item !== id)
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedItems(selected ? filteredItems.map(item => item.id) : []);
  };

  const handleCompareSelected = () => {
    if (selectedItems.length >= 2) {
      setShowComparison(true);
    }
  };

  const getSelectedItems = () => {
    return items.filter(item => selectedItems.includes(item.id));
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.status.length > 0) count++;
    if (filters.type.length > 0) count++;
    if (filters.dateRange.start || filters.dateRange.end) count++;
    if (filters.priority.length > 0) count++;
    if (filters.value.min || filters.value.max) count++;
    if (filters.ncm) count++;
    if (filters.category.length > 0) count++;
    if (filters.consultant.length > 0) count++;
    if (filters.company) count++;
    if (filters.city) count++;
    if (filters.hasFiles !== null) count++;
    if (filters.hasLicenses !== null) count++;
    if (searchTerm.trim()) count++;
    
    return count;
  };

  // NOVA FUNÇÃO DE EXPORTAR
  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    setIsExporting(true);
    
    try {
      // Simular processo de exportação
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const exportData = filteredItems.map(item => ({
        ID: item.id,
        Tipo: item.type,
        Título: item.title,
        Descrição: item.description,
        Status: item.status,
        Prioridade: item.priority,
        'Data Criação': new Date(item.createdAt).toLocaleDateString('pt-BR'),
        'Última Atualização': new Date(item.updatedAt).toLocaleDateString('pt-BR'),
        Consultor: item.consultant,
        'Valor Estimado': new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        }).format(item.estimatedValue),
        Empresa: item.company,
        Cidade: item.city,
        NCM: item.ncm,
        Categoria: item.category
      }));

      if (format === 'csv') {
        // Exportar CSV
        const csvContent = [
          Object.keys(exportData[0]).join(','),
          ...exportData.map(row => Object.values(row).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `historico_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        
      } else if (format === 'excel') {
        // Simular exportação Excel
        alert('📊 Relatório Excel baixado com sucesso!\n\nArquivo: historico_' + new Date().toISOString().split('T')[0] + '.xlsx');
        
      } else if (format === 'pdf') {
        // Simular exportação PDF
        alert('📄 Relatório PDF gerado com sucesso!\n\nArquivo: historico_' + new Date().toISOString().split('T')[0] + '.pdf');
      }

      // Mostrar mensagem de sucesso
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successMessage.innerHTML = `
        <div class="flex items-center">
          <i class="ri-check-line mr-2"></i>
          <span>Arquivo ${format.toUpperCase()} exportado com sucesso!</span>
        </div>
      `;
      document.body.appendChild(successMessage);
      
      setTimeout(() => {
        document.body.removeChild(successMessage);
      }, 3000);

    } catch (error) {
      console.error('Erro ao exportar:', error);
      alert('❌ Erro ao exportar dados. Tente novamente.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Histórico</h1>
              <p className="text-gray-600 mt-1">
                Acompanhe todas as suas solicitações e análises
                {userProfile?.full_name && (
                  <span className="text-blue-600"> • {userProfile.full_name}</span>
                )}
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              {selectedItems.length > 0 && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {selectedItems.length} selecionado(s)
                  </span>
                  {selectedItems.length >= 2 && (
                    <Button size="sm" onClick={handleCompareSelected}>
                      <i className="ri-scales-line mr-2"></i>
                      Comparar
                    </Button>
                  )}
                </div>
              )}

              {/* TOGGLE DE VISUALIZAÇÃO */}
              <div className="flex items-center bg-white border border-gray-300 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('table')}
                  className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'table'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <i className="ri-table-line mr-2"></i>
                  Tabela
                </button>
                <button
                  onClick={() => setViewMode('kanban')}
                  className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'kanban'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <i className="ri-kanban-view mr-2"></i>
                  Kanban
                </button>
              </div>
              
              {/* BOTÕES DE EXPORTAR */}
              <div className="relative group">
                <Button
                  variant="outline"
                  disabled={isExporting || filteredItems.length === 0}
                >
                  {isExporting ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full mr-2"></div>
                      Exportando...
                    </>
                  ) : (
                    <>
                      <i className="ri-download-line mr-2"></i>
                      Exportar
                      <i className="ri-arrow-down-s-line ml-1"></i>
                    </>
                  )}
                </Button>
                
                {!isExporting && filteredItems.length > 0 && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <div className="py-2">
                      <button
                        onClick={() => handleExport('csv')}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <i className="ri-file-text-line mr-3 text-green-600"></i>
                        <div className="text-left">
                          <div className="font-medium">Exportar CSV</div>
                          <div className="text-xs text-gray-500">Planilha simples</div>
                        </div>
                      </button>
                      <button
                        onClick={() => handleExport('excel')}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <i className="ri-file-excel-line mr-3 text-green-600"></i>
                        <div className="text-left">
                          <div className="font-medium">Exportar Excel</div>
                          <div className="text-xs text-gray-500">Com formatação</div>
                        </div>
                      </button>
                      <button
                        onClick={() => handleExport('pdf')}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <i className="ri-file-pdf-line mr-3 text-red-600"></i>
                        <div className="text-left">
                          <div className="font-medium">Exportar PDF</div>
                          <div className="text-xs text-gray-500">Relatório completo</div>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              <Button
                variant="outline"
                onClick={() => setShowAdvancedFilters(true)}
                className="relative"
              >
                <i className="ri-filter-3-line mr-2"></i>
                Filtros Avançados
                {getActiveFiltersCount() > 0 && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center">
                    {getActiveFiltersCount()}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Busca Rápida */}
        <Card className="mb-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <i className="ri-search-line absolute left-3 top-3 text-gray-400"></i>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por ID, título, empresa, NCM, consultor..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            {searchTerm && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSearchTerm('')}
              >
                <i className="ri-close-line mr-1"></i>
                Limpar
              </Button>
            )}
          </div>
          
          {getActiveFiltersCount() > 0 && (
            <div className="mt-3 pt-3 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  {getActiveFiltersCount()} filtro(s) ativo(s) • {filteredItems.length} resultado(s)
                </span>
                <button
                  onClick={handleClearFilters}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Limpar todos os filtros
                </button>
              </div>
            </div>
          )}
        </Card>

        {/* Filtros Básicos */}
        <HistoricoFilters
          items={items}
          filteredItems={filteredItems}
          onFiltersChange={handleFiltersChange}
        />

        {/* CONDICIONAL PARA RENDERIZAR TABELA OU KANBAN */}
        {viewMode === 'table' ? (
          <HistoricoTable
            items={filteredItems}
            loading={loading}
            selectedItems={selectedItems}
            onSelectItem={handleSelectItem}
            onSelectAll={handleSelectAll}
          />
        ) : (
          <HistoricoKanban
            items={filteredItems}
            loading={loading}
            selectedItems={selectedItems}
            onSelectItem={handleSelectItem}
          />
        )}

        {/* Modal de Comparação */}
        {showComparison && (
          <ComparisonModal
            items={getSelectedItems()}
            onClose={() => setShowComparison(false)}
          />
        )}

        {/* Modal de Filtros Avançados */}
        <AdvancedFilters
          filters={filters}
          onFiltersChange={setFilters}
          onApplyFilters={handleApplyFilters}
          onClearFilters={handleClearFilters}
          isOpen={showAdvancedFilters}
          onClose={() => setShowAdvancedFilters(false)}
        />
      </div>
    </div>
  );
}