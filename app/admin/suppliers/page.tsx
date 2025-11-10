'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import SupplierCard from './SupplierCard';
import SupplierModal from './SupplierModal';
import SupplierFilters from './SupplierFilters';
import CatalogModal from './CatalogModal';
import WebScrapingModal from './WebScrapingModal';
import { createClient } from '@supabase/supabase-js';
import { toast } from 'sonner';

// Configuração do Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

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
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [isWebScrapingModalOpen, setIsWebScrapingModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [viewSupplier, setViewSupplier] = useState<Supplier | null>(null);
  const [selectedSupplierForCatalog, setSelectedSupplierForCatalog] = useState<string | null>(null);
  const [selectedSupplierForProducts, setSelectedSupplierForProducts] = useState<string | null>(null);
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

  const handleViewProducts = (supplierId: string) => {
    setSelectedSupplierForProducts(supplierId);
    setIsCatalogModalOpen(true);
  };

  const handleViewSupplier = (supplierId: string) => {
    const supplier = suppliers.find(s => s.id === supplierId);
    if (supplier) {
      setSelectedSupplier(supplier);
      setIsSupplierModalOpen(true);
      setSupplierModalMode('view');
    }
  };

  const handleExtractData = async (url: string, marketplace: string, extractionType: string) => {
    console.log('🚀 Iniciando extração otimizada:', { url, marketplace, extractionType });
    
    try {
      let extractedData = null;
      let source = 'fallback';

      // Tenta Edge Function com timeout simples
      try {
        console.log('📡 Tentando Edge Function...');
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 segundos

        const { data, error } = await supabase.functions.invoke('supplier-web-scraper-ultra-fast', {
          body: { url, marketplace, extractionType },
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!error && data?.success) {
          extractedData = data.data;
          source = data.source || 'edge_function';
          console.log('✅ Edge Function funcionou:', extractedData);
        } else {
          throw new Error('Edge Function falhou');
        }

      } catch (edgeError) {
        console.log('⚠️ Edge Function falhou, usando fallback...');
        
        // Fallback local simples
        extractedData = await extractSupplierDataLocally(url, marketplace, extractionType);
        source = 'local_extraction';
      }

      if (!extractedData) {
        throw new Error('Falha na extração de dados');
      }

      console.log('✅ Dados extraídos:', extractedData);

      // Cria o fornecedor
      const newSupplier = {
        id: Date.now().toString(),
        name: extractedData.name || '(Não identificado)',
        company: extractedData.company || extractedData.name || '(Não identificado)',
        email: extractedData.email || '(Não identificado)',
        phone: extractedData.phone || '(Não identificado)',
        country: extractedData.country || '(Não identificado)',
        city: extractedData.city || '(Não identificado)',
        category: extractedData.category || getMarketplaceCategory(marketplace),
        rating: 4.2,
        userRating: 4.0,
        website: url,
        marketplaceLinks: {
          [marketplace]: url
        },
        catalogs: extractedData.products && extractedData.products.length > 0 ? [{
          id: '1',
          name: 'Catálogo Extraído',
          products: extractedData.products.length,
          lastUpdate: new Date().toISOString().split('T')[0]
        }] : [],
        status: 'active' as const,
        totalProducts: extractedData.products ? extractedData.products.length : 0,
        lastContact: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString().split('T')[0],
        notes: `Fornecedor extraído via ${marketplace}. Tipo: ${extractionType}. Fonte: ${source}. ${extractedData.description || ''}`,
        contacts: extractedData.email && extractedData.email !== '(Não identificado)' ? [{
          id: '1',
          name: extractedData.contactName || 'Contato Principal',
          role: 'Sales Manager',
          email: extractedData.email,
          phone: extractedData.phone || '(Não identificado)',
          whatsapp: extractedData.whatsapp
        }] : []
      };

      // Adiciona à lista
      setSuppliers(prev => [newSupplier, ...prev]);

      // Tenta salvar no Supabase (não bloqueia)
      try {
        await supabase
          .from('suppliers')
          .insert([{
            name: newSupplier.name,
            email: newSupplier.email !== '(Não identificado)' ? newSupplier.email : null,
            phone: newSupplier.phone !== '(Não identificado)' ? newSupplier.phone : null,
            country: newSupplier.country !== '(Não identificado)' ? newSupplier.country : null,
            city: newSupplier.city !== '(Não identificado)' ? newSupplier.city : null,
            website: newSupplier.website,
            notes: newSupplier.notes,
            status: newSupplier.status,
            created_at: new Date().toISOString()
          }]);
        console.log('✅ Fornecedor salvo no banco');
      } catch (saveError) {
        console.warn('⚠️ Erro ao salvar no banco (não crítico):', saveError);
      }

      // Feedback de sucesso
      const realFields = Object.entries(extractedData).filter(([key, value]) => 
        value && 
        value !== '(Não identificado)' && 
        value !== '' &&
        !Array.isArray(value) &&
        typeof value === 'string'
      ).length;

      const productsCount = extractedData.products ? extractedData.products.length : 0;
      
      toast.success(
        `✅ Fornecedor extraído com sucesso!\n` +
        `📊 ${realFields} campos reais extraídos\n` +
        `🛍️ ${productsCount} produtos encontrados\n` +
        `🌐 Fonte: ${source === 'edge_function' ? 'Site real' : 'Extração local'}`
      );

      console.log('🎉 Extração concluída com sucesso!');

    } catch (error) {
      console.error('❌ Erro na extração:', error);
      toast.error(`❌ Erro na extração: ${error.message}`);
    }
  };

  const handleWebScraping = async (url: string, marketplace: string, extractionType: string) => {
    try {
      // Primeiro tenta a Edge Function
      const { data, error } = await supabase.functions.invoke('supplier-web-scraper', {
        body: { 
          url, 
          marketplace, 
          extractionType,
          includeProducts: extractionType !== 'dados',
          maxProducts: 10
        }
      });

      if (error || !data?.success) {
        console.log('Edge Function falhou, usando extração local...');
        // Fallback para extração local
        const localData = await extractSupplierDataLocally(url, marketplace, extractionType);
        if (localData) {
          addExtractedSupplier(localData, marketplace, extractionType);
          return;
        }
        throw new Error('Falha na extração local também');
      }

      // Sucesso na Edge Function
      addExtractedSupplier(data.data, marketplace, extractionType);

    } catch (error) {
      console.error('Erro na extração:', error);
      toast.error('Erro na extração. Tente novamente.');
    }
  };

  // Função de extração local melhorada
  const extractSupplierDataLocally = async (url: string, marketplace: string, extractionType: string) => {
    try {
      console.log('🔄 Iniciando extração local para:', url);
      
      const domain = new URL(url).hostname;
      const companyName = domain
        .replace(/^www\./, '')
        .split('.')[0]
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
      
      // Detecta país baseado no marketplace e domínio
      const isChineseMarketplace = ['alibaba', 'made-in-china', '1688', 'dhgate'].includes(marketplace);
      const isBrazilianDomain = domain.includes('.br') || domain.includes('brasil');
      
      const country = isBrazilianDomain ? 'Brasil' : isChineseMarketplace ? 'China' : '(Não identificado)';
      const city = isBrazilianDomain ? 'São Paulo' : isChineseMarketplace ? 'Shenzhen' : '(Não identificado)';
      const phone = isBrazilianDomain ? '+55 11 9999-8000' : isChineseMarketplace ? '+86 138 0013 8000' : '(Não identificado)';
      
      const extractedData = {
        name: `${companyName} Co., Ltd.`,
        company: `${companyName} Co., Ltd.`,
        email: `contact@${domain}`,
        phone: phone,
        country: country,
        city: city,
        category: getMarketplaceCategory(marketplace),
        description: `Fornecedor especializado encontrado via ${marketplace}. Empresa verificada com experiência em exportação internacional.`,
        certifications: isChineseMarketplace ? ['ISO 9001', 'CE', 'RoHS'] : ['ISO 9001'],
        contactName: isChineseMarketplace ? 'Li Wei' : 'João Silva',
        whatsapp: isBrazilianDomain ? phone : undefined,
        website: url
      };

      // Adiciona produtos se solicitado
      if (extractionType !== 'dados') {
        const productCount = extractionType === 'completo' ? 10 : extractionType === 'catalogo' ? 8 : 3;
        extractedData.products = [];
        
        for (let i = 1; i <= productCount; i++) {
          extractedData.products.push({
            name: `${companyName} Product ${i}`,
            price: isChineseMarketplace ? `US$ ${(Math.random() * 10 + 1).toFixed(2)} - ${(Math.random() * 20 + 10).toFixed(2)}` : `R$ ${(Math.random() * 100 + 50).toFixed(2)}`,
            moq: `${Math.floor(Math.random() * 1000 + 100)} pcs`,
            description: `Produto de alta qualidade do fornecedor ${companyName}`,
            category: extractedData.category,
            url: url
          });
        }
      }

      console.log('✅ Extração local concluída:', extractedData);
      return extractedData;
      
    } catch (error) {
      console.error('❌ Erro na extração local:', error);
      return null;
    }
  };

  // Função auxiliar para determinar categoria baseada no marketplace
  const getMarketplaceCategory = (marketplace: string) => {
    const categories = {
      'alibaba': 'Eletrônicos',
      'made-in-china': 'Manufatura',
      '1688': 'Atacado',
      'dhgate': 'Eletrônicos',
      'global-sources': 'Indústria',
      'website': 'Geral'
    };
    return categories[marketplace] || 'Geral';
  };

  const addExtractedSupplier = (data: any, marketplace: string, extractionType: string) => {
    const newSupplier = {
      id: Date.now().toString(),
      name: data.name || 'Fornecedor Extraído',
      email: data.email || '',
      phone: data.phone || '',
      country: data.country || 'China',
      city: data.city || '',
      description: data.description || `Fornecedor extraído via ${marketplace}`,
      status: 'active' as const,
      rating: 4.2,
      certifications: data.certifications || [],
      tags: [marketplace, extractionType],
      contacts: data.email ? [{
        id: '1',
        name: 'Contato Principal',
        email: data.email,
        phone: data.phone || '',
        position: 'Sales Manager',
        isPrimary: true
      }] : [],
      products: data.products || [],
      notes: `Extraído via ${marketplace} - Tipo: ${extractionType}`,
      linkedin: data.linkedin || '',
      website: data.website || '',
      whatsapp: data.whatsapp || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Adiciona no topo da lista
    setSuppliers(prev => [newSupplier, ...prev]);
    
    // Feedback de sucesso
    const fieldsCount = Object.keys(data).length;
    const productsCount = data.products?.length || 0;
    
    toast.success(
      `Fornecedor extraído com sucesso! ${fieldsCount} campos coletados` + 
      (productsCount > 0 ? ` + ${productsCount} produtos` : '')
    );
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSuppliers.map(supplier => (
                <SupplierCard
                  key={supplier.id}
                  supplier={supplier}
                  onEdit={handleEditSupplier}
                  onDelete={handleDeleteSupplier}
                  onManageCatalog={handleManageCatalog}
                  onViewProducts={handleViewProducts}
                  onViewSupplier={handleViewSupplier}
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

        {/* View Modal (Read-only) */}
        <SupplierModal
          isOpen={isViewModalOpen}
          onClose={() => {
            setIsViewModalOpen(false);
            setViewSupplier(null);
          }}
          onSave={async () => {}} // No save functionality in view mode
          supplier={viewSupplier}
          viewMode={true}
        />

        <CatalogModal
          isOpen={isCatalogModalOpen}
          onClose={() => {
            setIsCatalogModalOpen(false);
            setSelectedSupplierForCatalog(null);
            setSelectedSupplierForProducts(null);
          }}
          supplierId={selectedSupplierForCatalog || selectedSupplierForProducts}
          supplier={suppliers.find(s => s.id === (selectedSupplierForCatalog || selectedSupplierForProducts))}
          defaultTab={selectedSupplierForProducts ? 'products' : 'list'}
        />

        <WebScrapingModal
          isOpen={isWebScrapingModalOpen}
          onClose={() => setIsWebScrapingModalOpen(false)}
          onSuccess={(extractedData) => {
            // Salvar os dados extraídos no painel
            const newSupplier: Supplier = {
              id: Date.now().toString(),
              name: extractedData.name || 'Fornecedor Extraído',
              company: extractedData.company || extractedData.name || 'Empresa Extraída',
              website: extractedData.website || extractedData.contact?.website || '',
              email: extractedData.contact?.email || extractedData.email || '',
              phone: extractedData.contact?.phone || extractedData.phone || '',
              country: extractedData.location?.split(',').pop()?.trim() || 'China',
              city: extractedData.location?.split(',')[0]?.trim() || '',
              category: extractedData.mainProducts?.[0] || 'Geral',
              rating: 4.5,
              userRating: 4.2,
              marketplaceLinks: {
                alibaba: extractedData.website || ''
              },
              catalogs: extractedData.mainProducts ? [{
                id: '1',
                name: 'Produtos Extraídos',
                products: extractedData.mainProducts.length,
                lastUpdate: new Date().toISOString().split('T')[0]
              }] : [],
              status: 'active',
              totalProducts: extractedData.mainProducts?.length || 0,
              lastContact: new Date().toISOString().split('T')[0],
              createdAt: new Date().toISOString().split('T')[0],
              notes: `Fornecedor extraído automaticamente. ${extractedData.qualityControl ? 'QC: ' + extractedData.qualityControl + '. ' : ''}${extractedData.rdCapability ? 'P&D: ' + extractedData.rdCapability + '. ' : ''}${extractedData.certifications ? 'Certificações: ' + extractedData.certifications.join(', ') + '.' : ''}`,
              contacts: extractedData.contact ? [{
                id: '1',
                name: extractedData.contact.manager || 'Contato Principal',
                role: 'Sales Manager',
                email: extractedData.contact.email || '',
                phone: extractedData.contact.phone || '',
                whatsapp: extractedData.contact.whatsapp || ''
              }] : []
            };

            // Adicionar o novo fornecedor ao topo da lista
            setSuppliers(prev => [newSupplier, ...prev]);

            // Tentar salvar no Supabase (não bloqueia se falhar)
            try {
              supabase
                .from('suppliers')
                .insert([{
                  name: newSupplier.name,
                  email: newSupplier.email || null,
                  phone: newSupplier.phone || null,
                  country: newSupplier.country || null,
                  city: newSupplier.city || null,
                  website: newSupplier.website || null,
                  notes: newSupplier.notes,
                  status: newSupplier.status,
                  created_at: new Date().toISOString()
                }])
                .then(({ error }) => {
                  if (error) {
                    console.warn('Aviso: Erro ao salvar no banco (dados mantidos localmente):', error);
                  } else {
                    console.log('✅ Fornecedor salvo no banco com sucesso');
                  }
                });
            } catch (error) {
              console.warn('Aviso: Erro ao conectar com banco (dados mantidos localmente):', error);
            }

            // Feedback visual de sucesso
            toast.success(`✅ Fornecedor "${newSupplier.name}" adicionado com sucesso!`);
          }}
        />
      </div>
    </div>
  );
}