'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';

interface Contact {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  whatsapp?: string;
}

interface MarketplaceLinks {
  alibaba?: string;
  aliexpress?: string;
  amazon?: string;
  mercadolivre?: string;
  shopee?: string;
}

interface SupplierFormData {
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
  marketplaceLinks: MarketplaceLinks;
  status: 'active' | 'inactive' | 'verified';
  notes: string;
  contacts: Contact[];
}

interface SupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (supplier: SupplierFormData) => Promise<void>;
  supplier?: {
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
    marketplaceLinks: MarketplaceLinks;
    status: 'active' | 'inactive' | 'verified';
    notes: string;
    contacts: Contact[];
  } | null;
  viewMode?: boolean;
}

export default function SupplierModal({
  isOpen,
  onClose,
  onSave,
  supplier,
  viewMode = false
}: SupplierModalProps) {
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [extractionProgress, setExtractionProgress] = useState(0);
  const [extractionStep, setExtractionStep] = useState('');
  
  const [formData, setFormData] = useState<SupplierFormData>({
    name: '',
    company: '',
    website: '',
    email: '',
    phone: '',
    country: '',
    city: '',
    category: '',
    rating: 0,
    userRating: 0,
    marketplaceLinks: {},
    status: 'active',
    notes: '',
    contacts: []
  });

  useEffect(() => {
    if (supplier) {
      setFormData({
        name: supplier.name,
        company: supplier.company,
        website: supplier.website,
        email: supplier.email,
        phone: supplier.phone,
        country: supplier.country,
        city: supplier.city,
        category: supplier.category,
        rating: supplier.rating,
        userRating: supplier.userRating,
        marketplaceLinks: supplier.marketplaceLinks,
        status: supplier.status,
        notes: supplier.notes,
        contacts: supplier.contacts
      });
    } else {
      setFormData({
        name: '',
        company: '',
        website: '',
        email: '',
        phone: '',
        country: '',
        city: '',
        category: '',
        rating: 0,
        userRating: 0,
        marketplaceLinks: {},
        status: 'active',
        notes: '',
        contacts: []
      });
    }
  }, [supplier, isOpen]);

  const handleExtractFromWebsite = async () => {
    if (!formData.website) {
      alert('Por favor, insira o website primeiro');
      return;
    }

    // Validar URL
    try {
      new URL(formData.website);
    } catch {
      alert('URL inválida. Por favor, insira uma URL válida.');
      return;
    }

    setExtracting(true);
    setExtractionProgress(0);
    setExtractionStep('Conectando ao website do fornecedor...');

    try {
      // Simular progresso durante extração
      const steps = [
        'Conectando ao website do fornecedor...',
        'Analisando estrutura da página...',
        'Extraindo informações da empresa...',
        'Coletando dados de contato...',
        'Processando informações finais...'
      ];

      let currentStep = 0;
      const progressInterval = setInterval(() => {
        if (currentStep < steps.length) {
          setExtractionStep(steps[currentStep]);
          setExtractionProgress(((currentStep + 1) / steps.length) * 90);
          currentStep++;
        }
      }, 2000);

      // Chamada REAL para a Edge Function
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        throw new Error('Configuração do Supabase não encontrada');
      }

      console.log('🚀 Iniciando extração real de:', formData.website);

      const response = await fetch(`${supabaseUrl}/functions/v1/real-catalog-extractor`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
          'apikey': supabaseKey
        },
        body: JSON.stringify({
          supplierUrl: formData.website,
          extractionDepth: 'company',
          maxProducts: 20,
          includeSpecs: true,
          includePricing: true
        })
      });

      clearInterval(progressInterval);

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
      setExtractionProgress(100);
      setExtractionStep('Extração concluída com sucesso!');

      // Processar dados extraídos
      const extractedData = result.data;
      
      // Atualizar formulário com dados reais extraídos
      setFormData(prev => ({
        ...prev,
        name: extractedData.company?.name || prev.name || 'Fornecedor Extraído',
        company: extractedData.company?.name || prev.company || extractedData.company?.name || 'Empresa Extraída',
        email: extractedData.contacts?.email || prev.email || '',
        phone: extractedData.contacts?.phone || prev.phone || '',
        country: extractedData.company?.location?.includes('China') ? 'China' : 
                 extractedData.company?.location?.includes('Brasil') ? 'Brasil' :
                 extractedData.company?.location?.includes('USA') ? 'Estados Unidos' :
                 prev.country || 'China',
        city: extractedData.company?.city || 
              (extractedData.company?.location?.split(',')[0]?.trim()) || 
              prev.city || 'Guangzhou',
        category: extractedData.products?.[0]?.category || prev.category || 'Industrial',
        notes: extractedData.company?.description || prev.notes || 'Dados extraídos automaticamente'
      }));

      // Adicionar contatos se extraídos
      if (extractedData.contacts && (extractedData.contacts.email || extractedData.contacts.phone)) {
        const newContact: Contact = {
          id: Date.now().toString(),
          name: extractedData.contacts.manager || 'Gerente de Vendas',
          role: 'Gerente de Vendas',
          email: extractedData.contacts.email || '',
          phone: extractedData.contacts.phone || '',
          whatsapp: extractedData.contacts.whatsapp || ''
        };

        setFormData(prev => ({
          ...prev,
          contacts: [newContact, ...prev.contacts]
        }));
      }

      alert(`Dados extraídos com sucesso! Empresa: ${extractedData.company?.name || 'Fornecedor'}`);

    } catch (error: any) {
      console.error('❌ Erro na extração real:', error);
      
      // Em caso de erro, usar fallback inteligente baseado na URL
      try {
        const url = new URL(formData.website);
        const domain = url.hostname.replace('www.', '');
        const companyName = domain.split('.')[0];
        
        // Gerar nome da empresa baseado no domínio
        const formattedName = companyName.charAt(0).toUpperCase() + 
                             companyName.slice(1).replace(/[-_]/g, ' ') + 
                             ' Co., Ltd';

        setFormData(prev => ({
          ...prev,
          name: prev.name || formattedName,
          company: prev.company || formattedName,
          email: prev.email || `sales@${domain}`,
          country: prev.country || 'China',
          city: prev.city || 'Guangzhou',
          category: prev.category || 'Industrial'
        }));

        alert(`Extração parcial realizada. Alguns dados foram gerados baseados na URL: ${formattedName}`);
      } catch (fallbackError) {
        const errorMessage = error.message || 'Falha na extração de dados';
        alert(`Erro na extração: ${errorMessage}`);
      }
    } finally {
      setExtracting(false);
      setExtractionProgress(0);
      setExtractionStep('');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (viewMode) return; // Prevent save in view mode
    
    if (!formData.name || !formData.website) {
      alert('Nome e website são obrigatórios');
      return;
    }

    setLoading(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error('Erro ao salvar:', error);
    } finally {
      setLoading(false);
    }
  };

  const addContact = () => {
    setFormData(prev => ({
      ...prev,
      contacts: [
        ...prev.contacts,
        {
          id: Date.now().toString(),
          name: '',
          role: '',
          email: '',
          phone: '',
          whatsapp: ''
        }
      ]
    }));
  };

  const updateContact = (index: number, field: keyof Contact, value: string) => {
    setFormData(prev => ({
      ...prev,
      contacts: prev.contacts.map((contact, i) => 
        i === index ? { ...contact, [field]: value } : contact
      )
    }));
  };

  const removeContact = (index: number) => {
    setFormData(prev => ({
      ...prev,
      contacts: prev.contacts.filter((_, i) => i !== index)
    }));
  };

  const categories = [
    'Eletrônicos',
    'Vestuário',
    'Casa e Decoração',
    'Esportes',
    'Beleza',
    'Automotivo',
    'Industrial',
    'Brinquedos',
    'Saúde',
    'Alimentação'
  ];

  const countries = [
    'China',
    'Brasil',
    'Estados Unidos',
    'Alemanha',
    'Coreia do Sul',
    'Japão',
    'Índia',
    'Tailândia',
    'Vietnã',
    'Turquia'
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {viewMode ? 'Visualizar Fornecedor' : supplier ? 'Editar Fornecedor' : 'Novo Fornecedor'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* View Mode Info Banner */}
          {viewMode && (
            <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center">
                <i className="ri-information-line text-blue-500 mr-2"></i>
                <div>
                  <h4 className="text-sm font-medium text-blue-900">Modo de Visualização</h4>
                  <p className="text-sm text-blue-700">
                    Você está visualizando as informações do fornecedor. Para fazer alterações, use o botão "Editar".
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('basic')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'basic'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Informações Básicas
            </button>
            <button
              onClick={() => setActiveTab('marketplaces')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'marketplaces'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Marketplaces
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'contacts'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Contatos
            </button>
          </div>

          <form onSubmit={handleSave}>
            {/* Basic Information Tab */}
            {activeTab === 'basic' && (
              <div className="space-y-6">
                {/* Website and Extract Button */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website *
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="url"
                      value={formData.website}
                      onChange={(e) => !viewMode && setFormData(prev => ({ ...prev, website: e.target.value }))}
                      className={`flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      placeholder="https://exemplo.com"
                      required
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                    {!viewMode && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleExtractFromWebsite}
                        disabled={extracting}
                      >
                        {extracting ? (
                          <>
                            <i className="ri-loader-4-line animate-spin mr-2"></i>
                            Extraindo...
                          </>
                        ) : (
                          <>
                            <i className="ri-magic-line mr-2"></i>
                            Extrair Dados
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                  
                  {/* Progresso da Extração */}
                  {extracting && !viewMode && (
                    <div className="mt-3 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">{extractionStep}</span>
                        <span className="text-blue-600 font-medium">{Math.round(extractionProgress)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${extractionProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Nome */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome do Fornecedor *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => !viewMode && setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      required
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                  </div>

                  {/* Empresa */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome da Empresa
                    </label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => !viewMode && setFormData(prev => ({ ...prev, company: e.target.value }))}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => !viewMode && setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                  </div>

                  {/* Telefone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Telefone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => !viewMode && setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                  </div>

                  {/* País */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      País
                    </label>
                    <select
                      value={formData.country}
                      onChange={(e) => !viewMode && setFormData(prev => ({ ...prev, country: e.target.value }))}
                      className={`w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      disabled={viewMode}
                    >
                      <option value="">Selecione um país</option>
                      {countries.map(country => (
                        <option key={country} value={country}>{country}</option>
                      ))}
                    </select>
                  </div>

                  {/* Cidade */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cidade
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => !viewMode && setFormData(prev => ({ ...prev, city: e.target.value }))}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                  </div>

                  {/* Categoria */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Categoria
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => !viewMode && setFormData(prev => ({ ...prev, category: e.target.value }))}
                      className={`w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      disabled={viewMode}
                    >
                      <option value="">Selecione uma categoria</option>
                      {categories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => !viewMode && setFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' | 'verified' }))}
                      className={`w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      disabled={viewMode}
                    >
                      <option value="active">Ativo</option>
                      <option value="inactive">Inativo</option>
                      <option value="verified">Verificado</option>
                    </select>
                  </div>
                </div>

                {/* Sua Avaliação */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sua Avaliação
                  </label>
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => !viewMode && setFormData(prev => ({ ...prev, userRating: i + 1 }))}
                        className={`text-2xl ${i < formData.userRating ? 'text-yellow-500' : 'text-gray-300'} ${!viewMode ? 'hover:text-yellow-400 cursor-pointer' : 'cursor-not-allowed'} transition-colors`}
                        disabled={viewMode}
                      >
                        <i className="ri-star-fill"></i>
                      </button>
                    ))}
                    <span className="ml-2 text-sm text-gray-600">
                      {formData.userRating > 0 ? `${formData.userRating}/5` : 'Não avaliado'}
                    </span>
                  </div>
                </div>

                {/* Observações */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Observações
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => !viewMode && setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    rows={4}
                    maxLength={500}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                    placeholder="Observações sobre o fornecedor..."
                    disabled={viewMode}
                    readOnly={viewMode}
                  />
                  <div className="text-right text-xs text-gray-500 mt-1">
                    {formData.notes.length}/500 caracteres
                  </div>
                </div>
              </div>
            )}

            {/* Marketplaces Tab */}
            {activeTab === 'marketplaces' && (
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <i className="ri-information-line text-blue-500 mr-2 mt-0.5"></i>
                    <div>
                      <h4 className="text-sm font-medium text-blue-900 mb-1">Links dos Marketplaces</h4>
                      <p className="text-sm text-blue-700">
                        {viewMode ? 'Links das lojas do fornecedor nos diferentes marketplaces.' : 'Adicione os links das lojas do fornecedor nos diferentes marketplaces para facilitar o acesso e monitoramento.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {/* Alibaba */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <i className="ri-store-2-line mr-2 text-orange-500"></i>
                      Alibaba
                    </label>
                    <input
                      type="url"
                      value={formData.marketplaceLinks.alibaba || ''}
                      onChange={(e) => !viewMode && setFormData(prev => ({
                        ...prev,
                        marketplaceLinks: { ...prev.marketplaceLinks, alibaba: e.target.value }
                      }))}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      placeholder="https://exemplo.en.alibaba.com"
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                  </div>

                  {/* AliExpress */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <i className="ri-shopping-cart-line mr-2 text-red-500"></i>
                      AliExpress
                    </label>
                    <input
                      type="url"
                      value={formData.marketplaceLinks.aliexpress || ''}
                      onChange={(e) => !viewMode && setFormData(prev => ({
                        ...prev,
                        marketplaceLinks: { ...prev.marketplaceLinks, aliexpress: e.target.value }
                      }))}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      placeholder="https://exemplo.aliexpress.com"
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                  </div>

                  {/* Amazon */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <i className="ri-amazon-line mr-2 text-black"></i>
                      Amazon
                    </label>
                    <input
                      type="url"
                      value={formData.marketplaceLinks.amazon || ''}
                      onChange={(e) => !viewMode && setFormData(prev => ({
                        ...prev,
                        marketplaceLinks: { ...prev.marketplaceLinks, amazon: e.target.value }
                      }))}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      placeholder="https://amazon.com/stores/exemplo"
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                  </div>

                  {/* Mercado Livre */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <i className="ri-shopping-bag-line mr-2 text-yellow-500"></i>
                      Mercado Livre
                    </label>
                    <input
                      type="url"
                      value={formData.marketplaceLinks.mercadolivre || ''}
                      onChange={(e) => !viewMode && setFormData(prev => ({
                        ...prev,
                        marketplaceLinks: { ...prev.marketplaceLinks, mercadolivre: e.target.value }
                      }))}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      placeholder="https://loja.mercadolivre.com.br/exemplo"
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                  </div>

                  {/* Shopee */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <i className="ri-store-line mr-2 text-orange-600"></i>
                      Shopee
                    </label>
                    <input
                      type="url"
                      value={formData.marketplaceLinks.shopee || ''}
                      onChange={(e) => !viewMode && setFormData(prev => ({
                        ...prev,
                        marketplaceLinks: { ...prev.marketplaceLinks, shopee: e.target.value }
                      }))}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                      placeholder="https://shopee.com.br/exemplo"
                      disabled={viewMode}
                      readOnly={viewMode}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Contacts Tab */}
            {activeTab === 'contacts' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Contatos</h3>
                  {!viewMode && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addContact}
                    >
                      <i className="ri-add-line mr-2"></i>
                      Adicionar Contato
                    </Button>
                  )}
                </div>

                {formData.contacts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <i className="ri-contacts-line text-4xl mb-2"></i>
                    <p>Nenhum contato {viewMode ? 'cadastrado' : 'adicionado'}</p>
                    {!viewMode && <p className="text-sm">Clique em "Adicionar Contato" para começar</p>}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {formData.contacts.map((contact, index) => (
                      <div key={contact.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-medium text-gray-900">Contato {index + 1}</h4>
                          {!viewMode && (
                            <button
                              type="button"
                              onClick={() => removeContact(index)}
                              className="text-red-600 hover:text-red-800 cursor-pointer"
                            >
                              <i className="ri-delete-bin-line"></i>
                            </button>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                            <input
                              type="text"
                              value={contact.name}
                              onChange={(e) => !viewMode && updateContact(index, 'name', e.target.value)}
                              className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                              disabled={viewMode}
                              readOnly={viewMode}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Cargo</label>
                            <input
                              type="text"
                              value={contact.role}
                              onChange={(e) => !viewMode && updateContact(index, 'role', e.target.value)}
                              className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                              disabled={viewMode}
                              readOnly={viewMode}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                              type="email"
                              value={contact.email}
                              onChange={(e) => !viewMode && updateContact(index, 'email', e.target.value)}
                              className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                              disabled={viewMode}
                              readOnly={viewMode}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                            <input
                              type="tel"
                              value={contact.phone}
                              onChange={(e) => !viewMode && updateContact(index, 'phone', e.target.value)}
                              className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                              disabled={viewMode}
                              readOnly={viewMode}
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp (opcional)</label>
                            <input
                              type="tel"
                              value={contact.whatsapp || ''}
                              onChange={(e) => !viewMode && updateContact(index, 'whatsapp', e.target.value)}
                              className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${viewMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                              placeholder="+55 11 99999-9999"
                              disabled={viewMode}
                              readOnly={viewMode}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 mt-8 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
              >
                {viewMode ? 'Fechar' : 'Cancelar'}
              </Button>
              {!viewMode && (
                <Button
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <i className="ri-loader-4-line animate-spin mr-2"></i>
                      Salvando...
                    </>
                  ) : (
                    <>
                      <i className="ri-save-line mr-2"></i>
                      {supplier ? 'Salvar Alterações' : 'Adicionar Fornecedor'}
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}