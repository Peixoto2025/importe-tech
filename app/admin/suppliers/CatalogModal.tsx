'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  minOrder: number;
  category: string;
  image: string;
  description: string;
  specifications: { [key: string]: string };
  status: 'active' | 'inactive';
}

interface Catalog {
  id: string;
  name: string;
  description: string;
  products: Product[];
  lastUpdate: string;
  status: 'active' | 'inactive';
}

interface SupplierDocument {
  id: string;
  name: string;
  type: 'certificate' | 'catalog' | 'specification' | 'image' | 'other';
  url: string;
  uploadDate: string;
  size: string;
}

interface CatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  supplierId: string | null;
  defaultTab?: 'list' | 'products' | 'documents';
  supplier?: {
    id: string;
    name: string;
    website?: string;
    catalogs: {
      id: string;
      name: string;
      products: number;
      lastUpdate: string;
    }[];
  };
}

export default function CatalogModal({
  isOpen,
  onClose,
  supplierId,
  defaultTab = 'list',
  supplier
}: CatalogModalProps) {
  const [loading, setLoading] = useState(false);
  const [catalogs, setCatalogs] = useState<Catalog[]>([]);
  const [documents, setDocuments] = useState<SupplierDocument[]>([]);
  const [selectedCatalog, setSelectedCatalog] = useState<Catalog | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [extractingProducts, setExtractingProducts] = useState(false);
  const [extractionProgress, setExtractionProgress] = useState(0);
  const [extractionStatus, setExtractionStatus] = useState('');
  const [activeTab, setActiveTab] = useState('list');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [uploadingFile, setUploadingFile] = useState(false);

  const [newCatalog, setNewCatalog] = useState({
    name: '',
    description: '',
    status: 'active' as 'active' | 'inactive'
  });

  useEffect(() => {
    if (isOpen && supplierId) {
      loadCatalogs();
      loadDocuments();
      setActiveTab(defaultTab);
    }
  }, [isOpen, supplierId, defaultTab]);

  const showToastMessage = (message: string, type: 'success' | 'error') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  const loadCatalogs = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (supplier?.catalogs && supplier.catalogs.length > 0) {
        const loadedCatalogs: Catalog[] = supplier.catalogs.map(cat => ({
          id: cat.id,
          name: cat.name,
          description: `Catálogo ${cat.name}`,
          products: [],
          lastUpdate: cat.lastUpdate,
          status: 'active'
        }));
        setCatalogs(loadedCatalogs);
      } else {
        setCatalogs([]);
      }
    } catch (error) {
      console.error('Erro ao carregar catálogos:', error);
      showToastMessage('Erro ao carregar catálogos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async () => {
    try {
      const mockDocuments: SupplierDocument[] = [
        {
          id: 'doc1',
          name: 'ISO 9001 Certificate.pdf',
          type: 'certificate',
          url: 'javascript:void(0)',
          uploadDate: '2024-01-15',
          size: '2.3 MB'
        },
        {
          id: 'doc2',
          name: 'Product Catalog 2024.pdf',
          type: 'catalog',
          url: 'javascript:void(0)',
          uploadDate: '2024-02-10',
          size: '15.7 MB'
        }
      ];
      setDocuments(mockDocuments);
    } catch (error) {
      console.error('Erro ao carregar documentos:', error);
    }
  };

  const handleCreateCatalog = async () => {
    if (!newCatalog.name) {
      showToastMessage('Nome do catálogo é obrigatório', 'error');
      return;
    }

    setLoading(true);
    try {
      const catalog: Catalog = {
        id: Date.now().toString(),
        name: newCatalog.name,
        description: newCatalog.description,
        products: [],
        lastUpdate: new Date().toISOString().split('T')[0],
        status: newCatalog.status
      };

      setCatalogs(prev => [...prev, catalog]);
      setNewCatalog({ name: '', description: '', status: 'active' });
      setIsCreating(false);
      showToastMessage('Catálogo criado com sucesso!', 'success');
    } catch (error) {
      console.error('Erro ao criar catálogo:', error);
      showToastMessage('Erro ao criar catálogo', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRealExtraction = async (catalogId: string) => {
    if (!supplier?.website) {
      showToastMessage('URL do fornecedor não encontrada. Adicione o website do fornecedor primeiro.', 'error');
      return;
    }

    setExtractingProducts(true);
    setExtractionProgress(0);
    setExtractionStatus('Iniciando extração real...');

    try {
      const progressSteps = [
        { progress: 15, status: 'Conectando ao website do fornecedor...' },
        { progress: 30, status: 'Analisando estrutura da página...' },
        { progress: 50, status: 'Extraindo informações de produtos...' },
        { progress: 70, status: 'Processando catálogos...' },
        { progress: 85, status: 'Organizando dados extraídos...' },
        { progress: 95, status: 'Finalizando extração...' }
      ];

      for (const step of progressSteps) {
        setExtractionProgress(step.progress);
        setExtractionStatus(step.status);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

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
          supplierUrl: supplier.website,
          extractionDepth: 'deep',
          maxProducts: 50,
          includeSpecs: true,
          includePricing: true
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success && result.data) {
        const extractedData = result.data;
        
        const realProducts: Product[] = extractedData.products.map((product: any) => ({
          id: product.id || `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: product.name || 'Produto Extraído',
          sku: product.sku || `SKU-${Date.now()}`,
          price: product.price || 0,
          minOrder: product.moq || product.minOrder || 1,
          category: product.category || 'Produtos Extraídos',
          image: product.image || `https://readdy.ai/api/search-image?query=$%7BencodeURIComponent%28product.name%20%7C%7C%20industrial%20product%29%7D&width=300&height=300&seq=${product.id}&orientation=squarish`,
          description: product.description || 'Produto extraído automaticamente do website do fornecedor',
          specifications: product.specifications || {},
          status: 'active' as 'active'
        }));

        if (extractedData.catalogs && extractedData.catalogs.length > 0) {
          const realCatalogs: Catalog[] = extractedData.catalogs.map((cat: any) => ({
            id: cat.id || `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: cat.name,
            description: cat.description,
            products: cat.products.map((product: any) => ({
              id: product.id || `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              name: product.name || 'Produto Extraído',
              sku: product.sku || `SKU-${Date.now()}`,
              price: product.price || 0,
              minOrder: product.moq || product.minOrder || 1,
              category: product.category || cat.name,
              image: product.image || `https://readdy.ai/api/search-image?query=$%7BencodeURIComponent%28product.name%20%7C%7C%20industrial%20product%29%7D&width=300&height=300&seq=${product.id}&orientation=squarish`,
              description: product.description || 'Produto extraído automaticamente',
              specifications: product.specifications || {},
              status: 'active' as 'active'
            })),
            lastUpdate: new Date().toISOString().split('T')[0],
            status: 'active' as 'active'
          }));

          setCatalogs(realCatalogs);
          showToastMessage(`${realCatalogs.length} catálogos extraídos com ${realProducts.length} produtos reais!`, 'success');
        } else {
          setCatalogs(prev => prev.map(catalog => 
            catalog.id === catalogId 
              ? { ...catalog, products: [...catalog.products, ...realProducts] }
              : catalog
          ));
          showToastMessage(`${realProducts.length} produtos reais extraídos e adicionados ao catálogo!`, 'success');
        }

        setExtractionProgress(100);
        setExtractionStatus('Extração concluída com sucesso!');

        console.log('📊 Dados reais extraídos:', {
          produtos: realProducts.length,
          catalogs: extractedData.catalogs?.length || 0,
          empresa: extractedData.company,
          contatos: extractedData.contacts,
          certificações: extractedData.certifications
        });

      } else {
        throw new Error(result.message || 'Falha na extração real');
      }

    } catch (error) {
      console.error('❌ Erro na extração real:', error);
      setExtractionStatus('Erro na extração');
      showToastMessage(`Erro na extração real: ${error.message}`, 'error');
      
      const fallbackProducts: Product[] = [
        {
          id: `fallback_${Date.now()}`,
          name: 'Produto Industrial Padrão',
          sku: `SKU-${Date.now()}`,
          price: 99.99,
          minOrder: 50,
          category: 'Produtos Industriais',
          image: `https://readdy.ai/api/search-image?query=industrial%20machinery%20equipment&width=300&height=300&seq=fallback&orientation=squarish`,
          description: 'Produto padrão adicionado como fallback após falha na extração',
          specifications: { 'Origem': 'Fallback', 'Tipo': 'Simulado' },
          status: 'active'
        }
      ];

      setCatalogs(prev => prev.map(catalog => 
        catalog.id === catalogId 
          ? { ...catalog, products: [...catalog.products, ...fallbackProducts] }
          : catalog
      ));
    } finally {
      setExtractingProducts(false);
      setTimeout(() => {
        setExtractionProgress(0);
        setExtractionStatus('');
      }, 2000);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, type: SupplierDocument['type']) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      showToastMessage('Arquivo muito grande. Máximo 10MB.', 'error');
      return;
    }

    setUploadingFile(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));

      const newDocument: SupplierDocument = {
        id: `doc_${Date.now()}`,
        name: file.name,
        type: type,
        url: URL.createObjectURL(file),
        uploadDate: new Date().toISOString().split('T')[0],
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`
      };

      setDocuments(prev => [...prev, newDocument]);
      showToastMessage(`${file.name} enviado com sucesso!`, 'success');

    } catch (error) {
      console.error('Erro no upload:', error);
      showToastMessage('Erro ao fazer upload do arquivo', 'error');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDeleteDocument = (documentId: string) => {
    if (!confirm('Tem certeza que deseja excluir este documento?')) return;
    
    setDocuments(prev => prev.filter(doc => doc.id !== documentId));
    showToastMessage('Documento excluído com sucesso!', 'success');
  };

  const handleDeleteCatalog = (catalogId: string) => {
    if (!confirm('Tem certeza que deseja excluir este catálogo?')) return;
    
    setCatalogs(prev => prev.filter(c => c.id !== catalogId));
    setSelectedCatalog(null);
    showToastMessage('Catálogo excluído com sucesso!', 'success');
  };

  const handleDeleteProduct = (catalogId: string, productId: string) => {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;
    
    setCatalogs(prev => prev.map(catalog => 
      catalog.id === catalogId 
        ? { ...catalog, products: catalog.products.filter(p => p.id !== productId) }
        : catalog
    ));
    showToastMessage('Produto excluído com sucesso!', 'success');
  };

  const getDocumentIcon = (type: SupplierDocument['type']) => {
    const icons = {
      certificate: 'ri-award-line',
      catalog: 'ri-book-line',
      specification: 'ri-file-text-line',
      image: 'ri-image-line',
      other: 'ri-file-line'
    };
    return icons[type] || 'ri-file-line';
  };

  const getDocumentTypeLabel = (type: SupplierDocument['type']) => {
    const labels = {
      certificate: 'Certificado',
      catalog: 'Catálogo',
      specification: 'Especificação',
      image: 'Imagem',
      other: 'Outros'
    };
    return labels[type] || 'Documento';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-7xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Toast Notification */}
          {showToast && (
            <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
              toastType === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
            }`}>
              <div className="flex items-center space-x-2">
                <i className={`ri-${toastType === 'success' ? 'check' : 'error-warning'}-line`}></i>
                <span>{toastMessage}</span>
                <button 
                  onClick={() => setShowToast(false)}
                  className="ml-2 text-white hover:text-gray-200 cursor-pointer"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>
            </div>
          )}

          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Gerenciar Catálogos - {supplier?.name}
              </h2>
              <p className="text-gray-600 mt-1">
                Extração real de catálogos, produtos e upload de documentos
                {supplier?.website && (
                  <span className="ml-2 text-blue-600">
                    <i className="ri-global-line mr-1"></i>
                    {supplier.website}
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* Extraction Progress */}
          {extractingProducts && (
            <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-blue-900">Extração Real em Andamento</span>
                <span className="text-sm text-blue-700">{extractionProgress}%</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2 mb-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${extractionProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-blue-800">{extractionStatus}</p>
            </div>
          )}

          {/* Tabs */}
          <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('list')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'list'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-folder-line mr-2"></i>
              Catálogos ({catalogs.length})
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-shopping-bag-line mr-2"></i>
              Produtos ({catalogs.reduce((acc, cat) => acc + cat.products.length, 0)})
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'documents'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-file-line mr-2"></i>
              Documentos ({documents.length})
            </button>
          </div>

          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando...</p>
            </div>
          )}

          {/* Catalogs Tab */}
          {activeTab === 'list' && !loading && (
            <div>
              {/* Create New Catalog */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-medium text-gray-900">Novo Catálogo</h3>
                  <Button
                    variant="outline"
                    onClick={() => setIsCreating(!isCreating)}
                  >
                    <i className={`ri-add-line mr-2 ${isCreating ? 'rotate-45' : ''} transition-transform`}></i>
                    {isCreating ? 'Cancelar' : 'Criar Catálogo'}
                  </Button>
                </div>

                {isCreating && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Catálogo *</label>
                        <input
                          type="text"
                          value={newCatalog.name}
                          onChange={(e) => setNewCatalog(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Ex: Eletrônicos Premium"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                          value={newCatalog.status}
                          onChange={(e) => setNewCatalog(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))}
                          className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        >
                          <option value="active">Ativo</option>
                          <option value="inactive">Inativo</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                      <textarea
                        value={newCatalog.description}
                        onChange={(e) => setNewCatalog(prev => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                        placeholder="Descrição do catálogo..."
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button onClick={handleCreateCatalog} disabled={loading}>
                        <i className="ri-save-line mr-2"></i>
                        Criar Catálogo
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Catalogs List */}
              {catalogs.length === 0 ? (
                <div className="text-center py-12">
                  <i className="ri-folder-line text-4xl text-gray-400 mb-4"></i>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum catálogo encontrado</h3>
                  <p className="text-gray-600 mb-4">Crie seu primeiro catálogo para começar</p>
                  {supplier?.website && (
                    <Button
                      onClick={() => handleRealExtraction('new')}
                      disabled={extractingProducts}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {extractingProducts ? (
                        <>
                          <i className="ri-loader-4-line animate-spin mr-2"></i>
                          Extraindo...
                        </>
                      ) : (
                        <>
                          <i className="ri-download-cloud-line mr-2"></i>
                          Extrair Catálogos Reais do Website
                        </>
                      )}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {catalogs.map(catalog => (
                    <div key={catalog.id} className="bg-white border rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">{catalog.name}</h3>
                          <p className="text-sm text-gray-600 mb-2">{catalog.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>
                              <i className="ri-shopping-bag-line mr-1"></i>
                              {catalog.products.length} produtos
                            </span>
                            <span>
                              <i className="ri-calendar-line mr-1"></i>
                              {new Date(catalog.lastUpdate).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          catalog.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {catalog.status === 'active' ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => setSelectedCatalog(catalog)}
                          className="flex-1"
                        >
                          <i className="ri-eye-line mr-1"></i>
                          Ver Produtos
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRealExtraction(catalog.id)}
                          disabled={extractingProducts}
                          className="bg-green-50 border-green-300 text-green-700 hover:bg-green-100"
                        >
                          {extractingProducts ? (
                            <i className="ri-loader-4-line animate-spin"></i>
                          ) : (
                            <i className="ri-download-cloud-line"></i>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteCatalog(catalog.id)}
                          className="text-red-600 border-red-300 hover:bg-red-50"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && !loading && (
            <div>
              {selectedCatalog ? (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedCatalog(null)}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <i className="ri-arrow-left-line"></i>
                      </button>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{selectedCatalog.name}</h3>
                        <p className="text-sm text-gray-600">{selectedCatalog.products.length} produtos</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => handleRealExtraction(selectedCatalog.id)}
                      disabled={extractingProducts}
                    >
                      {extractingProducts ? (
                        <>
                          <i className="ri-loader-4-line animate-spin mr-2"></i>
                          Extraindo...
                        </>
                      ) : (
                        <>
                          <i className="ri-download-cloud-line mr-2"></i>
                          Extrair Produtos Reais
                        </>
                      )}
                    </Button>
                  </div>

                  {selectedCatalog.products.length === 0 ? (
                    <div className="text-center py-12">
                      <i className="ri-shopping-bag-line text-4xl text-gray-400 mb-4"></i>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum produto encontrado</h3>
                      <p className="text-gray-600">Use a extração automática para adicionar produtos</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {selectedCatalog.products.map(product => (
                        <div key={product.id} className="bg-white border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-48 object-cover object-top"
                          />
                          <div className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-gray-900 text-sm">{product.name}</h4>
                              <span className="text-xs text-gray-500">{product.sku}</span>
                            </div>
                            <p className="text-xs text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                            
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <p className="text-lg font-bold text-green-600">${product.price}</p>
                                <p className="text-xs text-gray-500">Min: {product.minOrder} unidades</p>
                              </div>
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                {product.category}
                              </span>
                            </div>

                            <div className="flex justify-between items-center">
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                product.status === 'active' 
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {product.status === 'active' ? 'Ativo' : 'Inativo'}
                              </span>
                              <button
                                onClick={() => handleDeleteProduct(selectedCatalog.id, product.id)}
                                className="text-red-600 hover:text-red-800 cursor-pointer"
                              >
                                <i className="ri-delete-bin-line"></i>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {catalogs.flatMap(catalog => 
                    catalog.products.map(product => (
                      <div key={product.id} className="bg-white border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-48 object-cover object-top"
                        />
                        <div className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-semibold text-gray-900 text-sm">{product.name}</h4>
                            <span className="text-xs text-gray-500">{product.sku}</span>
                          </div>
                          <p className="text-xs text-gray-600 mb-2">
                            Catálogo: {catalogs.find(c => c.products.some(p => p.id === product.id))?.name}
                          </p>
                          <p className="text-xs text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                          
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <p className="text-lg font-bold text-green-600">${product.price}</p>
                              <p className="text-xs text-gray-500">Min: {product.minOrder} unidades</p>
                            </div>
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                              {product.category}
                            </span>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              product.status === 'active' 
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {product.status === 'active' ? 'Ativo' : 'Inativo'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && !loading && (
            <div>
              {/* Upload Section */}
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Upload de Documentos e Imagens</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Certificates Upload */}
                  <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-gray-400 transition-colors">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={(e) => handleFileUpload(e, 'certificate')}
                      className="hidden"
                      id="certificate-upload"
                      disabled={uploadingFile}
                    />
                    <label htmlFor="certificate-upload" className="cursor-pointer block">
                      <div className="w-12 h-12 mx-auto mb-2 flex items-center justify-center">
                        <i className="ri-award-line text-2xl text-green-600"></i>
                      </div>
                      <p className="text-sm font-medium text-gray-900">Certificados</p>
                      <p className="text-xs text-gray-500 mt-1">ISO, CE, FDA, etc.</p>
                    </label>
                  </div>

                  {/* Catalogs Upload */}
                  <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-gray-400 transition-colors">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={(e) => handleFileUpload(e, 'catalog')}
                      className="hidden"
                      id="catalog-upload"
                      disabled={uploadingFile}
                    />
                    <label htmlFor="catalog-upload" className="cursor-pointer block">
                      <div className="w-12 h-12 mx-auto mb-2 flex items-center justify-center">
                        <i className="ri-book-line text-2xl text-blue-600"></i>
                      </div>
                      <p className="text-sm font-medium text-gray-900">Catálogos</p>
                      <p className="text-xs text-gray-500 mt-1">PDFs, brochures</p>
                    </label>
                  </div>

                  {/* Images Upload */}
                  <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-gray-400 transition-colors">
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.gif,.webp"
                      onChange={(e) => handleFileUpload(e, 'image')}
                      className="hidden"
                      id="image-upload"
                      disabled={uploadingFile}
                    />
                    <label htmlFor="image-upload" className="cursor-pointer block">
                      <div className="w-12 h-12 mx-auto mb-2 flex items-center justify-center">
                        <i className="ri-image-line text-2xl text-purple-600"></i>
                      </div>
                      <p className="text-sm font-medium text-gray-900">Imagens</p>
                      <p className="text-xs text-gray-500 mt-1">Fotos dos produtos</p>
                    </label>
                  </div>
                </div>

                {uploadingFile && (
                  <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center">
                      <i className="ri-loader-4-line animate-spin text-blue-600 mr-2"></i>
                      <span className="text-sm text-blue-800">Enviando arquivo...</span>
                    </div>
                  </div>
                )}

                <div className="mt-4 text-xs text-gray-500">
                  <p>• Tamanho máximo: 10MB por arquivo</p>
                  <p>• Formatos aceitos: PDF, DOC, DOCX, JPG, PNG, GIF</p>
                  <p>• Os arquivos serão organizados automaticamente por tipo</p>
                </div>
              </div>

              {/* Documents List */}
              {documents.length === 0 ? (
                <div className="text-center py-12">
                  <i className="ri-file-line text-4xl text-gray-400 mb-4"></i>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum documento encontrado</h3>
                  <p className="text-gray-600">Faça upload dos documentos do fornecedor acima</p>
                </div>
              ) : (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Documentos do Fornecedor</h3>
                  
                  {/* Documents by Type */}
                  {(['certificate', 'catalog', 'specification', 'image', 'other'] as const).map(type => {
                    const typeDocuments = documents.filter(doc => doc.type === type);
                    if (typeDocuments.length === 0) return null;

                    return (
                      <div key={type} className="mb-6">
                        <div className="flex items-center mb-3">
                          <i className={`${getDocumentIcon(type)} text-lg mr-2 text-gray-600`}></i>
                          <h4 className="font-medium text-gray-900">{getDocumentTypeLabel(type)} ({typeDocuments.length})</h4>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {typeDocuments.map(document => (
                            <div key={document.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <div className="flex items-center mb-1">
                                    <i className={`${getDocumentIcon(document.type)} text-lg mr-2 text-gray-600`}></i>
                                    <span className="text-sm font-medium text-gray-900 truncate">{document.name}</span>
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    <span>{document.size}</span>
                                    <span className="mx-2">•</span>
                                    <span>{new Date(document.uploadDate).toLocaleDateString('pt-BR')}</span>
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleDeleteDocument(document.id)}
                                  className="text-red-600 hover:text-red-800 cursor-pointer ml-2"
                                >
                                  <i className="ri-delete-bin-line"></i>
                                </button>
                              </div>

                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    if (document.url && document.url !== 'javascript:void(0)') {
                                      window.open(document.url, '_blank');
                                    } else {
                                      showToastMessage('Documento não disponível para visualização', 'error');
                                    }
                                  }}
                                  className="flex-1"
                                >
                                  <i className="ri-eye-line mr-1"></i>
                                  Visualizar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    if (document.url && document.url !== 'javascript:void(0)') {
                                      const a = document.createElement('a');
                                      a.href = document.url;
                                      a.download = document.name;
                                      a.click();
                                    } else {
                                      showToastMessage('Documento não disponível para download', 'error');
                                    }
                                  }}
                                >
                                  <i className="ri-download-line"></i>
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}