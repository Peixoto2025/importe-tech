'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import SupplierCard from './SupplierCard';
import SupplierModal from './SupplierModal';
import SupplierFilters from './SupplierFilters';
import CatalogModal from './CatalogModal';
import WebScrapingModal from './WebScrapingModal';

interface Supplier {
  id: string;
  name: string;
  company: string;
  website: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  category: string;
  rating: number;
  userRating: number;
  marketplaceLinks: {
    alibaba?: string;
    aliexpress?: string;
    amazon?: string;
    mercadolivre?: string;
    shopee?: string;
  };
  catalogs: {
    id: string;
    name: string;
    products: number;
    lastUpdate: string;
  }[];
  status: 'active' | 'inactive' | 'verified';
  totalProducts: number;
  lastContact: string;
  createdAt: string;
  notes: string;
  contacts: {
    id: string;
    name: string;
    role: string;
    email: string;
    phone: string;
    whatsapp?: string;
  }[];
}

export default function AdminSuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    country: '',
    status: '',
    rating: 0
  });
  const [sortBy, setSortBy] = useState('name');
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [isWebScrapingModalOpen, setIsWebScrapingModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [selectedSupplierForCatalog, setSelectedSupplierForCatalog] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    setLoading(true);
    try {
      // Simular carregamento de dados
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockSuppliers: Supplier[] = [
        {
          id: '1',
          name: 'TechSource Electronics',
          company: 'TechSource Electronics Co., Ltd.',
          website: 'https://techsource.com.cn',
          email: 'contact@techsource.com.cn',
          phone: '+86 755 8888 9999',
          country: 'China',
          city: 'Shenzhen',
          category: 'Eletrônicos',
          rating: 4.8,
          userRating: 4.5,
          marketplaceLinks: {
            alibaba: 'https://techsource.en.alibaba.com',
            aliexpress: 'https://techsource.aliexpress.com',
            amazon: 'https://amazon.com/stores/techsource'
          },
          catalogs: [
            { id: '1', name: 'Smartphones & Tablets', products: 156, lastUpdate: '2024-01-15' },
            { id: '2', name: 'Acessórios Eletrônicos', products: 89, lastUpdate: '2024-01-12' }
          ],
          status: 'verified',
          totalProducts: 245,
          lastContact: '2024-01-10',
          createdAt: '2023-06-15',
          notes: 'Fornecedor confiável com ótima qualidade de produtos.',
          contacts: [
            {
              id: '1',
              name: 'Li Wei',
              role: 'Sales Manager',
              email: 'li.wei@techsource.com.cn',
              phone: '+86 755 8888 9999',
              whatsapp: '+86 139 0013 8888'
            }
          ]
        },
        {
          id: '2',
          name: 'Fashion World',
          company: 'Fashion World Trading Ltd.',
          website: 'https://fashionworld.com',
          email: 'sales@fashionworld.com',
          phone: '+86 20 3333 4444',
          country: 'China',
          city: 'Guangzhou',
          category: 'Vestuário',
          rating: 4.3,
          userRating: 4.0,
          marketplaceLinks: {
            alibaba: 'https://fashionworld.en.alibaba.com',
            shopee: 'https://shopee.com.br/fashionworld'
          },
          catalogs: [
            { id: '3', name: 'Roupas Femininas', products: 234, lastUpdate: '2024-01-14' },
            { id: '4', name: 'Acessórios de Moda', products: 67, lastUpdate: '2024-01-11' }
          ],
          status: 'active',
          totalProducts: 301,
          lastContact: '2024-01-08',
          createdAt: '2023-08-22',
          notes: 'Especialista em moda feminina com entregas rápidas.',
          contacts: [
            {
              id: '2',
              name: 'Sarah Chen',
              role: 'Export Manager',
              email: 'sarah@fashionworld.com',
              phone: '+86 20 3333 4444'
            }
          ]
        },
        {
          id: '3',
          name: 'Home Decor Plus',
          company: 'Home Decor Plus International',
          website: 'https://homedecorplus.com',
          email: 'info@homedecorplus.com',
          phone: '+86 757 5555 6666',
          country: 'China',
          city: 'Foshan',
          category: 'Casa e Decoração',
          rating: 4.6,
          userRating: 4.2,
          marketplaceLinks: {
            alibaba: 'https://homedecorplus.en.alibaba.com',
            amazon: 'https://amazon.com/stores/homedecorplus'
          },
          catalogs: [
            { id: '5', name: 'Móveis e Decoração', products: 178, lastUpdate: '2024-01-13' }
          ],
          status: 'active',
          totalProducts: 178,
          lastContact: '2024-01-05',
          createdAt: '2023-09-10',
          notes: 'Móveis de qualidade com design moderno.',
          contacts: [
            {
              id: '3',
              name: 'Wang Ming',
              role: 'Sales Director',
              email: 'wang.ming@homedecorplus.com',
              phone: '+86 757 5555 6666',
              whatsapp: '+86 138 0013 7777'
            }
          ]
        }
      ];

      setSuppliers(mockSuppliers);
      setFilteredSuppliers(mockSuppliers);
    } catch (error) {
      console.error('Erro ao carregar fornecedores:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = suppliers.filter(supplier => {
      const matchesSearch = 
        supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.category.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = !filters.category || supplier.category === filters.category;
      const matchesCountry = !filters.country || supplier.country === filters.country;
      const matchesStatus = !filters.status || supplier.status === filters.status;
      const matchesRating = filters.rating === 0 || supplier.userRating >= filters.rating;

      return matchesSearch && matchesCategory && matchesCountry && matchesStatus && matchesRating;
    });

    // Ordenação
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rating':
          return b.userRating - a.userRating;
        case 'products':
          return b.totalProducts - a.totalProducts;
        case 'recent':
          return new Date(b.lastContact).getTime() - new Date(a.lastContact).getTime();
        default:
          return 0;
      }
    });

    setFilteredSuppliers(filtered);
  }, [suppliers, searchTerm, filters, sortBy]);

  const handleAddSupplier = () => {
    setSelectedSupplier(null);
    setIsSupplierModalOpen(true);
  };

  const handleEditSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsSupplierModalOpen(true);
  };

  const handleDeleteSupplier = async (supplierId: string) => {
    if (!confirm('Tem certeza que deseja excluir este fornecedor?')) return;
    
    setSuppliers(prev => prev.filter(s => s.id !== supplierId));
    alert('Fornecedor excluído com sucesso!');
  };

  const handleSaveSupplier = async (supplierData: any) => {
    try {
      if (selectedSupplier) {
        // Atualizar fornecedor existente
        setSuppliers(prev => prev.map(s => 
          s.id === selectedSupplier.id 
            ? { ...s, ...supplierData, id: selectedSupplier.id }
            : s
        ));
        alert('Fornecedor atualizado com sucesso!');
      } else {
        // Adicionar novo fornecedor
        const newSupplier: Supplier = {
          ...supplierData,
          id: Date.now().toString(),
          catalogs: [],
          totalProducts: 0,
          lastContact: new Date().toISOString().split('T')[0],
          createdAt: new Date().toISOString().split('T')[0],
          contacts: supplierData.contacts || []
        };
        setSuppliers(prev => [...prev, newSupplier]);
        alert('Fornecedor adicionado com sucesso!');
      }
      setIsSupplierModalOpen(false);
      setSelectedSupplier(null);
    } catch (error) {
      console.error('Erro ao salvar fornecedor:', error);
      alert('Erro ao salvar fornecedor. Tente novamente.');
    }
  };

  const handleManageCatalog = (supplierId: string) => {
    setSelectedSupplierForCatalog(supplierId);
    setIsCatalogModalOpen(true);
  };

  const handleExtractData = async (url: string, supplierId?: string) => {
    setExtracting(true);
    try {
      // Simular extração de dados
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const mockExtractedData = {
        name: 'Global Trade Solutions',
        company: 'Global Trade Solutions Ltd.',
        email: 'contact@globaltrade.com',
        phone: '+86 755 1234 5678',
        country: 'China',
        city: 'Shenzhen',
        category: 'Eletrônicos',
        rating: 4.2,
        products: ['Smartphones', 'Tablets', 'Acessórios', 'Carregadores'],
        description: 'Empresa especializada em eletrônicos com mais de 10 anos de experiência.'
      };

      if (supplierId) {
        // Atualizar fornecedor existente
        setSuppliers(prev => prev.map(s => 
          s.id === supplierId 
            ? { 
                ...s, 
                name: mockExtractedData.name,
                company: mockExtractedData.company,
                email: mockExtractedData.email,
                phone: mockExtractedData.phone
              }
            : s
        ));
        alert('Dados do fornecedor atualizados com sucesso!');
      } else {
        // Criar novo fornecedor com dados extraídos
        const newSupplier: Supplier = {
          id: Date.now().toString(),
          name: mockExtractedData.name,
          company: mockExtractedData.company,
          website: url,
          email: mockExtractedData.email,
          phone: mockExtractedData.phone,
          country: mockExtractedData.country,
          city: mockExtractedData.city,
          category: mockExtractedData.category,
          rating: mockExtractedData.rating,
          userRating: 0,
          marketplaceLinks: {},
          catalogs: [],
          status: 'active',
          totalProducts: 0,
          lastContact: new Date().toISOString().split('T')[0],
          createdAt: new Date().toISOString().split('T')[0],
          notes: mockExtractedData.description,
          contacts: []
        };
        setSuppliers(prev => [...prev, newSupplier]);
        alert('Fornecedor criado automaticamente com dados extraídos!');
      }
      
      setIsWebScrapingModalOpen(false);
    } catch (error) {
      console.error('Erro ao extrair dados:', error);
      alert('Erro ao extrair dados. Tente novamente.');
    } finally {
      setExtracting(false);
    }
  };

  const handleRatingChange = (supplierId: string, rating: number) => {
    setSuppliers(prev => prev.map(s => 
      s.id === supplierId ? { ...s, userRating: rating } : s
    ));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando fornecedores...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Administração de Fornecedores</h1>
                <p className="text-gray-600 mt-1">Gerencie fornecedores, catálogos e avaliações</p>
              </div>
              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setIsWebScrapingModalOpen(true)}
                >
                  <i className="ri-global-line mr-2"></i>
                  Extrair de Marketplace
                </Button>
                <Button onClick={handleAddSupplier}>
                  <i className="ri-add-line mr-2"></i>
                  Novo Fornecedor
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <i className="ri-building-line text-2xl text-blue-600"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total de Fornecedores</p>
                  <p className="text-2xl font-bold text-gray-900">{suppliers.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <i className="ri-shield-check-line text-2xl text-green-600"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Verificados</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {suppliers.filter(s => s.status === 'verified').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <i className="ri-folder-line text-2xl text-purple-600"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total de Catálogos</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {suppliers.reduce((acc, s) => acc + s.catalogs.length, 0)}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <i className="ri-shopping-bag-line text-2xl text-yellow-600"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total de Produtos</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {suppliers.reduce((acc, s) => acc + s.totalProducts, 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <SupplierFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filters={filters}
            onFiltersChange={setFilters}
            sortBy={sortBy}
            onSortChange={setSortBy}
            suppliersCount={filteredSuppliers.length}
          />

          {/* Suppliers Grid */}
          {filteredSuppliers.length === 0 ? (
            <div className="text-center py-12">
              <i className="ri-building-line text-4xl text-gray-400 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum fornecedor encontrado</h3>
              <p className="text-gray-600 mb-4">Comece adicionando seu primeiro fornecedor</p>
              <div className="flex justify-center space-x-3">
                <Button onClick={handleAddSupplier}>
                  Adicionar Fornecedor
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsWebScrapingModalOpen(true)}
                >
                  Extrair de Marketplace
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredSuppliers.map(supplier => (
                <SupplierCard
                  key={supplier.id}
                  supplier={supplier}
                  onEdit={handleEditSupplier}
                  onDelete={handleDeleteSupplier}
                  onManageCatalog={handleManageCatalog}
                  onRatingChange={handleRatingChange}
                  onExtractData={(id) => setIsWebScrapingModalOpen(true)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Modals */}
        <SupplierModal
          isOpen={isSupplierModalOpen}
          onClose={() => {
            setIsSupplierModalOpen(false);
            setSelectedSupplier(null);
          }}
          onSave={handleSaveSupplier}
          supplier={selectedSupplier}
        />

        <CatalogModal
          isOpen={isCatalogModalOpen}
          onClose={() => {
            setIsCatalogModalOpen(false);
            setSelectedSupplierForCatalog(null);
          }}
          supplierId={selectedSupplierForCatalog}
          supplier={suppliers.find(s => s.id === selectedSupplierForCatalog)}
        />

        <WebScrapingModal
          isOpen={isWebScrapingModalOpen}
          onClose={() => setIsWebScrapingModalOpen(false)}
          onExtract={handleExtractData}
          loading={extracting}
        />
      </div>
    </div>
  );
}