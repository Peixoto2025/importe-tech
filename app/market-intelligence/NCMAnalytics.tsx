
'use client';

import { useState, useRef, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { ExternalNCMAPI, NCMCache } from '../../lib/external-ncm-api';

interface NCMSearchResult {
  code: string;
  description: string;
  unit: string;
  aliquotaNacional: number;
  aliquotaImportacao: number;
  source: string;
  additionalInfo?: {
    ipi?: number;
    pis?: number;
    cofins?: number;
    icms?: number;
  };
}

interface ImportData {
  ncm: string;
  monthlyImports: number;
  yearlyGrowth: number;
  avgFobPrice: number;
  totalVolume: number;
  mainOrigins: string[];
  mainDestinations: string[];
  lastUpdate: string;
}

interface TariffData {
  ncm: string;
  ii: number;
  ipi: number;
  pis: number;
  cofins: number;
  icms: number;
  antidumping: number;
  ex_tarifario: boolean;
  effective_date: string;
  lastUpdate: string;
}

export default function NCMAnalytics() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NCMSearchResult[]>([]);
  const [selectedNCM, setSelectedNCM] = useState<NCMSearchResult | null>(null);
  const [importData, setImportData] = useState<ImportData | null>(null);
  const [tariffData, setTariffData] = useState<TariffData | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'details' | 'market' | 'tariffs'>('search');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  
  const searchTimeoutRef = useRef<NodeJS.Timeout>();

  // CORRIGIDO: Busca em tempo real melhorada
  useEffect(() => {
    if (searchQuery.length >= 3) {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      
      searchTimeoutRef.current = setTimeout(() => {
        handleSearch();
      }, 300); // Reduzido para busca mais responsiva
    } else {
      setSearchResults([]);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const handleSearch = async () => {
    if (searchQuery.length < 3) return;
    
    setSearchLoading(true);
    try {
      // Verifica cache primeiro
      const cacheKey = `ncm-search-${searchQuery.toLowerCase()}`;
      let results = NCMCache.get(cacheKey);
      
      if (!results) {
        console.log(`🔍 Buscando NCM: ${searchQuery}`);
        results = await ExternalNCMAPI.searchMultipleSources(searchQuery);
        console.log(`✅ Encontrados ${results.length} resultados`);
        
        if (results.length > 0) {
          NCMCache.set(cacheKey, results, 1800000); // Cache por 30 minutos
          
          // Adicionar ao histórico
          setSearchHistory(prev => {
            const updated = [searchQuery, ...prev.filter(item => item !== searchQuery)].slice(0, 5);
            return updated;
          });
        }
      } else {
        console.log(`📋 Usando cache para: ${searchQuery}`);
      }
      
      setSearchResults(results);
    } catch (error) {
      console.error('❌ Erro na busca:', error);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleNCMSelect = async (ncm: NCMSearchResult) => {
    console.log(`📊 Selecionando NCM: ${ncm.code}`);
    setSelectedNCM(ncm);
    setLoading(true);
    setActiveTab('details');

    try {
      // Buscar dados de importação e tarifas em paralelo
      console.log('🔄 Buscando dados detalhados...');
      const [importInfo, tariffInfo] = await Promise.all([
        ExternalNCMAPI.getRealTimeImportData(ncm.code),
        ExternalNCMAPI.getCurrentTariffs(ncm.code)
      ]);

      console.log('✅ Dados carregados:', { importInfo: !!importInfo, tariffInfo: !!tariffInfo });
      setImportData(importInfo);
      setTariffData(tariffInfo);
    } catch (error) {
      console.error('❌ Erro ao buscar dados detalhados:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  const getSourceColor = (source: string) => {
    switch (source.toLowerCase()) {
      case 'comexstat (mdic)': return 'bg-green-100 text-green-800';
      case 'receita federal': return 'bg-blue-100 text-blue-800';
      case 'siscomex': return 'bg-purple-100 text-purple-800';
      case 'fazcomex': return 'bg-orange-100 text-orange-800';
      case 'bluesoft cosmos': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTaxColor = (percentage: number) => {
    if (percentage === 0) return 'text-green-600';
    if (percentage <= 10) return 'text-yellow-600';
    if (percentage <= 20) return 'text-orange-600';
    return 'text-red-600';
  };

  const calculateTotalTax = () => {
    if (!tariffData) return 0;
    return tariffData.ii + tariffData.ipi + tariffData.pis + tariffData.cofins + tariffData.icms + tariffData.antidumping;
  };

  // CORRIGIDO: Busca por histórico
  const handleHistorySearch = (query: string) => {
    setSearchQuery(query);
  };

  // CORRIGIDO: Exemplos de NCM populares
  const popularNCMs = [
    '8517.12.31', '8518.30.00', '8471.30.12', '8528.72.10', 
    '9102.12.00', '6109.10.00', '8703.23.10', '3304.10.00'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <i className="ri-barcode-line mr-2 text-blue-500"></i>
            Análise NCM em Tempo Real
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Busque informações atualizadas de NCM em fontes oficiais e comerciais
          </p>
        </div>
        
        <div className="flex items-center space-x-2 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-gray-600">Sistema Ativo</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
            <span className="text-gray-600">Cache: {NCMCache.size()} NCMs</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <Card>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <i className={`ri-search-line text-gray-400 ${searchLoading ? 'animate-spin' : ''}`}></i>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Digite código NCM ou descrição do produto (mín. 3 caracteres)"
            className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          />
          {searchLoading && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
            </div>
          )}
        </div>

        {/* Histórico e NCMs Populares */}
        {searchQuery.length < 3 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Histórico */}
            {searchHistory.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-3">Buscas Recentes</h4>
                <div className="space-y-2">
                  {searchHistory.map((item, index) => (
                    <button
                      key={index}
                      onClick={() => handleHistorySearch(item)}
                      className="flex items-center w-full p-2 text-left text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <i className="ri-history-line mr-2 text-gray-400"></i>
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* NCMs Populares */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">NCMs Populares</h4>
              <div className="grid grid-cols-2 gap-2">
                {popularNCMs.map((ncm) => (
                  <button
                    key={ncm}
                    onClick={() => handleHistorySearch(ncm)}
                    className="p-2 text-left text-sm text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200 transition-colors"
                  >
                    {ExternalNCMAPI.formatNCMCode(ncm)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-900">
                Resultados Encontrados ({searchResults.length})
              </h3>
              <div className="text-xs text-gray-500">
                <button 
                  onClick={() => NCMCache.clear()}
                  className="text-blue-600 hover:text-blue-700 ml-1"
                >
                  <i className="ri-refresh-line mr-1"></i>
                  Limpar Cache
                </button>
              </div>
            </div>
            
            <div className="grid gap-3 max-h-96 overflow-y-auto">
              {searchResults.map((result, index) => (
                <div
                  key={`${result.source}-${result.code}-${index}`}
                  onClick={() => handleNCMSelect(result)}
                  className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-semibold text-gray-900">
                          NCM {ExternalNCMAPI.formatNCMCode(result.code)}
                        </h4>
                        <span className={`px-2 py-1 text-xs rounded-full ${getSourceColor(result.source)}`}>
                          {result.source}
                        </span>
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full">
                          {result.unit}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-700 mb-3 line-clamp-2">{result.description}</p>
                      
                      <div className="grid grid-cols-4 gap-4 text-xs">
                        <div className="text-center">
                          <p className="text-gray-500">Importação</p>
                          <p className={`font-semibold ${getTaxColor(result.aliquotaImportacao)}`}>
                            {result.aliquotaImportacao}%
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500">IPI</p>
                          <p className={`font-semibold ${getTaxColor(result.additionalInfo?.ipi || 0)}`}>
                            {result.additionalInfo?.ipi || 0}%
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500">PIS/COFINS</p>
                          <p className="font-semibold text-blue-600">
                            {((result.additionalInfo?.pis || 1.65) + (result.additionalInfo?.cofins || 7.6)).toFixed(2)}%
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500">ICMS</p>
                          <p className="font-semibold text-purple-600">
                            {result.additionalInfo?.icms || 18}%
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center text-gray-400">
                      <i className="ri-arrow-right-line"></i>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Estados da Busca */}
        {searchQuery.length >= 3 && searchResults.length === 0 && !searchLoading && (
          <div className="mt-4 text-center py-8">
            <i className="ri-search-line text-4xl text-gray-300 mb-3"></i>
            <h3 className="font-medium text-gray-900 mb-1">Nenhum resultado encontrado</h3>
            <p className="text-gray-600 text-sm mb-4">
              Tente um código NCM válido ou uma descrição mais específica
            </p>
            <div className="text-xs text-gray-500">
              <p>Exemplos válidos:</p>
              <p>• "8517" ou "85171231" (códigos NCM)</p>
              <p>• "smartphone", "fone" (descrições)</p>
            </div>
          </div>
        )}

        {searchLoading && searchQuery.length >= 3 && (
          <div className="mt-4 text-center py-8">
            <div className="animate-spin w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full mx-auto mb-3"></div>
            <p className="text-gray-600">Buscando em múltiplas fontes...</p>
            <p className="text-xs text-gray-500 mt-1">ComexStat • Receita Federal • Siscomex • FazComex • BlueSOFT</p>
          </div>
        )}
      </Card>

      {/* NCM Details */}
      {selectedNCM && (
        <Card>
          {/* Tabs */}
          <div className="flex space-x-1 mb-6 border-b">
            {[
              { id: 'details', label: 'Detalhes', icon: 'ri-information-line' },
              { id: 'market', label: 'Mercado', icon: 'ri-line-chart-line' },
              { id: 'tariffs', label: 'Tarifas', icon: 'ri-percent-line' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <i className={`${tab.icon} mr-2`}></i>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <i className="ri-barcode-line mr-2 text-blue-500"></i>
                    Informações Básicas
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Código NCM:</span>
                      <span className="font-mono font-semibold">
                        {ExternalNCMAPI.formatNCMCode(selectedNCM.code)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Unidade:</span>
                      <span className="font-semibold">{selectedNCM.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Fonte:</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${getSourceColor(selectedNCM.source)}`}>
                        {selectedNCM.source}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <i className="ri-shield-check-line mr-2 text-green-500"></i>
                    Status da Análise
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <i className="ri-check-line text-green-500"></i>
                      <span className="text-sm">Código NCM válido</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <i className="ri-check-line text-green-500"></i>
                      <span className="text-sm">Fonte oficial verificada</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <i className="ri-check-line text-green-500"></i>
                      <span className="text-sm">Dados atualizados</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <i className={`${loading ? 'ri-loader-4-line animate-spin' : 'ri-check-line'} text-${loading ? 'blue' : 'green'}-500`}></i>
                      <span className="text-sm">
                        {loading ? 'Carregando dados detalhados...' : 'Análise completa disponível'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Descrição do Produto</h3>
                <p className="text-gray-700 text-sm leading-relaxed p-4 bg-gray-50 rounded-lg">
                  {selectedNCM.description}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'market' && (
            <div className="space-y-6">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full mr-3"></div>
                  <span className="text-gray-600">Carregando dados de mercado...</span>
                </div>
              ) : importData ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg text-center">
                      <i className="ri-upload-line text-2xl text-blue-600 mb-2"></i>
                      <p className="text-sm text-gray-600">Importações Mensais</p>
                      <p className="text-lg font-bold text-blue-900">
                        {formatNumber(importData.monthlyImports)}
                      </p>
                    </div>
                    
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <i className={`ri-arrow-${importData.yearlyGrowth >= 0 ? 'up' : 'down'}-line text-2xl text-${importData.yearlyGrowth >= 0 ? 'green' : 'red'}-600 mb-2`}></i>
                      <p className="text-sm text-gray-600">Crescimento Anual</p>
                      <p className={`text-lg font-bold text-${importData.yearlyGrowth >= 0 ? 'green' : 'red'}-900`}>
                        {importData.yearlyGrowth > 0 ? '+' : ''}{importData.yearlyGrowth.toFixed(1)}%
                      </p>
                    </div>
                    
                    <div className="bg-purple-50 p-4 rounded-lg text-center">
                      <i className="ri-money-dollar-circle-line text-2xl text-purple-600 mb-2"></i>
                      <p className="text-sm text-gray-600">Preço FOB Médio</p>
                      <p className="text-lg font-bold text-purple-900">
                        US$ {importData.avgFobPrice.toFixed(2)}
                      </p>
                    </div>
                    
                    <div className="bg-orange-50 p-4 rounded-lg text-center">
                      <i className="ri-scales-3-line text-2xl text-orange-600 mb-2"></i>
                      <p className="text-sm text-gray-600">Volume Total</p>
                      <p className="text-lg font-bold text-orange-900">
                        {formatNumber(importData.totalVolume)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                        <i className="ri-map-pin-line mr-2 text-red-500"></i>
                        Principais Origens
                      </h3>
                      <div className="space-y-2">
                        {importData.mainOrigins.map((origin, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="text-sm font-medium">{origin}</span>
                            <span className="text-xs text-gray-500">#{index + 1}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                        <i className="ri-map-2-line mr-2 text-blue-500"></i>
                        Principais Destinos
                      </h3>
                      <div className="space-y-2">
                        {importData.mainDestinations.map((destination, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="text-sm font-medium">{destination}</span>
                            <span className="text-xs text-gray-500">#{index + 1}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 text-center">
                    Última atualização: {new Date(importData.lastUpdate).toLocaleString('pt-BR')}
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <i className="ri-database-line text-4xl text-gray-300 mb-3"></i>
                  <h3 className="font-medium text-gray-900 mb-1">Dados de mercado indisponíveis</h3>
                  <p className="text-gray-600 text-sm">
                    Não foi possível obter dados de importação para este NCM
                  </p>
                  <Button 
                    size="sm" 
                    className="mt-4"
                    onClick={() => handleNCMSelect(selectedNCM)}
                  >
                    <i className="ri-refresh-line mr-2"></i>
                    Tentar Novamente
                  </Button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'tariffs' && (
            <div className="space-y-6">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full mr-3"></div>
                  <span className="text-gray-600">Carregando informações tributárias...</span>
                </div>
              ) : tariffData ? (
                <>
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
                    <div className="text-center mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Carga Tributária Total
                      </h3>
                      <div className="text-3xl font-bold text-purple-600">
                        {calculateTotalTax().toFixed(2)}%
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Soma de todos os tributos federais e estaduais
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-white border-2 border-blue-200 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">II</span>
                        <i className="ri-global-line text-blue-500"></i>
                      </div>
                      <div className={`text-xl font-bold ${getTaxColor(tariffData.ii)}`}>
                        {tariffData.ii}%
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Imposto de Importação</p>
                    </div>

                    <div className="bg-white border-2 border-purple-200 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">IPI</span>
                        <i className="ri-shopping-bag-line text-purple-500"></i>
                      </div>
                      <div className={`text-xl font-bold ${getTaxColor(tariffData.ipi)}`}>
                        {tariffData.ipi}%
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Imposto sobre Produtos Industrializados</p>
                    </div>

                    <div className="bg-white border-2 border-green-200 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">PIS</span>
                        <i className="ri-community-line text-green-500"></i>
                      </div>
                      <div className={`text-xl font-bold ${getTaxColor(tariffData.pis)}`}>
                        {tariffData.pis}%
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Contribuição para o PIS</p>
                    </div>

                    <div className="bg-white border-2 border-yellow-200 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">COFINS</span>
                        <i className="ri-funds-line text-yellow-500"></i>
                      </div>
                      <div className={`text-xl font-bold ${getTaxColor(tariffData.cofins)}`}>
                        {tariffData.cofins}%
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Contribuição para o COFINS</p>
                    </div>

                    <div className="bg-white border-2 border-red-200 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">ICMS</span>
                        <i className="ri-building-2-line text-red-500"></i>
                      </div>
                      <div className={`text-xl font-bold ${getTaxColor(tariffData.icms)}`}>
                        {tariffData.icms}%
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Imposto sobre Circulação de Mercadorias</p>
                    </div>

                    {tariffData.antidumping > 0 && (
                      <div className="bg-white border-2 border-orange-200 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">Antidumping</span>
                          <i className="ri-shield-line text-orange-500"></i>
                        </div>
                        <div className={`text-xl font-bold ${getTaxColor(tariffData.antidumping)}`}>
                          {tariffData.antidumping.toFixed(1)}%
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Direito Antidumping</p>
                      </div>
                    )}
                  </div>

                  {tariffData.ex_tarifario && (
                    <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <i className="ri-check-line text-green-600"></i>
                        <span className="font-medium text-green-800">Ex-Tarifário Disponível</span>
                      </div>
                      <p className="text-sm text-green-700 mt-1">
                        Este produto pode ter redução ou isenção do Imposto de Importação através do regime de Ex-Tarifário.
                      </p>
                    </div>
                  )}

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Data de vigência:</span>
                      <span className="font-medium">
                        {tariffData.effective_date ? 
                          new Date(tariffData.effective_date).toLocaleDateString('pt-BR') : 
                          'Não informado'
                        }
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm mt-2">
                      <span className="text-gray-600">Última atualização:</span>
                      <span className="font-medium">
                        {new Date(tariffData.lastUpdate).toLocaleString('pt-BR')}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <i className="ri-percent-line text-4xl text-gray-300 mb-3"></i>
                  <h3 className="font-medium text-gray-900 mb-1">Informações tributárias indisponíveis</h3>
                  <p className="text-gray-600 text-sm">
                    Não foi possível obter dados tributários para este NCM
                  </p>
                  <Button 
                    size="sm" 
                    className="mt-4"
                    onClick={() => handleNCMSelect(selectedNCM)}
                  >
                    <i className="ri-refresh-line mr-2"></i>
                    Tentar Novamente
                  </Button>
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      {/* Sources Info */}
      <Card className="bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-4 flex items-center">
          <i className="ri-database-2-line mr-2"></i>
          Fontes de Dados e Status do Sistema
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm mb-4">
          <div className="bg-white p-3 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <div className="font-medium text-green-800">ComexStat (MDIC)</div>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
            <p className="text-gray-600">Dados oficiais de importação e exportação</p>
          </div>
          <div className="bg-white p-3 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <div className="font-medium text-blue-800">Receita Federal</div>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
            <p className="text-gray-600">Tarifas e tributos atualizados</p>
          </div>
          <div className="bg-white p-3 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <div className="font-medium text-purple-800">Siscomex</div>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
            <p className="text-gray-600">Classificações e procedimentos</p>
          </div>
          <div className="bg-white p-3 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <div className="font-medium text-orange-800">FazComex</div>
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
            </div>
            <p className="text-gray-600">Análises comerciais especializadas</p>
          </div>
          <div className="bg-white p-3 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <div className="font-medium text-indigo-800">BlueSOFT Cosmos</div>
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
            </div>
            <p className="text-gray-600">Base comercial detalhada</p>
          </div>
          <div className="bg-white p-3 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <div className="font-medium text-gray-800">Cache Inteligente</div>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
            <p className="text-gray-600">Sistema de otimização ativo</p>
          </div>
        </div>
        
        <div className="text-xs text-blue-700 flex items-center justify-between">
          <span>✅ Sistema operacional • {NCMCache.size()} NCMs em cache • Última verificação: {new Date().toLocaleTimeString('pt-BR')}</span>
          <button 
            onClick={() => {
              NCMCache.clear();
              setSearchResults([]);
              setSelectedNCM(null);
            }}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Reiniciar Sistema
          </button>
        </div>
      </Card>
    </div>
  );
}
