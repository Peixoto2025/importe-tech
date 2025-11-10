'use client';

import { useState, useRef, useEffect } from 'react';
import Header from '../../components/Header';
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
  alibaba: boolean;
  ali1688: boolean;
  madeInChina: boolean;
  yiwugo: boolean;
  platforms: string[];
  sortBy: string;
  maxResults: number;
  limit: number;
}

export default function SourcingPage() {
  const [activeTab, setActiveTab] = useState('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchImage, setSearchImage] = useState<File | null>(null);
  const [searchImagePreview, setSearchImagePreview] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClientComponentClient();

  const [filters, setFilters] = useState<SearchFilters>({
    alibaba: true,
    ali1688: true,
    madeInChina: true,
    yiwugo: true,
    platforms: ['alibaba', '1688', 'made-in-china', 'yiwugo'],
    sortBy: 'relevance',
    maxResults: 20,
    limit: 20
  });

  const [requestForm, setRequestForm] = useState({
    quantity: '',
    targetPrice: '',
    comments: '',
    attachments: [] as File[],
    urgency: 'normal'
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
      // Validação de tamanho (máximo 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('Arquivo muito grande. Máximo 10MB.');
        return;
      }

      // Validação de tipo de arquivo
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas imagens (PNG, JPG, JPEG).');
        return;
      }

      setSearchImage(file);
      
      // Criar preview da imagem
      const reader = new FileReader();
      reader.onload = (e) => {
        setSearchImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Limpar busca por texto quando imagem é selecionada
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
      const searchPromises: Promise<Product[]>[] = [];

      // Função auxiliar para fazer requisições com tratamento de erro
      const makeRequest = async (url: string, options: RequestInit = {}): Promise<Product[]> => {
        try {
          console.log(`Making request to: ${url}`);
          
          const response = await fetch(url, {
            ...options,
            headers: {
              'Content-Type': 'application/json',
              ...options.headers
            }
          });

          console.log(`Response status for ${url}: ${response.status}`);

          if (!response.ok) {
            console.warn(`API ${url} returned ${response.status}, skipping...`);
            return [];
          }

          const contentType = response.headers.get('content-type');
          if (!contentType || !contentType.includes('application/json')) {
            console.warn(`Invalid content-type from ${url}, skipping...`);
            return [];
          }

          const text = await response.text();
          if (!text.trim()) {
            console.warn(`Empty response from ${url}, skipping...`);
            return [];
          }

          const data = JSON.parse(text);
          
          if (data.items && Array.isArray(data.items)) {
            console.log(`Successfully got ${data.items.length} items from ${url}`);
            return data.items;
          }

          console.warn(`No items array in response from ${url}`);
          return [];
        } catch (error) {
          console.error(`Error fetching from ${url}:`, error);
          return [];
        }
      };

      // Busca no Alibaba (apenas por texto)
      if (filters.platforms.includes('alibaba') && searchQuery.trim()) {
        const alibabaPromise = makeRequest(
          `/api/sourcing/alibaba?q=${encodeURIComponent(searchQuery)}&limit=${filters.limit}`
        ).then(items => items.map((item: any) => ({
          ...item,
          marketplace: 'Alibaba',
          platform: 'Alibaba',
          imageUrl: item.image || item.imageUrl,
          productUrl: item.url || item.productUrl
        })));
        searchPromises.push(alibabaPromise);
      }

      // Busca no 1688 (texto ou imagem)
      if (filters.platforms.includes('1688')) {
        if (searchImage) {
          // Busca por imagem no 1688
          const imagePromise = new Promise<Product[]>(async (resolve) => {
            try {
              const reader = new FileReader();
              reader.onload = async (e) => {
                try {
                  const base64 = e.target?.result as string;
                  const items = await makeRequest('/api/sourcing/1688-image', {
                    method: 'POST',
                    body: JSON.stringify({
                      imageUrl: base64,
                      limit: filters.limit
                    })
                  });
                  
                  const products1688 = items.map((item: any) => ({
                    ...item,
                    marketplace: '1688',
                    platform: '1688',
                    imageUrl: item.image || item.imageUrl,
                    productUrl: item.url || item.productUrl
                  }));
                  resolve(products1688);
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
          // Busca por texto no 1688
          const ali1688Promise = makeRequest(
            `/api/sourcing/1688?q=${encodeURIComponent(searchQuery)}&limit=${filters.limit}`
          ).then(items => items.map((item: any) => ({
            ...item,
            marketplace: '1688',
            platform: '1688',
            imageUrl: item.image || item.imageUrl,
            productUrl: item.url || item.productUrl
          })));
          searchPromises.push(ali1688Promise);
        }
      }

      // Busca no Made-in-China (apenas por texto)
      if (filters.platforms.includes('made-in-china') && searchQuery.trim()) {
        const madeInChinaPromise = makeRequest(
          `/api/sourcing/made-in-china?q=${encodeURIComponent(searchQuery)}&limit=${filters.limit}`
        ).then(items => items.map((item: any) => ({
          ...item,
          marketplace: 'Made-in-China',
          platform: 'Made-in-China',
          imageUrl: item.image || item.imageUrl,
          productUrl: item.url || item.productUrl
        })));
        searchPromises.push(madeInChinaPromise);
      }

      // Busca no Yiwugo (apenas por texto)
      if (filters.platforms.includes('yiwugo') && searchQuery.trim()) {
        const yiwugoPromise = makeRequest(
          `/api/sourcing/yiwugo?q=${encodeURIComponent(searchQuery)}&limit=${filters.limit}`
        ).then(items => items.map((item: any) => ({
          ...item,
          marketplace: 'Yiwugo',
          platform: 'Yiwugo',
          imageUrl: item.image || item.imageUrl,
          productUrl: item.url || item.productUrl
        })));
        searchPromises.push(yiwugoPromise);
      }

      // Aguarda todas as buscas
      if (searchPromises.length > 0) {
        console.log(`Executing ${searchPromises.length} search promises...`);
        const results = await Promise.all(searchPromises);

        results.forEach((marketplaceProducts, index) => {
          if (Array.isArray(marketplaceProducts)) {
            console.log(`Promise ${index} returned ${marketplaceProducts.length} products`);
            allProducts.push(...marketplaceProducts);
          } else {
            console.warn(`Promise ${index} did not return an array:`, marketplaceProducts);
          }
        });
      }

      console.log(`Total products found: ${allProducts.length}`);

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

      if (allProducts.length === 0) {
        console.warn('No products found from any marketplace');
      }
    } catch (error) {
      console.error('Search error:', error);
      alert('Erro ao buscar produtos. Tente novamente.');
    } finally {
      setIsSearching(false);
    }
  };

  const openRequestModal = (product: Product) => {
    setSelectedProduct(product);
    setShowRequestModal(true);
  };

  const submitRequest = async () => {
    if (!selectedProduct || !requestForm.quantity) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        alert('Você precisa estar logado para fazer uma solicitação');
        return;
      }

      const requestData = {
        user_id: user.id,
        product_name: selectedProduct.title,
        product_url: selectedProduct.url,
        platform: selectedProduct.platform,
        supplier_name: selectedProduct.supplier,
        quantity: parseInt(requestForm.quantity),
        target_price: requestForm.targetPrice ? parseFloat(requestForm.targetPrice) : null,
        comments: requestForm.comments,
        urgency: requestForm.urgency,
        status: 'pending',
        created_at: new Date().toISOString()
      };

      const { error } = await supabase.from('sourcing_requests').insert([requestData]);

      if (error) {
        console.error('Erro ao criar solicitação:', error);
        alert('Erro ao enviar solicitação. Tente novamente.');
        return;
      }

      alert('Solicitação enviada com sucesso! Nossa equipe entrará em contato em breve.');
      setShowRequestModal(false);
      setRequestForm({
        quantity: '',
        targetPrice: '',
        comments: '',
        attachments: [],
        urgency: 'normal'
      });
      setSelectedProduct(null);
    } catch (error) {
      console.error('Erro ao enviar solicitação:', error);
      alert('Erro ao enviar solicitação. Tente novamente.');
    }
  };

  // Manipular anexos
  const handleAttachmentUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setRequestForm(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  };

  const removeAttachment = (index: number) => {
    setRequestForm(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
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
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header da página */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Sourcing Global</h1>
          <p className="mt-2 text-gray-600">Encontre fornecedores e produtos nos principais marketplaces chineses</p>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('search')}
                className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === 'search'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <i className="ri-search-line mr-2"></i>
                Buscar Produtos
              </button>
              <button
                onClick={() => setActiveTab('suppliers')}
                className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === 'suppliers'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <i className="ri-building-line mr-2"></i>
                Fornecedores
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === 'requests'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <i className="ri-file-list-line mr-2"></i>
                Minhas Solicitações
              </button>
            </nav>
          </div>
        </div>

        {/* Conteúdo das tabs */}
        {activeTab === 'search' && (
          <div className="space-y-6">
            {/* Área de busca */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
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

              {/* Filtros avançados */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ordenar por
                  </label>
                  <select
                    value={filters.sortBy}
                    onChange={e => setFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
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
                            onClick={() => openRequestModal(product)}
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
          </div>
        )}

        {/* Modal de solicitação */}
        {showRequestModal && selectedProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">Solicitar Produto</h3>
                  <button onClick={() => setShowRequestModal(false)} className="text-gray-400 hover:text-gray-600">
                    <i className="ri-close-line text-xl"></i>
                  </button>
                </div>

                {/* Informações do produto */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <div className="flex space-x-4">
                    <img src={selectedProduct.imageUrl} alt={selectedProduct.title} className="w-20 h-20 object-cover rounded-lg" />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{selectedProduct.title}</h4>
                      <p className="text-sm text-gray-600">{selectedProduct.supplier}</p>
                      <p className="text-sm text-gray-600">{selectedProduct.location}</p>
                      <p className="text-lg font-bold text-green-600 mt-1">{selectedProduct.price}</p>
                    </div>
                  </div>
                </div>

                {/* Formulário */}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Quantidade Desejada *
                      </label>
                      <input
                        type="number"
                        value={requestForm.quantity}
                        onChange={e => setRequestForm(prev => ({ ...prev, quantity: e.target.value }))}
                        placeholder="Ex: 1000"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Preço-Alvo (USD) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={requestForm.targetPrice}
                        onChange={e => setRequestForm(prev => ({ ...prev, targetPrice: e.target.value }))}
                        placeholder="Ex: 85.00"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Comentários e Especificações
                    </label>
                    <textarea
                      value={requestForm.comments}
                      onChange={e => setRequestForm(prev => ({ ...prev, comments: e.target.value }))}
                      rows={4}
                      placeholder="Descreva especificações adicionais, requisitos de qualidade, prazo de entrega, etc."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Anexos (Opcional)
                    </label>
                    <input
                      type="file"
                      multiple
                      onChange={handleAttachmentUpload}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {requestForm.attachments.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {requestForm.attachments.map((file, index) => (
                          <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                            <span className="text-sm text-gray-700">{file.name}</span>
                            <button onClick={() => removeAttachment(index)} className="text-red-500 hover:text-red-700">
                              <i className="ri-close-line"></i>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Botões */}
                <div className="flex space-x-4 mt-6">
                  <button
                    onClick={() => setShowRequestModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 whitespace-nowrap"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={submitRequest}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
                  >
                    <i className="ri-send-plane-line mr-2"></i>
                    Enviar Solicitação
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
