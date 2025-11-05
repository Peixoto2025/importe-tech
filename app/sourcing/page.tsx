'use client';

import { useState, useRef, useEffect } from 'react';
import Header from '../../components/Header';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Link from 'next/link';
import { SourcingService, DatabaseProduct, SearchFilters } from '../../lib/supabase-client';
import MetabuscaAPI from '../../lib/metabusca-api';
import { supabase } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';

type TabType = 'search' | 'request' | 'orders';

interface Order {
  id: string;
  title: string;
  status: string;
  total_amount?: number;
  created_at: string;
  quantity?: number;
}

interface ProductItem {
  id: string;
  title: string;
  description: string;
  quantity: string;
  target_price: string;
  supplier_url: string;
  comments: string;
}

export default function SourcingPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('search');
  const [activeSearchType, setActiveSearchType] = useState<'text' | 'image'>('text');
  const [textQuery, setTextQuery] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [addedToOrderMessage, setAddedToOrderMessage] = useState<string | null>(null);
  const [usdToBrlRate, setUsdToBrlRate] = useState<number>(5.85);
  const [searchProgress, setSearchProgress] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  
  // Request form states - Multiple products support
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [requestTitle, setRequestTitle] = useState('');
  const [requestComments, setRequestComments] = useState('');
  
  // Multiple products state
  const [products, setProducts] = useState<ProductItem[]>([{
    id: '1',
    title: '',
    description: '',
    quantity: '',
    target_price: '',
    supplier_url: '',
    comments: ''
  }]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [filters, setFilters] = useState<SearchFilters>({
    sources: ['1688', 'alibaba', 'madeinchina', 'yiwugo'],
    priceRange: [0, 1000],
    category: '',
    minMoq: 0,
    maxMoq: 10000,
    sortBy: 'relevance'
  });

  // Load orders when orders tab is active
  useEffect(() => {
    if (activeTab === 'orders') {
      // Redirect to sourcing requests page for real-time tracking
      router.push('/sourcing/requests');
    }
  }, [activeTab, router]);

  // Buscar cotação do dólar real
  useEffect(() => {
    fetchExchangeRate();
  }, []);

  const fetchExchangeRate = async () => {
    try {
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
      const data = await response.json();
      const rate = data.rates?.BRL || 5.85;
      setUsdToBrlRate(rate);
    } catch (error) {
      console.error('Erro ao buscar cotação:', error);
      setUsdToBrlRate(5.85);
    }
  };

  const executeSearch = () => {
    if (activeSearchType === 'text' && textQuery.trim()) {
      handleSearch();
    } else if (activeSearchType === 'image' && selectedImage) {
      handleSearch();
    } else {
      alert('Digite um termo de busca ou selecione uma imagem');
    }
  };

  const handleSearch = async () => {
    if (activeSearchType === 'text' && !textQuery.trim()) {
      alert('Digite um termo para buscar');
      return;
    }

    if (activeSearchType === 'image' && !selectedImage) {
      alert('Selecione uma imagem para buscar');
      return;
    }

    if (filters.sources.length === 0) {
      alert('Selecione pelo menos uma fonte de busca');
      return;
    }

    setIsSearching(true);
    setSearchResults([]);
    setSearchProgress('Conectando aos marketplaces...');
    
    try {
      if (activeSearchType === 'text') {
        setSearchProgress(`Buscando "${textQuery}" em ${filters.sources.join(', ')}...`);
        
        const { results } = await MetabuscaAPI.searchProducts(textQuery, {
          sources: filters.sources,
          searchType: 'text'
        });

        setSearchProgress('Processando resultados...');
        
        let filteredResults = results;
        
        if (filters.priceRange[0] > 0 || filters.priceRange[1] < 1000) {
          filteredResults = filteredResults.filter(product => 
            product.price.min >= filters.priceRange[0] && 
            product.price.max <= filters.priceRange[1]
          );
        }
        
        if (filters.category) {
          filteredResults = filteredResults.filter(product => 
            product.category.toLowerCase().includes(filters.category.toLowerCase())
          );
        }
        
        if (filters.minMoq > 0) {
          filteredResults = filteredResults.filter(product => product.moq >= filters.minMoq);
        }
        
        if (filters.maxMoq < 10000) {
          filteredResults = filteredResults.filter(product => product.moq <= filters.maxMoq);
        }

        switch (filters.sortBy) {
          case 'price_asc':
            filteredResults.sort((a, b) => a.price.min - b.price.min);
            break;
          case 'price_desc':
            filteredResults.sort((a, b) => b.price.max - a.price.max);
            break;
          case 'rating':
            filteredResults.sort((a, b) => parseFloat(b.supplier.rating) - parseFloat(a.supplier.rating));
            break;
          case 'moq':
            filteredResults.sort((a, b) => a.moq - b.moq);
            break;
          default:
            break;
        }

        setSearchResults(filteredResults);
        
      } else {
        setSearchProgress('Analisando imagem e buscando produtos similares...');
        
        const { results } = await MetabuscaAPI.searchByImage(selectedImage!, filters.sources);
        setSearchResults(results);
      }

      setSearchProgress('');
      
    } catch (error) {
      console.error('Erro na busca:', error);
      alert('Erro ao realizar busca. Verifique sua conexão e tente novamente.');
      setSearchProgress('');
    } finally {
      setIsSearching(false);
    }
  };

  const addProduct = () => {
    const newProduct: ProductItem = {
      id: Date.now().toString(),
      title: '',
      description: '',
      quantity: '',
      target_price: '',
      supplier_url: '',
      comments: ''
    };
    setProducts([...products, newProduct]);
  };

  const removeProduct = (id: string) => {
    if (products.length > 1) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const updateProduct = (id: string, field: keyof ProductItem, value: string) => {
    setProducts(products.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const isFormValid = requestTitle.trim() && products.every(p => 
    p.title.trim() && p.description.trim() && p.quantity.trim()
  );

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const newFiles = Array.from(e.dataTransfer.files).filter(file => 
        file.size <= 10 * 1024 * 1024
      );
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).filter(file => 
        file.size <= 10 * 1024 * 1024
      );
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;
    
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Você precisa estar logado para criar uma solicitação');
        setLoading(false);
        return;
      }

      console.log('Creating request for user:', user.id);
      console.log('Request data:', {
        title: requestTitle,
        products: products.length,
        files: files.length
      });

      // Calculate total estimated value
      const totalEstimatedValue = products.reduce((sum, product) => {
        const price = parseFloat(product.target_price) || 0;
        const qty = parseInt(product.quantity) || 0;
        return sum + (price * qty);
      }, 0);

      // Create main request - Using correct column names
      const requestData = {
        created_by: user.id,
        title: requestTitle.trim(),
        description: requestComments?.trim() || `Solicitação com ${products.length} produto(s)`,
        quantity: products.reduce((sum, p) => sum + (parseInt(p.quantity) || 0), 0),
        target_price_usd: totalEstimatedValue > 0 ? totalEstimatedValue : null,
        status: 'pending',
        created_at: new Date().toISOString()
      };

      console.log('Inserting request data:', requestData);

      const { data: requestResult, error: requestError } = await supabase
        .from('sourcing_requests')
        .insert(requestData)
        .select('*')
        .single();

      if (requestError) {
        console.error('Error creating request:', requestError);
        throw new Error(`Falha ao criar solicitação: ${requestError.message}`);
      }

      if (!requestResult) {
        throw new Error('Solicitação criada mas dados não foram retornados');
      }

      console.log('Request created successfully:', requestResult);

      // Create RFQ for tracking with RFQ system - with better error handling
      try {
        const rfqData = {
          user_id: user.id,
          title: requestTitle.trim(),
          description: requestComments?.trim() || `Solicitação de sourcing com ${products.length} produto(s)`,
          status: 'draft',
          total_suppliers: 0,
          created_at: new Date().toISOString()
        };

        console.log('Creating RFQ:', rfqData);

        const { data: rfqResult, error: rfqError } = await supabase
          .from('rfqs')
          .insert(rfqData)
          .select('*')
          .single();

        if (rfqError) {
          console.error('Error creating RFQ:', rfqError);
        } else if (rfqResult) {
          console.log('RFQ created successfully:', rfqResult);

          // Create individual product items with better validation
          const rfqItemsPromises = products.map(async (product) => {
            const itemData = {
              rfq_id: rfqResult.id,
              product_name: product.title.trim(),
              description: product.description.trim(),
              quantity: Math.max(1, parseInt(product.quantity) || 1),
              target_price_usd: parseFloat(product.target_price) > 0 ? parseFloat(product.target_price) : null,
              supplier_url: product.supplier_url?.trim() || null,
              comments: product.comments?.trim() || null
            };

            console.log('Creating RFQ item:', itemData);

            const { error: itemError } = await supabase
              .from('rfq_items')
              .insert(itemData);

            if (itemError) {
              console.error('Error creating RFQ item:', itemError);
              return { success: false, error: itemError };
            }
            return { success: true };
          });

          await Promise.all(rfqItemsPromises);
        }
      } catch (rfqError) {
        console.error('RFQ creation failed:', rfqError);
        // Continue without RFQ - main request was successful
      }

      // Upload files if any - with better error handling
      if (files.length > 0) {
        console.log('Uploading files:', files.length);
        
        const uploadPromises = files.map(async (file, index) => {
          try {
            const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
            const fileName = `${requestResult.id}/${Date.now()}-${index}-${sanitizedFileName}`;
            
            const { data: uploadData, error: uploadError } = await supabase.storage
              .from('sourcing_attachments')
              .upload(fileName, file, {
                cacheControl: '3600',
                upsert: false
              });
            
            if (uploadError) {
              console.error('File upload error:', uploadError);
              return { success: false, error: uploadError };
            }

            if (uploadData) {
              const { data: urlData } = supabase.storage
                .from('sourcing_attachments')
                .getPublicUrl(fileName);
              
              const { error: attachmentError } = await supabase
                .from('sourcing_attachment')
                .insert({
                  request_id: requestResult.id,
                  file_url: urlData.publicUrl,
                  mime: file.type,
                  file_name: file.name,
                  file_size: file.size
                });
              
              if (attachmentError) {
                console.error('Attachment record error:', attachmentError);
                return { success: false, error: attachmentError };
              }
              
              console.log('File uploaded successfully:', fileName);
              return { success: true };
            }
          } catch (fileError) {
            console.error('File processing error:', fileError);
            return { success: false, error: fileError };
          }
        });

        await Promise.all(uploadPromises);
      }

      // Reset form
      setRequestTitle('');
      setRequestComments('');
      setProducts([{
        id: '1',
        title: '',
        description: '',
        quantity: '',
        target_price: '',
        supplier_url: '',
        comments: ''
      }]);
      setFiles([]);

      alert('Solicitação criada com sucesso!');
      // Redirect to tracking page
      router.push('/sourcing/requests');
      
    } catch (error) {
      console.error('Erro detalhado ao criar solicitação:', error);
      
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Erro inesperado ao criar solicitação. Tente novamente.';
      
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem.');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        alert('O arquivo deve ter no máximo 10MB.');
        return;
      }

      setSelectedImage(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'in_progress': return 'Em Andamento';
      case 'completed': return 'Concluído';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            <i className="ri-global-line mr-3"></i>
            Central de Sourcing
          </h1>
          <p className="text-gray-600">
            Busque produtos, crie solicitações e gerencie seus pedidos em uma única plataforma
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
            <button
              onClick={() => setActiveTab('search')}
              className={`px-6 py-3 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'search'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-search-line mr-2"></i>
              Buscar Produtos
            </button>
            <button
              onClick={() => setActiveTab('request')}
              className={`px-6 py-3 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'request'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-add-circle-line mr-2"></i>
              Nova Solicitação
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-6 py-3 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'orders'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-file-list-line mr-2"></i>
              Minhas Solicitações
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'search' && (
          <div className="space-y-8">
            {/* Search Interface */}
            <Card>
              {/* Search Type Tabs */}
              <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
                <button
                  onClick={() => setActiveSearchType('text')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                    activeSearchType === 'text'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <i className="ri-text text-lg mr-2"></i>
                  Busca por Texto
                </button>
                <button
                  onClick={() => setActiveSearchType('image')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                    activeSearchType === 'image'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <i className="ri-image-line text-lg mr-2"></i>
                  Busca por Imagem
                </button>
              </div>

              {/* Text Search */}
              {activeSearchType === 'text' && (
                <div className="space-y-4">
                  <div className="relative">
                    <i className="ri-search-line absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl"></i>
                    <input
                      type="text"
                      value={textQuery}
                      onChange={(e) => setTextQuery(e.target.value)}
                      placeholder="Digite o que você procura (ex: smartphone, fone bluetooth, camiseta...)"
                      className="w-full pl-12 pr-16 py-4 text-lg border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      onKeyPress={(e) => e.key === 'Enter' && executeSearch()}
                    />
                    <button
                      onClick={executeSearch}
                      disabled={isSearching || !textQuery.trim()}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {isSearching ? (
                        <>
                          <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                          Buscando...
                        </>
                      ) : (
                        <>
                          <i className="ri-search-line mr-2"></i>
                          Buscar
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Image Search */}
              {activeSearchType === 'image' && (
                <div className="space-y-4">
                  {!selectedImage ? (
                    <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                      <div className="space-y-3">
                        <i className="ri-upload-cloud-line text-4xl text-gray-400"></i>
                        <div>
                          <p className="text-lg font-medium text-gray-700">Clique para fazer upload de uma imagem</p>
                          <p className="text-sm text-gray-500">PNG, JPG até 10MB</p>
                        </div>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                      />
                    </label>
                  ) : (
                    <div className="relative">
                      <div className="flex items-center space-x-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                        {imagePreview && (
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-green-800">Imagem selecionada</p>
                          <p className="text-sm text-green-600">
                            {selectedImage.name} ({(selectedImage.size / 1024 / 1024).toFixed(2)} MB)
                          </p>
                        </div>
                        <button
                          onClick={removeImage}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <i className="ri-close-line text-xl"></i>
                        </button>
                      </div>
                      
                      <div className="mt-4 flex justify-between items-center">
                        <label className="cursor-pointer">
                          <Button variant="outline" size="sm">
                            <i className="ri-image-edit-line mr-2"></i>
                            Trocar Imagem
                          </Button>
                          <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={handleImageUpload}
                          />
                        </label>
                        
                        <button
                          onClick={executeSearch}
                          disabled={isSearching}
                          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          {isSearching ? (
                            <>
                              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                              Buscando...
                            </>
                          ) : (
                            <>
                              <i className="ri-search-line mr-2"></i>
                              Buscar por Imagem
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Source Selection */}
              <div className="mt-6">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Marketplaces para Busca</h3>
                <div className="flex flex-wrap gap-3">
                  {[
                    { id: '1688', name: '1688.com', color: 'border-red-200 text-red-700', description: 'Fábrica chinesa direta' },
                    { id: 'alibaba', name: 'Alibaba', color: 'border-orange-200 text-orange-700', description: 'B2B Global' },
                    { id: 'madeinchina', name: 'Made-in-China', color: 'border-blue-200 text-blue-700', description: 'Produtos industriais' },
                    { id: 'yiwugo', name: 'Yiwugo', color: 'border-green-200 text-green-700', description: 'Mercado de Yiwu' }
                  ].map((source) => (
                    <label key={source.id} className="flex items-center cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={filters.sources.includes(source.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFilters(prev => ({
                              ...prev,
                              sources: [...prev.sources, source.id]
                            }));
                          } else {
                            setFilters(prev => ({
                              ...prev,
                              sources: prev.sources.filter(s => s !== source.id)
                            }));
                          }
                        }}
                        className="mr-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div className={`px-3 py-2 text-sm border rounded-lg transition-all group-hover:shadow-sm ${source.color}`}>
                        <div className="font-medium">{source.name}</div>
                        <div className="text-xs opacity-75">{source.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Search Progress */}
              {searchProgress && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center">
                    <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full mr-3"></div>
                    <span className="text-blue-700 text-sm font-medium">{searchProgress}</span>
                  </div>
                </div>
              )}
            </Card>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Produtos Encontrados ({searchResults.length})
                  </h2>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">
                      USD/BRL: R$ {usdToBrlRate.toFixed(2)} • 🔄 Tempo Real
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {searchResults.slice(0, 12).map((product, index) => (
                    <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="relative">
                        <img
                          src={product.images?.[0] || '/placeholder-product.jpg'}
                          alt={product.title}
                          className="w-full h-48 object-cover object-top"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                            {product.source}
                          </span>
                        </div>
                        <div className="absolute bottom-3 right-3">
                          <div className="bg-black bg-opacity-70 text-white px-1 py-1 rounded text-xs">
                            🔄 Tempo Real
                          </div>
                        </div>
                      </div>

                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                          {product.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {product.description}
                        </p>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className="text-lg font-bold text-blue-600">
                                  ${product.price?.min?.toFixed(2) || '0.00'} - ${product.price?.max?.toFixed(2) || '0.00'}
                                </span>
                              </div>
                              <div className="text-sm font-semibold text-green-600">
                                Est. Brasil: R$ {((product.price?.min || 0) * usdToBrlRate * 2.5).toFixed(2)} - R$ {((product.price?.max || 0) * usdToBrlRate * 2.5).toFixed(2)}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 text-sm">
                            <span className="text-gray-600 font-medium">{product.supplier?.name || 'N/A'}</span>
                            <div className="flex items-center">
                              <i className="ri-star-fill text-yellow-500 mr-1"></i>
                              <span className="text-gray-700">{product.supplier?.rating || 'N/A'}</span>
                            </div>
                          </div>

                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              onClick={() => {
                                // Add product data to form
                                const firstEmptyProduct = products.find(p => !p.title.trim());
                                if (firstEmptyProduct) {
                                  updateProduct(firstEmptyProduct.id, 'title', product.title);
                                  updateProduct(firstEmptyProduct.id, 'description', product.description);
                                  updateProduct(firstEmptyProduct.id, 'supplier_url', product.sourceUrl || '');
                                } else {
                                  const newProduct: ProductItem = {
                                    id: Date.now().toString(),
                                    title: product.title,
                                    description: product.description,
                                    quantity: '',
                                    target_price: '',
                                    supplier_url: product.sourceUrl || '',
                                    comments: ''
                                  };
                                  setProducts([...products, newProduct]);
                                }
                                setActiveTab('request');
                              }}
                              className="flex-1"
                            >
                              <i className="ri-add-circle-line mr-1"></i>
                              Solicitar
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(product.sourceUrl, '_blank')}
                            >
                              <i className="ri-external-link-line"></i>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Empty Search State */}
            {searchResults.length === 0 && !isSearching && (
              <Card className="text-center py-16">
                <i className="ri-search-2-line text-6xl text-gray-300 mb-4"></i>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Pronto para buscar produtos em tempo real?
                </h3>
                <p className="text-gray-600 mb-6">
                  Dados reais e atualizados direto dos marketplaces chineses
                </p>
              </Card>
            )}
          </div>
        )}

        {/* Request Form Tab */}
        {activeTab === 'request' && (
          <Card>
            <div className="p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Nova Solicitação de Sourcing</h2>
                <p className="text-gray-600">
                  Preencha os detalhes dos produtos que você está procurando
                </p>
              </div>

              <form onSubmit={onSubmit} className="space-y-6">
                {/* Request General Info */}
                <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="text-lg font-semibold text-blue-900">
                    <i className="ri-file-text-line mr-2"></i>
                    Informações Gerais da Solicitação
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Título da solicitação *
                    </label>
                    <input
                      type="text"
                      value={requestTitle}
                      onChange={(e) => setRequestTitle(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Componentes eletrônicos para linha de produção"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Comentários gerais
                    </label>
                    <textarea
                      value={requestComments}
                      onChange={(e) => setRequestComments(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      placeholder="Informações adicionais sobre a solicitação, urgência, preferências gerais..."
                    />
                  </div>
                </div>

                {/* Products Section */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">
                      <i className="ri-shopping-bag-line mr-2"></i>
                      Produtos Solicitados ({products.length})
                    </h3>
                    <Button
                      type="button"
                      onClick={addProduct}
                      variant="outline"
                      size="sm"
                    >
                      <i className="ri-add-line mr-2"></i>
                      Adicionar Produto
                    </Button>
                  </div>

                  {products.map((product, index) => (
                    <div key={product.id} className="border border-gray-200 rounded-lg p-6 bg-white relative">
                      {products.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeProduct(product.id)}
                          className="absolute top-4 right-4 text-red-500 hover:text-red-700 p-1"
                        >
                          <i className="ri-close-line text-xl"></i>
                        </button>
                      )}

                      <div className="mb-4">
                        <h4 className="text-md font-semibold text-gray-800 flex items-center">
                          <span className="w-6 h-6 bg-blue-600 text-white rounded-full text-xs flex items-center justify-center mr-2">
                            {index + 1}
                          </span>
                          Produto {index + 1}
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Product Info */}
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Nome do produto *
                            </label>
                            <input
                              type="text"
                              value={product.title}
                              onChange={(e) => updateProduct(product.id, 'title', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Ex: Parafusos de aço inoxidável M8"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Descrição detalhada *
                            </label>
                            <textarea
                              value={product.description}
                              onChange={(e) => updateProduct(product.id, 'description', e.target.value)}
                              rows={3}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                              placeholder="Especificações técnicas, materiais, certificações..."
                              required
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Quantidade *
                              </label>
                              <input
                                type="number"
                                value={product.quantity}
                                onChange={(e) => updateProduct(product.id, 'quantity', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="1000"
                                min="1"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Preço-alvo (USD)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                value={product.target_price}
                                onChange={(e) => updateProduct(product.id, 'target_price', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="25.50"
                                min="0"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Additional Info */}
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Link do fornecedor (opcional)
                            </label>
                            <input
                              type="url"
                              value={product.supplier_url}
                              onChange={(e) => updateProduct(product.id, 'supplier_url', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="https://exemplo.com/produto"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Comentários específicos
                            </label>
                            <textarea
                              value={product.comments}
                              onChange={(e) => updateProduct(product.id, 'comments', e.target.value)}
                              rows={3}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                              placeholder="Observações específicas para este produto..."
                            />
                          </div>

                          {/* Product Summary */}
                          {product.quantity && product.target_price && (
                            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                              <p className="text-sm text-green-700">
                                <i className="ri-calculator-line mr-1"></i>
                                Valor estimado: <strong>
                                  ${((parseFloat(product.target_price) || 0) * (parseInt(product.quantity) || 0)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </strong>
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Total Summary */}
                  {products.some(p => p.quantity && p.target_price) && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-semibold text-blue-900">
                          <i className="ri-calculator-line mr-2"></i>
                          Resumo da Solicitação
                        </h4>
                      </div>
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="text-center">
                          <p className="text-blue-600 font-medium">Total de Produtos</p>
                          <p className="text-2xl font-bold text-blue-900">{products.length}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-blue-600 font-medium">Quantidade Total</p>
                          <p className="text-2xl font-bold text-blue-900">
                            {products.reduce((sum, p) => sum + (parseInt(p.quantity) || 0), 0).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-blue-600 font-medium">Valor Estimado Total</p>
                          <p className="text-2xl font-bold text-blue-900">
                            ${products.reduce((sum, p) => {
                              const price = parseFloat(p.target_price) || 0;
                              const qty = parseInt(p.quantity) || 0;
                              return sum + (price * qty);
                            }, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Upload de Arquivos */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Anexos Gerais (opcional)
                  </label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                      dragActive 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                  >
                    <i className="ri-upload-cloud-2-line text-3xl text-gray-400 mb-2"></i>
                    <p className="text-sm text-gray-600 mb-2">
                      Arraste arquivos aqui ou <span 
                        className="text-blue-500 cursor-pointer"
                        onClick={() => document.getElementById('file-upload-input')?.click()}
                      >clique para selecionar</span>
                    </p>
                    <input
                      id="file-upload-input"
                      type="file"
                      multiple
                      onChange={handleFileInput}
                      accept="image/*,.pdf,.doc,.docx"
                      className="hidden"
                    />
                  </div>

                  {files.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {files.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <i className="ri-file-line text-gray-500"></i>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{file.name}</p>
                              <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <i className="ri-close-line"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-6 border-t">
                  <button
                    type="submit"
                    disabled={!isFormValid || loading}
                    className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition-all ${
                      !isFormValid || loading
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                    } whitespace-nowrap`}
                  >
                    {loading ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Enviando solicitação...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center space-x-2">
                        <i className="ri-send-plane-line"></i>
                        <span>Enviar Solicitação ({products.length} produto{products.length !== 1 ? 's' : ''})</span>
                      </div>
                    )}
                  </button>
                  
                  {!isFormValid && (
                    <p className="text-sm text-red-500 mt-2 text-center">
                      Preencha os campos obrigatórios para continuar
                    </p>
                  )}
                </div>
              </form>
            </div>
          </Card>
        )}

        {/* Orders Tab - Now redirects to tracking page */}
        {activeTab === 'orders' && (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Redirecionando para painel de acompanhamento...</p>
          </div>
        )}
      </div>
    </div>
  );
}