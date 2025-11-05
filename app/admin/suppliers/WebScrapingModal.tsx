'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface WebScrapingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExtract: (url: string, supplierId?: string) => Promise<void>;
  loading: boolean;
}

export default function WebScrapingModal({
  isOpen,
  onClose,
  onExtract,
  loading
}: WebScrapingModalProps) {
  const [url, setUrl] = useState(''); 
  const [extractionType, setExtractionType] = useState<'supplier' | 'products'>('supplier');
  const [selectedMarketplace, setSelectedMarketplace] = useState('');

  const marketplaces = [
    { id: 'alibaba', name: 'Alibaba', icon: 'ri-store-2-line', color: 'text-orange-500' },
    { id: 'aliexpress', name: 'AliExpress', icon: 'ri-shopping-cart-line', color: 'text-red-500' },
    { id: 'amazon', name: 'Amazon', icon: 'ri-amazon-line', color: 'text-black' },
    { id: 'mercadolivre', name: 'Mercado Livre', icon: 'ri-shopping-bag-line', color: 'text-yellow-500' },
    { id: 'shopee', name: 'Shopee', icon: 'ri-store-line', color: 'text-orange-600' },
    { id: 'other', name: 'Outro', icon: 'ri-global-line', color: 'text-gray-500' }
  ];

  const handleExtract = async () => {
    if (!url) {
      alert('Por favor, insira uma URL válida');
      return;
    }

    try {
      await onExtract(url);
      setUrl('');
      setSelectedMarketplace('');
    } catch (error) {
      console.error('Erro na extração:', error);
    }
  };

  const handleMarketplaceSelect = (marketplaceId: string) => {
    setSelectedMarketplace(marketplaceId);
    
    // URLs de exemplo para cada marketplace
    const exampleUrls: { [key: string]: string } = {
      alibaba: 'https://exemplo.en.alibaba.com',
      aliexpress: 'https://pt.aliexpress.com/store/exemplo',
      amazon: 'https://amazon.com.br/stores/exemplo',
      mercadolivre: 'https://loja.mercadolivre.com.br/exemplo',
      shopee: 'https://shopee.com.br/exemplo'
    };

    if (exampleUrls[marketplaceId]) {
      setUrl(exampleUrls[marketplaceId]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Extrair Dados de Marketplace</h2>
              <p className="text-gray-600 mt-1">Extraia informações automaticamente de lojas online</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* Extraction Type */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">Tipo de Extração</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setExtractionType('supplier')}
                className={`p-4 border rounded-lg text-left cursor-pointer transition-colors ${
                  extractionType === 'supplier'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center mb-2">
                  <i className="ri-building-line text-xl mr-2"></i>
                  <span className="font-medium">Dados do Fornecedor</span>
                </div>
                <p className="text-sm text-gray-600">
                  Extrai informações básicas como nome, contato, localização
                </p>
              </button>

              <button
                onClick={() => setExtractionType('products')}
                className={`p-4 border rounded-lg text-left cursor-pointer transition-colors ${
                  extractionType === 'products'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center mb-2">
                  <i className="ri-shopping-bag-line text-xl mr-2"></i>
                  <span className="font-medium">Catálogo de Produtos</span>
                </div>
                <p className="text-sm text-gray-600">
                  Extrai produtos, preços, especificações e imagens
                </p>
              </button>
            </div>
          </div>

          {/* Marketplace Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">Marketplace</label>
            <div className="grid grid-cols-3 gap-3">
              {marketplaces.map(marketplace => (
                <button
                  key={marketplace.id}
                  onClick={() => handleMarketplaceSelect(marketplace.id)}
                  className={`p-3 border rounded-lg text-center cursor-pointer transition-colors ${
                    selectedMarketplace === marketplace.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <i className={`${marketplace.icon} text-2xl ${marketplace.color} mb-1`}></i>
                  <p className="text-sm font-medium">{marketplace.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* URL Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL da Loja ou Produto *
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://exemplo.com/loja"
              className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">
              Cole o link da página principal da loja ou de um produto específico
            </p>
          </div>

          {/* Extraction Preview */}
          {extractionType === 'supplier' && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">
                <i className="ri-information-line mr-1"></i>
                Dados que serão extraídos:
              </h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Nome da empresa
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Informações de contato
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Localização
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Categorias de produtos
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Descrição da empresa
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Anos de experiência
                </div>
              </div>
            </div>
          )}

          {extractionType === 'products' && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">
                <i className="ri-information-line mr-1"></i>
                Dados que serão extraídos:
              </h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Nome dos produtos
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Preços e promoções
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Imagens de produtos
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Especificações técnicas
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Quantidade mínima
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-1"></i>
                  Categorias
                </div>
              </div>
            </div>
          )}

          {/* Warning */}
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start">
              <i className="ri-alert-line text-yellow-500 mr-2 mt-0.5"></i>
              <div>
                <h4 className="text-sm font-medium text-yellow-900 mb-1">Importante</h4>
                <p className="text-sm text-yellow-700">
                  A extração pode levar alguns minutos dependendo do tamanho da loja. 
                  Certifique-se de que a URL está correta e acessível.
                </p>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
                <div>
                  <h4 className="text-sm font-medium text-blue-900">Extraindo dados...</h4>
                  <p className="text-sm text-blue-700">
                    {extractionType === 'supplier' 
                      ? 'Analisando informações do fornecedor'
                      : 'Coletando produtos e especificações'
                    }
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleExtract}
              disabled={loading || !url}
            >
              {loading ? (
                <>
                  <i className="ri-loader-4-line animate-spin mr-2"></i>
                  Extraindo...
                </>
              ) : (
                <>
                  <i className="ri-download-line mr-2"></i>
                  Iniciar Extração
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}