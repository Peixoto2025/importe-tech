'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

interface Product {
  id: string;
  title: string;
  price: string;
  minOrder: string;
  supplier: string;
  location: string;
  rating: number;
  verified: boolean;
  image: string;
  url: string;
  marketplace?: string;
  imageUrl?: string;
  minPrice?: string;
  maxPrice?: string;
  moq?: string;
  platform?: string;
  productUrl?: string;
}

interface SearchFilters {
  platforms: string[];
  sortBy: string;
  limit: number;
}

export default function SourcingPublicoPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchImage, setSearchImage] = useState<File | null>(null);
  const [searchImagePreview, setSearchImagePreview] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClientComponentClient();

  const [filters, setFilters] = useState<SearchFilters>({
    platforms: ['alibaba', '1688', 'made-in-china', 'yiwugo'],
    sortBy: 'relevance',
    limit: 20
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleImageClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('Arquivo muito grande. Máximo 10MB.');
        return;
      }

      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas imagens (PNG, JPG, JPEG).');
        return;
      }

      setSearchImage(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setSearchImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      setSearchQuery('');
    }
  };

  const removeImage = () => {
    setSearchImage(null);
    setSearchImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const searchProducts = async () => {
    if (!searchQuery.trim() && !searchImage) {
      alert('Digite um produto ou faça upload de uma imagem para buscar.');
      return;
    }

    if (filters.platforms.length === 0) {
      alert('Selecione pelo menos um marketplace para buscar.');
      return;
    }

    setIsSearching(true);
    setSearchResults([]);

    try {
      const allProducts: Product[] = [];
      const searchPromises: Promise<any>[] = [];

      // Busca no Alibaba (apenas por texto)
      if (filters.platforms.includes('alibaba') && searchQuery.trim()) {
        const alibabaPromise = fetch(
          `/api/sourcing/alibaba?q=${encodeURIComponent(searchQuery)}&limit=${filters.limit}`
        )
          .then(async res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const contentType = res.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
              throw new Error('Invalid response format');
            }
            const text = await res.text();
            if (!text.trim()) throw new Error('Empty response');
            
            try {
              const data = JSON.parse(text);
              if (data.items && Array.isArray(data.items)) {
                return data.items.map((item: any) => ({
                  ...item,
                  marketplace: 'Alibaba',
                  platform: 'Alibaba',
                  imageUrl: item.image || item.imageUrl,
                  productUrl: item.url || item.productUrl
                }));
              }
              return [];
            } catch (parseError) {
              console.error('Alibaba JSON parse error:', parseError);
              return [];
            }
          })
          .catch(err => {
            console.error('Alibaba search error:', err);
            return [];
          });
        searchPromises.push(alibabaPromise);
      }

      // Busca no 1688 (texto ou imagem)
      if (filters.platforms.includes('1688')) {
        if (searchImage) {
          const imagePromise = new Promise<any[]>(async (resolve) => {
            try {
              const reader = new FileReader();
              reader.onload = async (e) => {
                try {
                  const base64 = e.target?.result as string;
                  const response = await fetch('/api/sourcing/1688-image', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      imageUrl: base64,
                      limit: filters.limit
                    })
                  });
                  
                  if (!response.ok) throw new Error(`HTTP ${response.status}`);
                  const contentType = response.headers.get('content-type');
                  if (!contentType || !contentType.includes('application/json')) {
                    throw new Error('Invalid response format');
                  }
                  const text = await response.text();
                  if (!text.trim()) throw new Error('Empty response');
                  
                  const data = JSON.parse(text);
                  if (data.items && Array.isArray(data.items)) {
                    const products1688 = data.items.map((item: any) => ({
                      ...item,
                      marketplace: '1688',
                      platform: '1688',
                      imageUrl: item.image || item.imageUrl,
                      productUrl: item.url || item.productUrl
                    }));
                    resolve(products1688);
                  } else {
                    resolve([]);
                  }
                } catch (err) {
                  console.error('1688 image search error:', err);
                  resolve([]);
                }
              };
              reader.onerror = () => {
                console.error('FileReader error');
                resolve([]);
              };
              reader.readAsDataURL(searchImage);
            } catch (err) {
              console.error('Image processing error:', err);
              resolve([]);
            }
          });
          searchPromises.push(imagePromise);
        } else if (searchQuery.trim()) {
          const ali1688Promise = fetch(
            `/api/sourcing/1688?q=${encodeURIComponent(searchQuery)}&limit=${filters.limit}`
          )
            .then(async res => {
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              const contentType = res.headers.get('content-type');
              if (!contentType || !contentType.includes('application/json')) {
                throw new Error('Invalid response format');
              }
              const text = await res.text();
              if (!text.trim()) throw new Error('Empty response');
              
              try {
                const data = JSON.parse(text);
                if (data.items && Array.isArray(data.items)) {
                  return data.items.map((item: any) => ({
                    ...item,
                    marketplace: '1688',
                    platform: '1688',
                    imageUrl: item.image || item.imageUrl,
                    productUrl: item.url || item.productUrl
                  }));
                }
                return [];
              } catch (parseError) {
                console.error('1688 JSON parse error:', parseError);
                return [];
              }
            })
            .catch(err => {
              console.error('1688 search error:', err);
              return [];
            });
          searchPromises.push(ali1688Promise);
        }
      }

      // Busca no Made-in-China (apenas por texto)
      if (filters.platforms.includes('made-in-china') && searchQuery.trim()) {
        const madeInChinaPromise = fetch(
          `/api/sourcing/made-in-china?q=${encodeURIComponent(searchQuery)}&limit=${filters.limit}`
        )
          .then(async res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const contentType = res.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
              throw new Error('Invalid response format');
            }
            const text = await res.text();
            if (!text.trim()) throw new Error('Empty response');
            
            try {
              const data = JSON.parse(text);
              if (data.items && Array.isArray(data.items)) {
                return data.items.map((item: any) => ({
                  ...item,
                  marketplace: 'Made-in-China',
                  platform: 'Made-in-China',
                  imageUrl: item.image || item.imageUrl,
                  productUrl: item.url || item.productUrl
                }));
              }
              return [];
            } catch (parseError) {
              console.error('Made-in-China JSON parse error:', parseError);
              return [];
            }
          })
          .catch(err => {
            console.error('Made-in-China search error:', err);
            return [];
          });
        searchPromises.push(madeInChinaPromise);
      }

      // Busca no Yiwugo (apenas por texto)
      if (filters.platforms.includes('yiwugo') && searchQuery.trim()) {
        const yiwugoPromise = fetch(
          `/api/sourcing/yiwugo?q=${encodeURIComponent(searchQuery)}&limit=${filters.limit}`
        )
          .then(async res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const contentType = res.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
              throw new Error('Invalid response format');
            }
            const text = await res.text();
            if (!text.trim()) throw new Error('Empty response');
            
            try {
              const data = JSON.parse(text);
              if (data.items && Array.isArray(data.items)) {
                return data.items.map((item: any) => ({
                  ...item,
                  marketplace: 'Yiwugo',
                  platform: 'Yiwugo',
                  imageUrl: item.image || item.imageUrl,
                  productUrl: item.url || item.productUrl
                }));
              }
              return [];
            } catch (parseError) {
              console.error('Yiwugo JSON parse error:', parseError);
              return [];
            }
          })
          .catch(err => {
            console.error('Yiwugo search error:', err);
            return [];
          });
        searchPromises.push(yiwugoPromise);
      }

      if (searchPromises.length > 0) {
        const results = await Promise.all(searchPromises);
        results.forEach(marketplaceProducts => {
          if (Array.isArray(marketplaceProducts)) {
            allProducts.push(...marketplaceProducts);
          }
        });
      }

      // Ordena os resultados
      if (filters.sortBy === 'price_low') {
        allProducts.sort((a, b) => {
          const priceA = parseFloat(a.price.replace(/[^0-9.]/g, ''));
          const priceB = parseFloat(b.price.replace(/[^0-9.]/g, ''));
          return priceA - priceB;
        });
      } else if (filters.sortBy === 'price_high') {
        allProducts.sort((a, b) => {
          const priceA = parseFloat(a.price.replace(/[^0-9.]/g, ''));
          const priceB = parseFloat(b.price.replace(/[^0-9.]/g, ''));
          return priceB - priceA;
        });
      } else if (filters.sortBy === 'rating') {
        allProducts.sort((a, b) => b.rating - a.rating);
      }

      setSearchResults(allProducts);
    } catch (error) {
      console.error('Search error:', error);
      alert('Erro ao buscar produtos. Tente novamente.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSolicitarClick = (product: Product) => {
    setSelectedProduct(product);
    setShowLoginModal(true);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Público */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center">
              <img
                src="https://static.readdy.ai/image/78b629e0819c2fa5ead857f8021c8c90/a134efa4508d2664a10ea0cb83548f83.png"
                alt="Importe Tech"
                className="h-12 w-auto object-contain"
              />
            </Link>
            <nav className="hidden md:flex space-x-8">
              <Link href="/" className="text-gray-700 hover:text-blue-600 transition-colors">
                Início
              </Link>
              <Link href="/calculadora-viabilidade" className="text-gray-700 hover:text-blue-600 transition-colors">
                Calculadora
              </Link>
              <Link href="/sourcing-publico" className="text-blue-600 font-medium">
                Sourcing
              </Link>
            </nav>
            <div className="flex items-center space-x-4">
              <Link
                href="/auth/login"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors whitespace-nowrap"
              >
                Entrar
              </Link>
              <Link
                href="/auth/signup"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Criar Conta
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Sourcing Global de Produtos
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Encontre fornecedores e produtos nos principais marketplaces chineses. 
            Busque por texto ou imagem e descubra milhares de oportunidades.
          </p>
          <div className="mt-6 flex justify-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center">
              <i className="ri-search-line mr-2 text-blue-600"></i>
              Busca gratuita
            </div>
            <div className="flex items-center">
              <i className="ri-image-line mr-2 text-green-600"></i>
              Busca por imagem
            </div>
            <div className="flex items-center">
              <i className="ri-global-line mr-2 text-purple-600"></i>
              4 Marketplaces
            </div>
          </div>
        </div>

        {/* Área de busca */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Buscar Produtos</h2>

          {/* Seleção de plataformas */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Marketplaces Chineses
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { id: 'alibaba', name: 'Alibaba.com', flag: '🇨🇳', desc: 'B2B Global' },
                { id: '1688', name: '1688.com', flag: '🏭', desc: 'Fábrica Direta' },
                { id: 'made-in-china', name: 'Made-in-China', flag: '🔧', desc: 'Industrial' },
                { id: 'yiwugo', name: 'Yiwugo.com', flag: '🛍️', desc: 'Yiwu Market' }
              ].map(platform => (
                <label key={platform.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.platforms.includes(platform.id)}
                    onChange={e => {
                      if (e.target.checked) {
                        setFilters(prev => ({
                          ...prev,
                          platforms: [...prev.platforms, platform.id]
                        }));
                      } else {
                        setFilters(prev => ({
                          ...prev,
                          platforms: prev.platforms.filter(p => p !== platform.id)
                        }));
                      }
                    }}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{platform.flag}</span>
                      <span className="font-medium text-gray-900">{platform.name}</span>
                    </div>
                    <span className="text-xs text-gray-500">{platform.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Busca por texto */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Buscar por Produto
            </label>
            <div className="flex space-x-4">
              <div className="flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Digite o nome do produto (ex: smartphone, machinery, clothing)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={e => e.key === 'Enter' && searchProducts()}
                  disabled={!!searchImage}
                />
                {searchImage && (
                  <p className="text-sm text-gray-500 mt-1">
                    Busca por texto desabilitada quando imagem está selecionada
                  </p>
                )}
              </div>
              <button
                onClick={searchProducts}
                disabled={isSearching || (!searchQuery.trim() && !searchImage)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isSearching ? (
                  <>
                    <i className="ri-loader-4-line animate-spin mr-2"></i>
                    Buscando...
                  </>
                ) : (
                  <>
                    <i className="ri-search-line mr-2"></i>
                    Buscar Produtos
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Busca por imagem */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Buscar por Imagem
            </label>
            <div className="flex space-x-4">
              <div className="flex-1">
                {!searchImagePreview ? (
                  <div
                    onClick={handleImageClick}
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="space-y-3 text-center">
                      <i className="ri-upload-cloud-line text-4xl text-gray-400"></i>
                      <div>
                        <p className="text-lg font-medium text-gray-700">Clique para fazer upload de uma imagem</p>
                        <p className="text-sm text-gray-500">PNG, JPG até 10MB</p>
                      </div>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <img 
                      src={searchImagePreview} 
                      alt="Preview da imagem para busca" 
                      className="w-full h-32 object-cover rounded-lg border-2 border-blue-300" 
                    />
                    <button
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      title="Remover imagem"
                    >
                      <i className="ri-close-line text-sm"></i>
                    </button>
                    <div className="absolute bottom-2 left-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-xs">
                      {searchImage?.name}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-2 space-y-1">
              <p className="text-sm text-gray-500">
                <i className="ri-information-line mr-1"></i>
                Especialmente útil para busca no 1688.com - encontre produtos similares usando uma imagem
              </p>
              {searchImage && (
                <p className="text-sm text-blue-600">
                  <i className="ri-check-line mr-1"></i>
                  Imagem carregada! A busca será feita apenas no 1688.com usando busca visual
                </p>
              )}
            </div>
          </div>

          {/* Filtros */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordenar por
              </label>
              <select
                value={filters.sortBy}
                onChange={e => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="relevance">Relevância</option>
                <option value="price_low">Menor Preço</option>
                <option value="price_high">Maior Preço</option>
                <option value="rating">Melhor Avaliação</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resultados por página
              </label>
              <select
                value={filters.limit}
                onChange={e => setFilters(prev => ({ ...prev, limit: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={10}>10 produtos</option>
                <option value={20}>20 produtos</option>
                <option value={50}>50 produtos</option>
              </select>
            </div>
          </div>
        </div>

        {/* Resultados da busca */}
        {searchResults.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Resultados da Busca ({searchResults.length} produtos encontrados)
              {searchImage && (
                <span className="ml-2 text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  <i className="ri-image-line mr-1"></i>
                  Busca por Imagem
                </span>
              )}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map(product => (
                <div key={product.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="aspect-square mb-4">
                    <img src={product.imageUrl} alt={product.title} className="w-full h-full object-cover rounded-lg" />
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-900 line-clamp-2">{product.title}</h4>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-lg font-bold text-green-600">{product.price}</span>
                        {product.minPrice && product.maxPrice && (
                          <span className="text-sm text-gray-500 ml-2">
                            ({product.minPrice} - {product.maxPrice})
                          </span>
                        )}
                      </div>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                        {product.platform}
                      </span>
                    </div>

                    <div className="text-sm text-gray-600">
                      <p>MOQ: {product.moq}</p>
                      <p className="flex items-center">
                        {product.supplier}
                        {product.verified && <i className="ri-verified-badge-fill text-blue-500 ml-1"></i>}
                      </p>
                      <p>{product.location}</p>
                      <div className="flex items-center">
                        <span className="text-yellow-500">★</span>
                        <span className="ml-1">{product.rating}</span>
                      </div>
                    </div>

                    <div className="flex space-x-2 pt-2">
                      <button
                        onClick={() => handleSolicitarClick(product)}
                        className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm whitespace-nowrap"
                      >
                        <i className="ri-shopping-cart-line mr-1"></i>
                        Solicitar
                      </button>
                      <a
                        href={product.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
                      >
                        <i className="ri-external-link-line"></i>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Estado vazio */}
        {!isSearching && searchResults.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
            <i className="ri-search-line text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Busque produtos nos marketplaces chineses</h3>
            <p className="text-gray-600 mb-4">Digite o nome do produto ou faça upload de uma imagem para encontrar fornecedores</p>
            <div className="flex justify-center space-x-4 text-sm text-gray-500">
              <div className="flex items-center">
                <i className="ri-keyboard-line mr-1"></i>
                Busca por texto
              </div>
              <div className="flex items-center">
                <i className="ri-image-line mr-1"></i>
                Busca por imagem (1688)
              </div>
            </div>
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-center text-white">
          <h3 className="text-2xl font-bold mb-4">Encontrou o produto ideal?</h3>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Crie sua conta para fazer solicitações de cotação, gerenciar fornecedores e acompanhar seus pedidos com nossa equipe especializada.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              href="/auth/signup"
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors whitespace-nowrap"
            >
              Criar Conta Gratuita
            </Link>
            <Link
              href="/auth/login"
              className="border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors whitespace-nowrap"
            >
              Já tenho conta
            </Link>
          </div>
        </div>
      </div>

      {/* Modal de Login */}
      {showLoginModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">Criar Conta para Solicitar</h3>
                <button onClick={() => setShowLoginModal(false)} className="text-gray-400 hover:text-gray-600">
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex space-x-3">
                  <img src={selectedProduct.imageUrl} alt={selectedProduct.title} className="w-16 h-16 object-cover rounded-lg" />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm">{selectedProduct.title}</h4>
                    <p className="text-sm text-gray-600">{selectedProduct.supplier}</p>
                    <p className="text-lg font-bold text-green-600">{selectedProduct.price}</p>
                  </div>
                </div>
              </div>

              <div className="text-center mb-6">
                <i className="ri-lock-line text-4xl text-blue-600 mb-3"></i>
                <p className="text-gray-600 mb-4">
                  Para fazer solicitações de cotação e acompanhar seus pedidos, você precisa criar uma conta gratuita.
                </p>
                <div className="space-y-2 text-sm text-gray-500">
                  <div className="flex items-center justify-center">
                    <i className="ri-check-line text-green-500 mr-2"></i>
                    Solicitações ilimitadas
                  </div>
                  <div className="flex items-center justify-center">
                    <i className="ri-check-line text-green-500 mr-2"></i>
                    Acompanhamento de pedidos
                  </div>
                  <div className="flex items-center justify-center">
                    <i className="ri-check-line text-green-500 mr-2"></i>
                    Suporte especializado
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Link
                  href="/auth/signup"
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-center block whitespace-nowrap"
                >
                  Criar Conta Gratuita
                </Link>
                <Link
                  href="/auth/login"
                  className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors text-center block whitespace-nowrap"
                >
                  Já tenho conta
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}