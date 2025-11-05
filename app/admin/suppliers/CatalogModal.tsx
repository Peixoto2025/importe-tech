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

interface CatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  supplierId: string | null;
  supplier?: {
    id: string;
    name: string;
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
  supplier
}: CatalogModalProps) {
  const [loading, setLoading] = useState(false);
  const [catalogs, setCatalogs] = useState<Catalog[]>([]);
  const [selectedCatalog, setSelectedCatalog] = useState<Catalog | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [extractingProducts, setExtractingProducts] = useState(false);
  const [activeTab, setActiveTab] = useState('list');

  const [newCatalog, setNewCatalog] = useState({
    name: '',
    description: '',
    status: 'active' as 'active' | 'inactive'
  });

  useEffect(() => {
    if (isOpen && supplierId) {
      loadCatalogs();
    }
  }, [isOpen, supplierId]);

  const loadCatalogs = async () => {
    setLoading(true);
    try {
      // Simular carregamento de catálogos
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockCatalogs: Catalog[] = [
        {
          id: '1',
          name: 'Smartphones & Tablets',
          description: 'Catálogo completo de smartphones e tablets',
          products: [
            {
              id: '1',
              name: 'Smartphone X1 Pro',
              sku: 'SPH-X1-PRO',
              price: 299.99,
              minOrder: 100,
              category: 'Smartphones',
              image: 'https://readdy.ai/api/search-image?query=modern%20smartphone%20with%20sleek%20design%2C%20premium%20build%20quality%2C%20professional%20product%20photography%20with%20clean%20white%20background&width=300&height=300&seq=1&orientation=squarish',
              description: 'Smartphone premium com tela AMOLED 6.7", processador octa-core, 8GB RAM, 256GB storage.',
              specifications: {
                'Tela': '6.7" AMOLED',
                'RAM': '8GB',
                'Storage': '256GB',
                'Câmera': '108MP + 12MP + 8MP',
                'Bateria': '5000mAh'
              },
              status: 'active'
            },
            {
              id: '2',
              name: 'Tablet T10 Plus',
              sku: 'TAB-T10-PLUS',
              price: 199.99,
              minOrder: 50,
              category: 'Tablets',
              image: 'https://readdy.ai/api/search-image?query=modern%20tablet%20computer%20with%20large%20screen%2C%20professional%20product%20photography%20with%20clean%20white%20background%2C%20sleek%20design&width=300&height=300&seq=2&orientation=squarish',
              description: 'Tablet profissional com tela 10.1", ideal para trabalho e entretenimento.',
              specifications: {
                'Tela': '10.1" IPS',
                'RAM': '6GB',
                'Storage': '128GB',
                'Sistema': 'Android 13',
                'Bateria': '8000mAh'
              },
              status: 'active'
            }
          ],
          lastUpdate: '2024-01-15',
          status: 'active'
        },
        {
          id: '2',
          name: 'Acessórios Eletrônicos',
          description: 'Linha completa de acessórios para dispositivos eletrônicos',
          products: [
            {
              id: '3',
              name: 'Carregador Wireless Premium',
              sku: 'CHG-WRL-PREM',
              price: 29.99,
              minOrder: 200,
              category: 'Carregadores',
              image: 'https://readdy.ai/api/search-image?query=wireless%20charging%20pad%20with%20modern%20design%2C%20premium%20materials%2C%20professional%20product%20photography%20with%20clean%20white%20background&width=300&height=300&seq=3&orientation=squarish',
              description: 'Carregador sem fio de alta velocidade, compatível com todos os dispositivos Qi.',
              specifications: {
                'Potência': '15W',
                'Compatibilidade': 'Qi Wireless',
                'Material': 'Alumínio Premium',
                'Entrada': 'USB-C'
              },
              status: 'active'
            }
          ],
          lastUpdate: '2024-01-12',
          status: 'active'
        }
      ];

      setCatalogs(mockCatalogs);
    } catch (error) {
      console.error('Erro ao carregar catálogos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCatalog = async () => {
    if (!newCatalog.name) {
      alert('Nome do catálogo é obrigatório');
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
      alert('Catálogo criado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar catálogo:', error);
      alert('Erro ao criar catálogo. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleExtractProducts = async (catalogId: string) => {
    setExtractingProducts(true);
    try {
      // Simular extração de produtos
      await new Promise(resolve => setTimeout(resolve, 4000));
      
      const newProducts: Product[] = [
        {
          id: Date.now().toString(),
          name: 'Produto Extraído',
          sku: `EXT-${Date.now()}`,
          price: 99.99,
          minOrder: 50,
          category: 'Extraídos',
          image: 'https://readdy.ai/api/search-image?query=generic%20electronic%20product%20with%20modern%20design%2C%20professional%20product%20photography%20with%20clean%20white%20background&width=300&height=300&seq=4&orientation=squarish',
          description: 'Produto extraído automaticamente do marketplace.',
          specifications: {
            'Origem': 'Marketplace',
            'Método': 'Extração Automática'
          },
          status: 'active'
        }
      ];

      setCatalogs(prev => prev.map(catalog => 
        catalog.id === catalogId 
          ? { ...catalog, products: [...catalog.products, ...newProducts] }
          : catalog
      ));

      alert(`${newProducts.length} produto(s) extraído(s) com sucesso!`);
    } catch (error) {
      console.error('Erro ao extrair produtos:', error);
      alert('Erro ao extrair produtos. Tente novamente.');
    } finally {
      setExtractingProducts(false);
    }
  };

  const handleDeleteCatalog = (catalogId: string) => {
    if (!confirm('Tem certeza que deseja excluir este catálogo?')) return;
    
    setCatalogs(prev => prev.filter(c => c.id !== catalogId));
    setSelectedCatalog(null);
    alert('Catálogo excluído com sucesso!');
  };

  const handleDeleteProduct = (catalogId: string, productId: string) => {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;
    
    setCatalogs(prev => prev.map(catalog => 
      catalog.id === catalogId 
        ? { ...catalog, products: catalog.products.filter(p => p.id !== productId) }
        : catalog
    ));
    alert('Produto excluído com sucesso!');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Gerenciar Catálogos - {supplier?.name}
              </h2>
              <p className="text-gray-600 mt-1">Gerencie catálogos e produtos do fornecedor</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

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
                  <p className="text-gray-600">Crie seu primeiro catálogo para começar</p>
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
                          onClick={() => handleExtractProducts(catalog.id)}
                          disabled={extractingProducts}
                        >
                          {extractingProducts ? (
                            <i className="ri-loader-4-line animate-spin"></i>
                          ) : (
                            <i className="ri-download-line"></i>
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
                      onClick={() => handleExtractProducts(selectedCatalog.id)}
                      disabled={extractingProducts}
                    >
                      {extractingProducts ? (
                        <>
                          <i className="ri-loader-4-line animate-spin mr-2"></i>
                          Extraindo...
                        </>
                      ) : (
                        <>
                          <i className="ri-download-line mr-2"></i>
                          Extrair Produtos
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
        </div>
      </div>
    </div>
  );
}