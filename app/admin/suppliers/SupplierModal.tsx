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
}

export default function SupplierModal({
  isOpen,
  onClose,
  onSave,
  supplier
}: SupplierModalProps) {
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  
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

    setExtracting(true);
    try {
      // Simular extração de dados
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const mockExtractedData = {
        name: 'TechSource Electronics',
        company: 'TechSource Electronics Co., Ltd.',
        email: 'contact@techsource.com',
        phone: '+86 755 1234 5678',
        country: 'China',
        city: 'Shenzhen',
        category: 'Eletrônicos'
      };

      setFormData(prev => ({
        ...prev,
        name: prev.name || mockExtractedData.name,
        company: prev.company || mockExtractedData.company,
        email: prev.email || mockExtractedData.email,
        phone: prev.phone || mockExtractedData.phone,
        country: prev.country || mockExtractedData.country,
        city: prev.city || mockExtractedData.city,
        category: prev.category || mockExtractedData.category
      }));

      alert('Dados extraídos com sucesso!');
    } catch (error) {
      console.error('Erro ao extrair dados:', error);
      alert('Erro ao extrair dados. Tente novamente.');
    } finally {
      setExtracting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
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
              {supplier ? 'Editar Fornecedor' : 'Novo Fornecedor'}
            </h2>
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
                      onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="https://exemplo.com"
                      required
                    />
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
                  </div>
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
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      required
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
                      onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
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
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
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
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  {/* País */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      País
                    </label>
                    <select
                      value={formData.country}
                      onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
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
                      onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  {/* Categoria */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Categoria
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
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
                      onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' | 'verified' }))}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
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
                        onClick={() => setFormData(prev => ({ ...prev, userRating: i + 1 }))}
                        className={`text-2xl ${i < formData.userRating ? 'text-yellow-500' : 'text-gray-300'} hover:text-yellow-400 transition-colors cursor-pointer`}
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
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    rows={4}
                    maxLength={500}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                    placeholder="Observações sobre o fornecedor..."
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
                        Adicione os links das lojas do fornecedor nos diferentes marketplaces para facilitar o acesso e monitoramento.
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
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        marketplaceLinks: { ...prev.marketplaceLinks, alibaba: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="https://exemplo.en.alibaba.com"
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
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        marketplaceLinks: { ...prev.marketplaceLinks, aliexpress: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="https://exemplo.aliexpress.com"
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
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        marketplaceLinks: { ...prev.marketplaceLinks, amazon: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="https://amazon.com/stores/exemplo"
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
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        marketplaceLinks: { ...prev.marketplaceLinks, mercadolivre: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="https://loja.mercadolivre.com.br/exemplo"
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
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        marketplaceLinks: { ...prev.marketplaceLinks, shopee: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="https://shopee.com.br/exemplo"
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
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addContact}
                  >
                    <i className="ri-add-line mr-2"></i>
                    Adicionar Contato
                  </Button>
                </div>

                {formData.contacts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <i className="ri-contacts-line text-4xl mb-2"></i>
                    <p>Nenhum contato adicionado</p>
                    <p className="text-sm">Clique em "Adicionar Contato" para começar</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {formData.contacts.map((contact, index) => (
                      <div key={contact.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-medium text-gray-900">Contato {index + 1}</h4>
                          <button
                            type="button"
                            onClick={() => removeContact(index)}
                            className="text-red-600 hover:text-red-800 cursor-pointer"
                          >
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                            <input
                              type="text"
                              value={contact.name}
                              onChange={(e) => updateContact(index, 'name', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Cargo</label>
                            <input
                              type="text"
                              value={contact.role}
                              onChange={(e) => updateContact(index, 'role', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                              type="email"
                              value={contact.email}
                              onChange={(e) => updateContact(index, 'email', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                            <input
                              type="tel"
                              value={contact.phone}
                              onChange={(e) => updateContact(index, 'phone', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp (opcional)</label>
                            <input
                              type="tel"
                              value={contact.whatsapp || ''}
                              onChange={(e) => updateContact(index, 'whatsapp', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                              placeholder="+55 11 99999-9999"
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
                Cancelar
              </Button>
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
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}