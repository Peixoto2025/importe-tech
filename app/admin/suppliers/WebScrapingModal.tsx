
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface WebScrapingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (data: any) => void;
}

export default function WebScrapingModal({ isOpen, onClose, onSuccess }: WebScrapingModalProps) {
  // Estados principais
  const [selectedMarketplace, setSelectedMarketplace] = useState('alibaba');
  const [url, setUrl] = useState('');
  const [extractionType, setExtractionType] = useState('company');
  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [popupType, setPopupType] = useState<'success' | 'error'>('success');
  const [popupMessage, setPopupMessage] = useState('');

  // Refs para controle
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const extractingRef = useRef(false);

  // Cleanup ao desmontar
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cleanup();
    };
  }, []);

  // Função de limpeza
  const cleanup = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    extractingRef.current = false;
  }, []);

  // Reset do estado
  const resetState = useCallback(() => {
    if (!mountedRef.current) return;
    setIsExtracting(false);
    setProgress(0);
    setCurrentStep('');
    cleanup();
  }, [cleanup]);

  // Cancelar extração
  const handleCancel = useCallback(() => {
    cleanup();
    resetState();
    showPopupMessage('error', 'Extração cancelada pelo usuário');
  }, [cleanup, resetState]);

  // Mostrar popup
  const showPopupMessage = useCallback((type: 'success' | 'error', message: string) => {
    if (!mountedRef.current) return;
    
    setPopupType(type);
    setPopupMessage(message);
    setShowPopup(true);
    
    // Auto-fechar popup após 4 segundos
    setTimeout(() => {
      if (mountedRef.current) {
        setShowPopup(false);
      }
    }, 4000);
  }, []);

  // Simular progresso durante extração real
  const simulateProgressDuringExtraction = useCallback(() => {
    const steps = [
      'Conectando ao website do fornecedor...',
      'Analisando estrutura da página...',
      'Extraindo informações da empresa...',
      'Coletando dados de produtos...',
      'Processando contatos e certificações...',
      'Finalizando extração de dados...'
    ];

    let currentStepIndex = 0;
    const stepDuration = 8000; // 8 segundos por etapa

    const updateStep = () => {
      if (!mountedRef.current || extractingRef.current === false) {
        return;
      }

      if (currentStepIndex < steps.length) {
        setCurrentStep(steps[currentStepIndex]);
        setProgress(((currentStepIndex + 1) / steps.length) * 90); // Máximo 90% durante simulação
        currentStepIndex++;

        timeoutRef.current = setTimeout(updateStep, stepDuration);
      }
    };

    updateStep();
  }, []);

  // Função principal de extração REAL
  const handleExtractData = useCallback(async () => {
    // Verificar se já está extraindo
    if (extractingRef.current || !mountedRef.current) {
      return;
    }

    // Validações
    if (!selectedMarketplace || !url || !extractionType) {
      showPopupMessage('error', 'Por favor, selecione o marketplace, insira a URL e escolha o tipo de extração.');
      return;
    }

    // Validar URL
    try {
      new URL(url);
    } catch {
      showPopupMessage('error', 'URL inválida. Por favor, insira uma URL válida.');
      return;
    }

    try {
      // Marcar como extraindo
      extractingRef.current = true;
      setIsExtracting(true);
      setProgress(0);
      setCurrentStep('Iniciando extração real...');

      // Criar AbortController
      abortControllerRef.current = new AbortController();

      // Iniciar simulação de progresso
      simulateProgressDuringExtraction();

      console.log(`🚀 Iniciando extração real de: ${url}`);

      // Chamada REAL para a Edge Function - URL corrigida
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        throw new Error('Configuração do Supabase não encontrada');
      }

      const response = await fetch(`${supabaseUrl}/functions/v1/real-catalog-extractor`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
          'apikey': supabaseKey
        },
        body: JSON.stringify({
          supplierUrl: url,
          extractionDepth: extractionType,
          maxProducts: 50,
          includeSpecs: true,
          includePricing: true
        }),
        signal: abortControllerRef.current.signal
      });

      // Verificar se ainda está montado
      if (!mountedRef.current || !extractingRef.current) {
        return;
      }

      if (!response.ok) {
        let errorMessage = `Erro HTTP ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          // Ignorar erro de parsing JSON
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Falha na extração de dados');
      }

      console.log('✅ Extração real concluída:', result);

      // Finalizar progresso
      setProgress(100);
      setCurrentStep('Extração concluída com sucesso!');

      // Processar dados extraídos
      const extractedData = result.data;
      const companyName = extractedData.company?.name || 'Fornecedor';

      // Aguardar um pouco antes de finalizar
      setTimeout(() => {
        if (mountedRef.current) {
          resetState();
          showPopupMessage('success', `Fornecedor "${companyName}" extraído com sucesso! ${extractedData.products?.length || 0} produtos encontrados.`);
          
          // Chamar onSuccess se existir
          if (onSuccess && typeof onSuccess === 'function') {
            // Transformar dados para formato esperado
            const transformedData = {
              name: extractedData.company?.name || 'Empresa Extraída',
              location: extractedData.company?.location || 'Localização não encontrada',
              yearEstablished: extractedData.company?.establishedYear?.toString() || 'N/A',
              employees: extractedData.company?.employees || 'N/A',
              description: extractedData.company?.description || 'Descrição não disponível',
              mainProducts: extractedData.products?.map((p: any) => p.category).filter((c: any, i: any, arr: any) => arr.indexOf(c) === i) || [],
              contact: {
                email: extractedData.contacts?.email || '',
                phone: extractedData.contacts?.phone || '',
                manager: 'Gerente de Vendas',
                whatsapp: extractedData.contacts?.whatsapp || '',
                wechat: extractedData.contacts?.wechat || ''
              },
              certifications: extractedData.certifications || [],
              capabilities: extractedData.capabilities || {},
              products: extractedData.products || [],
              catalogs: extractedData.catalogs || [],
              extractionMetadata: result.metadata
            };

            try {
              onSuccess(transformedData);
            } catch (callbackError) {
              console.error('Erro no callback onSuccess:', callbackError);
            }
          }
          
          // Fechar modal após 2 segundos
          setTimeout(() => {
            if (mountedRef.current) {
              onClose();
            }
          }, 2000);
        }
      }, 1000);

    } catch (error: any) {
      console.error('❌ Erro na extração real:', error);
      
      if (mountedRef.current) {
        resetState();
        
        if (error.name === 'AbortError') {
          showPopupMessage('error', 'Extração cancelada pelo usuário');
        } else {
          const errorMessage = error.message || 'Falha desconhecida na extração';
          showPopupMessage('error', `Erro na extração: ${errorMessage}`);
        }
      }
    }
  }, [selectedMarketplace, url, extractionType, simulateProgressDuringExtraction, resetState, onSuccess, onClose, showPopupMessage]);

  // Marketplaces disponíveis
  const marketplaces = [
    { id: 'alibaba', name: 'Alibaba', icon: 'ri-global-line', color: 'orange' },
    { id: 'made-in-china', name: 'Made-in-China', icon: 'ri-flag-line', color: 'red' },
    { id: 'global-sources', name: 'Global Sources', icon: 'ri-earth-line', color: 'blue' },
    { id: '1688', name: '1688.com', icon: 'ri-shopping-bag-line', color: 'yellow' },
    { id: 'dhgate', name: 'DHgate', icon: 'ri-store-line', color: 'purple' },
    { id: 'yiwugo', name: 'Yiwugo', icon: 'ri-building-line', color: 'green' }
  ];

  // Tipos de extração
  const extractionTypes = [
    {
      id: 'basic',
      name: 'Extração Básica',
      description: 'Informações essenciais do fornecedor',
      duration: '15-30 segundos',
      features: ['Nome da empresa', 'Localização', 'Contato básico', 'Produtos principais']
    },
    {
      id: 'company',
      name: 'Perfil da Empresa',
      description: 'Análise completa do perfil corporativo',
      duration: '30-45 segundos',
      features: ['Dados básicos', 'Capacidade produtiva', 'Mercados principais', 'Certificações', 'Contatos avançados']
    },
    {
      id: 'deep',
      name: 'Análise Profunda',
      description: 'Extração completa com catálogos de produtos',
      duration: '45-60 segundos',
      features: ['Perfil completo', 'Catálogos de produtos', 'Capacidade P&D', 'Termos comerciais', 'QC e certificações', 'Múltiplos contatos']
    }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Extração Real de Dados do Fornecedor</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isExtracting}
          >
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>

        {/* Content */}
        <div className="flex h-[600px]">
          {/* Painel Esquerdo - Configuração */}
          <div className="w-1/2 p-6 border-r overflow-y-auto">
            {/* Seleção de Marketplace */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Selecione o Marketplace
              </label>
              <div className="grid grid-cols-3 gap-2">
                {marketplaces.map((marketplace) => (
                  <button
                    key={marketplace.id}
                    onClick={() => {
                      setSelectedMarketplace(marketplace.id);
                      setUrl(''); // Limpar URL ao trocar marketplace
                    }}
                    disabled={isExtracting}
                    className={`p-2 rounded-lg border-2 transition-all duration-200 hover:scale-102 ${
                      selectedMarketplace === marketplace.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex flex-col items-center space-y-1">
                      <i className={`${marketplace.icon} text-lg text-${marketplace.color}-600`}></i>
                      <span className="text-xs font-medium text-gray-700">{marketplace.name}</span>
                      {selectedMarketplace === marketplace.id && (
                        <span className="text-xs text-blue-600 animate-fadeIn">✓ Selecionado</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* URL Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                URL do Fornecedor
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder={selectedMarketplace ? `Cole a URL do ${marketplaces.find(m => m.id === selectedMarketplace)?.name}` : 'Selecione um marketplace primeiro'}
                  disabled={isExtracting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                />
                {url && url.length > 10 && (
                  <div className="absolute right-3 top-2.5">
                    <i className="ri-check-line text-green-500"></i>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Exemplo: https://empresa.alibaba.com ou https://empresa.made-in-china.com
              </p>
            </div>

            {/* Tipo de Extração */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Tipo de Extração
              </label>
              <div className="space-y-2">
                {extractionTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setExtractionType(type.id)}
                    disabled={isExtracting}
                    className={`w-full p-3 rounded-lg border-2 text-left transition-all duration-200 hover:scale-102 ${
                      extractionType === type.id
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{type.name}</h4>
                        <p className="text-sm text-gray-600">{type.description}</p>
                        <span className="inline-block mt-1 px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded">
                          {type.duration}
                        </span>
                      </div>
                      {extractionType === type.id && (
                        <span className="text-green-600 animate-fadeIn">✓ Selecionado</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Resumo da Seleção */}
            {selectedMarketplace && extractionType && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg animate-slideDown">
                <h4 className="font-medium text-gray-900 mb-2">Resumo da Seleção</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <i className="ri-global-line text-blue-600"></i>
                    <span>{marketplaces.find(m => m.id === selectedMarketplace)?.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <i className="ri-settings-line text-green-600"></i>
                    <span>{extractionTypes.find(t => t.id === extractionType)?.name}</span>
                  </div>
                  {url && (
                    <div className="flex items-center space-x-2">
                      <i className="ri-check-line text-green-600"></i>
                      <span>URL válida</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Botão de Extração */}
            <div className="space-y-3">
              {!isExtracting ? (
                <button
                  onClick={handleExtractData}
                  disabled={!selectedMarketplace || !url || !extractionType}
                  className="w-full py-4 px-6 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 shadow-lg whitespace-nowrap"
                >
                  <i className="ri-download-cloud-line mr-2"></i>
                  Extrair Dados Reais do Website
                </button>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={handleCancel}
                    className="w-full py-3 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors whitespace-nowrap"
                  >
                    <i className="ri-stop-line mr-2"></i>
                    Cancelar Extração
                  </button>
                  
                  {/* Barra de Progresso */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">{currentStep}</span>
                      <span className="text-green-600 font-medium">{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Aviso sobre tempo */}
            {isExtracting && (
              <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <i className="ri-time-line text-yellow-600"></i>
                  <span className="text-sm text-yellow-800">
                    A extração real pode levar até 60 segundos. Aguarde...
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Painel Direito - Informações */}
          <div className="w-1/2 p-6 overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Dados Reais que Serão Extraídos
            </h3>

            {extractionType && (
              <div className="space-y-4">
                {/* Features Incluídas */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Features Incluídas</h4>
                  <div className="flex flex-wrap gap-2">
                    {extractionTypes.find(t => t.id === extractionType)?.features.map((feature, index) => (
                      <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Informações Coletadas */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Dados Coletados do Website</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2">
                      <i className="ri-building-line text-blue-600"></i>
                      <span>Nome real da empresa (extraído do HTML)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <i className="ri-map-pin-line text-green-600"></i>
                      <span>Localização e endereço verdadeiros</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <i className="ri-phone-line text-purple-600"></i>
                      <span>Contatos reais (email, telefone, WhatsApp)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <i className="ri-product-hunt-line text-orange-600"></i>
                      <span>Produtos reais listados no site</span>
                    </div>
                    {(extractionType === 'company' || extractionType === 'deep') && (
                      <>
                        <div className="flex items-center space-x-2">
                          <i className="ri-factory-line text-red-600"></i>
                          <span>Capacidade produtiva real</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <i className="ri-award-line text-yellow-600"></i>
                          <span>Certificações verdadeiras</span>
                        </div>
                      </>
                    )}
                    {extractionType === 'deep' && (
                      <>
                        <div className="flex items-center space-x-2">
                          <i className="ri-image-line text-pink-600"></i>
                          <span>Imagens reais dos produtos</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <i className="ri-money-dollar-circle-line text-green-600"></i>
                          <span>Preços e MOQ reais</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Processo de Extração */}
                <div className="p-3 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Como Funciona</h4>
                  <div className="space-y-1 text-sm text-blue-800">
                    <div>• Conecta diretamente ao website do fornecedor</div>
                    <div>• Analisa o HTML real da página</div>
                    <div>• Extrai dados usando múltiplas estratégias</div>
                    <div>• Valida e organiza as informações coletadas</div>
                    <div>• Retorna apenas dados verdadeiros encontrados</div>
                  </div>
                </div>

                {/* Tempo Estimado */}
                <div className="p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <i className="ri-time-line text-orange-600"></i>
                    <span className="font-medium text-orange-800">
                      Tempo estimado: {extractionTypes.find(t => t.id === extractionType)?.duration}
                    </span>
                  </div>
                  <p className="text-xs text-orange-700 mt-1">
                    Tempo real pode variar dependendo da velocidade do website
                  </p>
                </div>
              </div>
            )}

            {!extractionType && (
              <div className="text-center py-8">
                <i className="ri-information-line text-4xl text-gray-400 mb-2"></i>
                <p className="text-gray-500">Selecione um tipo de extração para ver as informações que serão coletadas.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Popup de Sucesso/Erro */}
      {showPopup && (
        <div className="fixed top-4 right-4 z-[60] animate-fadeIn">
          <div className={`p-4 rounded-lg shadow-lg max-w-sm ${
            popupType === 'success' 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center space-x-3">
              <div className={`flex-shrink-0 ${
                popupType === 'success' ? 'text-green-600' : 'text-red-600'
              }`}>
                <i className={`text-xl ${
                  popupType === 'success' ? 'ri-check-circle-line' : 'ri-error-warning-line'
                }`}></i>
              </div>
              <div className="flex-1">
                <h4 className={`font-medium ${
                  popupType === 'success' ? 'text-green-900' : 'text-red-900'
                }`}>
                  {popupType === 'success' ? 'Sucesso!' : 'Erro!'}
                </h4>
                <p className={`text-sm ${
                  popupType === 'success' ? 'text-green-700' : 'text-red-700'
                }`}>
                  {popupMessage}
                </p>
              </div>
              <button
                onClick={() => setShowPopup(false)}
                className={`flex-shrink-0 ${
                  popupType === 'success' ? 'text-green-400 hover:text-green-600' : 'text-red-400 hover:text-red-600'
                } transition-colors`}
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
