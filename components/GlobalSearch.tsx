
'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult {
  id: string;
  type: 'ncm' | 'produto' | 'pedido' | 'fornecedor' | 'empresa' | 'servico';
  title: string;
  description: string;
  url: string;
  metadata?: {
    status?: string;
    value?: string;
    date?: string;
    category?: string;
  };
}

export default function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Fechar modal com ESC e focar input quando abrir
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        if (!isOpen) {
          // Abrir o modal será feito pelo componente pai
        }
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Focar no input após um pequeno delay
      setTimeout(() => inputRef.current?.focus(), 100);
      // Carregar buscas recentes
      loadRecentSearches();
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Busca em tempo real
  useEffect(() => {
    if (query.length >= 2) {
      setLoading(true);
      const timeout = setTimeout(() => {
        performSearch(query);
      }, 300);
      return () => clearTimeout(timeout);
    } else {
      setResults([]);
      setSelectedIndex(-1);
    }
  }, [query]);

  const loadRecentSearches = () => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  };

  const saveSearchToHistory = (searchQuery: string) => {
    const updated = [searchQuery, ...recentSearches.filter(item => item !== searchQuery)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const performSearch = async (searchQuery: string) => {
    try {
      // Base de dados simulada mais completa
      const mockResults: SearchResult[] = [
        // NCMs
        {
          id: 'ncm-1',
          type: 'ncm',
          title: 'NCM 8517.12.31',
          description: 'Telefones para redes celulares, exceto por satélite',
          url: '/market-intelligence',
          metadata: { category: 'Eletrônicos' }
        },
        {
          id: 'ncm-2',
          type: 'ncm',
          title: 'NCM 8518.30.00',
          description: 'Fones de ouvido e auscultadores',
          url: '/market-intelligence',
          metadata: { category: 'Acessórios' }
        },
        {
          id: 'ncm-3',
          type: 'ncm',
          title: 'NCM 8471.30.12',
          description: 'Notebooks e laptops portáteis',
          url: '/market-intelligence',
          metadata: { category: 'Informática' }
        },

        // Produtos
        {
          id: 'product-1',
          type: 'produto',
          title: 'Smartphone Samsung Galaxy',
          description: 'Análise de viabilidade para importação de smartphones',
          url: '/nova-solicitacao?produto=smartphone',
          metadata: { category: 'Eletrônicos' }
        },
        {
          id: 'product-2',
          type: 'produto',
          title: 'Fones de Ouvido Bluetooth',
          description: 'Fones TWS com cancelamento de ruído',
          url: '/sourcing?q=fones+bluetooth',
          metadata: { category: 'Acessórios' }
        },
        {
          id: 'product-3',
          type: 'produto',
          title: 'Notebook Dell Inspiron',
          description: 'Laptops corporativos para importação',
          url: '/sourcing?q=notebook+dell',
          metadata: { category: 'Informática' }
        },

        // Pedidos/Solicitações
        {
          id: 'order-1',
          type: 'pedido',
          title: 'SOL-2024-001',
          description: 'Importação de Smartphones Android',
          url: '/pedido/SOL-2024-001',
          metadata: { status: 'Em Cotação', value: 'R$ 45.000', date: '15/01/2024' }
        },
        {
          id: 'order-2',
          type: 'pedido',
          title: 'SOL-2024-002',
          description: 'Fones de Ouvido Bluetooth Premium',
          url: '/pedido/SOL-2024-002',
          metadata: { status: 'Aguardando Pagamento', value: 'R$ 12.500', date: '08/01/2024' }
        },
        {
          id: 'order-3',
          type: 'pedido',
          title: 'SOL-2024-003',
          description: 'Tablets Android 10 polegadas',
          url: '/pedido/SOL-2024-003',
          metadata: { status: 'Em Trânsito', value: 'R$ 28.000', date: '05/01/2024' }
        },

        // Fornecedores
        {
          id: 'supplier-1',
          type: 'fornecedor',
          title: 'Alibaba Electronics Co.',
          description: 'Fornecedor verificado de eletrônicos na China',
          url: '/sourcing?supplier=alibaba',
          metadata: { category: 'Eletrônicos' }
        },
        {
          id: 'supplier-2',
          type: 'fornecedor',
          title: 'Shenzhen Tech Manufacturing',
          description: 'Fabricante especializado em smartphones e tablets',
          url: '/sourcing?supplier=shenzhen-tech',
          metadata: { category: 'Tecnologia' }
        },

        // Empresas
        {
          id: 'company-1',
          type: 'empresa',
          title: 'Tech Import Ltda',
          description: 'Empresa importadora de produtos eletrônicos',
          url: '/historico?company=tech-import',
          metadata: { category: 'Cliente' }
        },

        // Serviços
        {
          id: 'service-1',
          type: 'servico',
          title: 'Calculadora de Custos',
          description: 'Calcule impostos e custos de importação',
          url: '/market-intelligence',
          metadata: { category: 'Ferramenta' }
        },
        {
          id: 'service-2',
          type: 'servico',
          title: 'Análise de Viabilidade',
          description: 'Avalie a viabilidade de importar produtos',
          url: '/nova-solicitacao',
          metadata: { category: 'Serviço' }
        },
        {
          id: 'service-3',
          type: 'servico',
          title: 'Controle RADAR',
          description: 'Monitore limites e vencimentos do RADAR',
          url: '/radar-control',
          metadata: { category: 'Compliance' }
        }
      ];

      // Filtrar resultados baseado na query
      const searchTerm = searchQuery.toLowerCase();
      const filteredResults = mockResults.filter(item =>
        item.title.toLowerCase().includes(searchTerm) ||
        item.description.toLowerCase().includes(searchTerm) ||
        item.metadata?.category?.toLowerCase().includes(searchTerm)
      );

      // Ordenar por relevância
      const sortedResults = filteredResults.sort((a, b) => {
        const aTitle = a.title.toLowerCase();
        const bTitle = b.title.toLowerCase();
        
        // Priorizar resultados que começam com o termo
        if (aTitle.startsWith(searchTerm) && !bTitle.startsWith(searchTerm)) return -1;
        if (!aTitle.startsWith(searchTerm) && bTitle.startsWith(searchTerm)) return 1;
        
        // Depois por tipo (pedidos primeiro, depois NCMs, produtos, etc.)
        const typeOrder = ['pedido', 'ncm', 'produto', 'fornecedor', 'servico', 'empresa'];
        const aTypeIndex = typeOrder.indexOf(a.type);
        const bTypeIndex = typeOrder.indexOf(b.type);
        
        return aTypeIndex - bTypeIndex;
      });

      setResults(sortedResults.slice(0, 8)); // Limitar a 8 resultados
    } catch (error) {
      console.error('Erro na busca:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    saveSearchToHistory(query);
    router.push(result.url);
    onClose();
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % results.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev <= 0 ? results.length - 1 : prev - 1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          handleResultClick(results[selectedIndex]);
        }
        break;
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'ncm': return 'ri-barcode-line';
      case 'produto': return 'ri-shopping-bag-line';
      case 'pedido': return 'ri-file-list-line';
      case 'fornecedor': return 'ri-building-line';
      case 'empresa': return 'ri-building-2-line';
      case 'servico': return 'ri-service-line';
      default: return 'ri-search-line';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'ncm': return 'text-blue-600 bg-blue-100';
      case 'produto': return 'text-green-600 bg-green-100';
      case 'pedido': return 'text-purple-600 bg-purple-100';
      case 'fornecedor': return 'text-orange-600 bg-orange-100';
      case 'empresa': return 'text-indigo-600 bg-indigo-100';
      case 'servico': return 'text-cyan-600 bg-cyan-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'ncm': return 'NCM';
      case 'produto': return 'Produto';
      case 'pedido': return 'Pedido';
      case 'fornecedor': return 'Fornecedor';
      case 'empresa': return 'Empresa';
      case 'servico': return 'Serviço';
      default: return type;
    }
  };

  const handleRecentSearchClick = (searchTerm: string) => {
    setQuery(searchTerm);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose}></div>
      
      {/* Modal */}
      <div className="flex min-h-full items-start justify-center p-4 pt-16">
        <div 
          ref={searchRef}
          className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className={`ri-search-line text-gray-400 ${loading ? 'animate-pulse' : ''}`}></i>
              </div>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Buscar produtos, NCMs, pedidos, fornecedores..."
                className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
              />
              {loading && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                </div>
              )}
              <button
                onClick={onClose}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="max-h-96 overflow-y-auto">
            {loading && query.length >= 2 ? (
              <div className="p-8 text-center">
                <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                <p className="text-gray-600">Buscando em todo o sistema...</p>
              </div>
            ) : query.length >= 2 && results.length === 0 ? (
              <div className="p-8 text-center">
                <i className="ri-search-line text-4xl text-gray-300 mb-3"></i>
                <h3 className="font-medium text-gray-900 mb-1">Nenhum resultado encontrado</h3>
                <p className="text-gray-600 text-sm">
                  Tente uma busca diferente ou verifique a ortografia
                </p>
              </div>
            ) : query.length < 2 ? (
              <div className="p-6">
                {/* Buscas Recentes */}
                {recentSearches.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-900">Buscas Recentes</h4>
                      <button
                        onClick={clearRecentSearches}
                        className="text-xs text-gray-500 hover:text-gray-700"
                      >
                        Limpar
                      </button>
                    </div>
                    <div className="space-y-2">
                      {recentSearches.map((item, index) => (
                        <button
                          key={index}
                          onClick={() => handleRecentSearchClick(item)}
                          className="flex items-center w-full p-2 text-left text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                          <i className="ri-history-line mr-3 text-gray-400"></i>
                          <span>{item}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sugestões Rápidas */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Sugestões</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { term: 'smartphone', icon: 'ri-smartphone-line', label: 'Smartphones' },
                      { term: 'NCM 8517', icon: 'ri-barcode-line', label: 'NCM Eletrônicos' },
                      { term: 'SOL-2024', icon: 'ri-file-list-line', label: 'Pedidos 2024' },
                      { term: 'calculadora', icon: 'ri-calculator-line', label: 'Calculadora' },
                      { term: 'viabilidade', icon: 'ri-pie-chart-line', label: 'Análise Viabilidade' },
                      { term: 'fornecedor', icon: 'ri-building-line', label: 'Fornecedores' }
                    ].map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleRecentSearchClick(suggestion.term)}
                        className="flex items-center p-3 text-left text-gray-600 hover:bg-gray-50 rounded-lg transition-colors border border-gray-200"
                      >
                        <i className={`${suggestion.icon} mr-3 text-gray-400`}></i>
                        <span className="text-sm">{suggestion.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-2">
                {results.map((result, index) => (
                  <button
                    key={result.id}
                    onClick={() => handleResultClick(result)}
                    className={`flex items-center w-full p-4 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors ${
                      selectedIndex === index ? 'bg-blue-50 border-blue-200' : ''
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg ${getTypeColor(result.type)} flex items-center justify-center mr-4 flex-shrink-0`}>
                      <i className={`${getIcon(result.type)} text-lg`}></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium text-gray-900 truncate">{result.title}</h4>
                        <span className={`px-2 py-1 text-xs rounded-full ${getTypeColor(result.type)} font-medium`}>
                          {getTypeLabel(result.type)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-1">{result.description}</p>
                      {result.metadata && (
                        <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                          {result.metadata.status && (
                            <span>Status: {result.metadata.status}</span>
                          )}
                          {result.metadata.value && (
                            <span>Valor: {result.metadata.value}</span>
                          )}
                          {result.metadata.date && (
                            <span>Data: {result.metadata.date}</span>
                          )}
                          {result.metadata.category && (
                            <span>Categoria: {result.metadata.category}</span>
                          )}
                        </div>
                      )}
                    </div>
                    <i className="ri-arrow-right-line text-gray-400 ml-2"></i>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t bg-gray-50 text-xs text-gray-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="flex items-center">
                  <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs mr-1">↑↓</kbd>
                  para navegar
                </span>
                <span className="flex items-center">
                  <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs mr-1">Enter</kbd>
                  para selecionar
                </span>
                <span className="flex items-center">
                  <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs mr-1">Esc</kbd>
                  para fechar
                </span>
              </div>
              {results.length > 0 && (
                <span>{results.length} resultado(s) encontrado(s)</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
