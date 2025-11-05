
'use client';

import { useState } from 'react';

interface AddSupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (supplierData: any) => Promise<void>;
  onExtractFromUrl: (url: string) => Promise<any>;
}

export default function AddSupplierModal({ isOpen, onClose, onSave, onExtractFromUrl }: AddSupplierModalProps) {
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [currentTab, setCurrentTab] = useState('manual');
  
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    website: '',
    email: '',
    phone: '',
    country: '',
    city: '',
    category: '',
    description: '',
    mainProducts: '',
    certifications: '',
    minOrderValue: '',
    paymentTerms: '',
    leadTime: '',
    yearsInBusiness: '',
    employeeCount: ''
  });

  const [urlExtraction, setUrlExtraction] = useState({
    url: '',
    extractedData: null as any
  });

  const [contacts, setContacts] = useState([
    { name: '', role: '', email: '', phone: '', whatsapp: '' }
  ]);

  const handleExtractFromUrl = async () => {
    if (!urlExtraction.url.trim()) {
      alert('Digite uma URL válida');
      return;
    }

    try {
      setExtracting(true);
      const extractedData = await onExtractFromUrl(urlExtraction.url);
      
      // Preencher formulário com dados extraídos
      setFormData(prev => ({
        ...prev,
        name: extractedData.companyName || prev.name,
        companyName: extractedData.companyName || prev.companyName,
        website: extractedData.website || urlExtraction.url,
        email: extractedData.email || prev.email,
        phone: extractedData.phone || prev.phone,
        description: extractedData.description || prev.description,
        mainProducts: extractedData.products ? extractedData.products.join(', ') : prev.mainProducts,
        country: extractedData.country || prev.country,
        city: extractedData.city || prev.city,
        yearsInBusiness: extractedData.foundedYear ? (new Date().getFullYear() - extractedData.foundedYear).toString() : prev.yearsInBusiness,
        employeeCount: extractedData.employeeCount || prev.employeeCount,
        minOrderValue: extractedData.minOrder || prev.minOrderValue,
        category: extractedData.category || prev.category
      }));

      setUrlExtraction(prev => ({ ...prev, extractedData }));
      setCurrentTab('manual'); // Mudar para aba manual para revisar
      
    } catch (error) {
      console.error('Erro na extração:', error);
      alert('Erro ao extrair dados. Verifique a URL e tente novamente.');
    } finally {
      setExtracting(false);
    }
  };

  const addContact = () => {
    setContacts(prev => [...prev, { name: '', role: '', email: '', phone: '', whatsapp: '' }]);
  };

  const removeContact = (index: number) => {
    setContacts(prev => prev.filter((_, i) => i !== index));
  };

  const updateContact = (index: number, field: string, value: string) => {
    setContacts(prev => prev.map((contact, i) => 
      i === index ? { ...contact, [field]: value } : contact
    ));
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.companyName.trim()) {
      alert('Nome e nome da empresa são obrigatórios');
      return;
    }

    try {
      setLoading(true);
      
      const supplierData = {
        ...formData,
        mainProducts: formData.mainProducts.split(',').map(p => p.trim()).filter(Boolean),
        certifications: formData.certifications.split(',').map(c => c.trim()).filter(Boolean),
        paymentTerms: formData.paymentTerms.split(',').map(p => p.trim()).filter(Boolean),
        minOrderValue: parseFloat(formData.minOrderValue) || 0,
        yearsInBusiness: parseInt(formData.yearsInBusiness) || 0,
        contacts: contacts.filter(contact => contact.name.trim()),
        businessStatus: 'unverified' as const,
        rating: 0,
        userRating: 0,
        isFavorite: false,
        totalOrders: 0,
        averageOrderValue: 0,
        lastNegotiation: 'Nunca',
        notes: ''
      };

      await onSave(supplierData);
      
      // Reset form
      setFormData({
        name: '',
        companyName: '',
        website: '',
        email: '',
        phone: '',
        country: '',
        city: '',
        category: '',
        description: '',
        mainProducts: '',
        certifications: '',
        minOrderValue: '',
        paymentTerms: '',
        leadTime: '',
        yearsInBusiness: '',
        employeeCount: ''
      });
      setContacts([{ name: '', role: '', email: '', phone: '', whatsapp: '' }]);
      setUrlExtraction({ url: '', extractedData: null });
      setCurrentTab('manual');
      
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar fornecedor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Adicionar Novo Fornecedor
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b mb-6">
            <button
              onClick={() => setCurrentTab('url')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors cursor-pointer ${
                currentTab === 'url'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <i className="ri-global-line mr-2"></i>
              Extrair do Website
            </button>
            <button
              onClick={() => setCurrentTab('manual')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors cursor-pointer ${
                currentTab === 'manual'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <i className="ri-edit-line mr-2"></i>
              Preenchimento Manual
            </button>
            <button
              onClick={() => setCurrentTab('contacts')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors cursor-pointer ${
                currentTab === 'contacts'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <i className="ri-contacts-line mr-2"></i>
              Contatos ({contacts.filter(c => c.name.trim()).length})
            </button>
          </div>

          <div className="space-y-6">
            {/* URL Extraction Tab */}
            {currentTab === 'url' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Extrair Informações do Website</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Cole o link do website do fornecedor ou página do marketplace (Alibaba, Made-in-China, etc.) para extrair automaticamente as informações da empresa.
                  </p>
                  
                  <div className="flex gap-3">
                    <input
                      type="url"
                      value={urlExtraction.url}
                      onChange={(e) => setUrlExtraction(prev => ({ ...prev, url: e.target.value }))}
                      placeholder="https://exemplo.com ou https://alibaba.com/supplier/..."
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      onClick={handleExtractFromUrl}
                      disabled={extracting || !urlExtraction.url.trim()}
                      className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {extracting ? (
                        <>
                          <i className="ri-loader-4-line animate-spin mr-2"></i>
                          Extraindo...
                        </>
                      ) : (
                        <>
                          <i className="ri-download-line mr-2"></i>
                          Extrair Dados
                        </>
                      )}
                    </button>
                  </div>

                  {urlExtraction.extractedData && (
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center mb-2">
                        <i className="ri-check-circle-fill text-green-600 mr-2"></i>
                        <span className="font-medium text-green-800">Dados extraídos com sucesso!</span>
                      </div>
                      <p className="text-sm text-green-700">
                        Os campos foram preenchidos automaticamente. Revise as informações na aba "Preenchimento Manual" antes de salvar.
                      </p>
                    </div>
                  )}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Tipos de URLs Suportadas:</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Alibaba.com - Páginas de fornecedores</li>
                    <li>• Made-in-China.com - Perfis de empresas</li>
                    <li>• GlobalSources.com - Páginas de fornecedores</li>
                    <li>• Websites corporativos oficiais</li>
                    <li>• Outras plataformas B2B</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Manual Entry Tab */}
            {currentTab === 'manual' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Informações da Empresa</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome do Fornecedor *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Nome do contato principal"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome da Empresa *
                    </label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                      placeholder="Razão social da empresa"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Website
                    </label>
                    <input
                      type="url"
                      value={formData.website}
                      onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                      placeholder="https://exemplo.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="contato@empresa.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Telefone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+86 138 0013 8000"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      País
                    </label>
                    <input
                      type="text"
                      value={formData.country}
                      onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                      placeholder="China"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cidade
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                      placeholder="Shenzhen"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Categoria
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Selecione uma categoria</option>
                      <option value="Eletrônicos">Eletrônicos</option>
                      <option value="Têxtil">Têxtil</option>
                      <option value="Máquinas">Máquinas</option>
                      <option value="Automotivo">Automotivo</option>
                      <option value="Químicos">Químicos</option>
                      <option value="Alimentos">Alimentos</option>
                      <option value="Construção">Construção</option>
                      <option value="Móveis">Móveis</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descrição da Empresa
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Breve descrição sobre a empresa e seus serviços..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Principais Produtos (separados por vírgula)
                    </label>
                    <input
                      type="text"
                      value={formData.mainProducts}
                      onChange={(e) => setFormData(prev => ({ ...prev, mainProducts: e.target.value }))}
                      placeholder="Smartphones, Tablets, Componentes Eletrônicos"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pedido Mínimo (USD)
                    </label>
                    <input
                      type="number"
                      value={formData.minOrderValue}
                      onChange={(e) => setFormData(prev => ({ ...prev, minOrderValue: e.target.value }))}
                      placeholder="5000"
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Lead Time
                    </label>
                    <input
                      type="text"
                      value={formData.leadTime}
                      onChange={(e) => setFormData(prev => ({ ...prev, leadTime: e.target.value }))}
                      placeholder="15-20 dias"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Anos no Mercado
                    </label>
                    <input
                      type="number"
                      value={formData.yearsInBusiness}
                      onChange={(e) => setFormData(prev => ({ ...prev, yearsInBusiness: e.target.value }))}
                      placeholder="10"
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Número de Funcionários
                    </label>
                    <select
                      value={formData.employeeCount}
                      onChange={(e) => setFormData(prev => ({ ...prev, employeeCount: e.target.value }))}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Selecione</option>
                      <option value="1-10">1-10</option>
                      <option value="11-50">11-50</option>
                      <option value="51-100">51-100</option>
                      <option value="101-500">101-500</option>
                      <option value="500+">500+</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Termos de Pagamento (separados por vírgula)
                    </label>
                    <input
                      type="text"
                      value={formData.paymentTerms}
                      onChange={(e) => setFormData(prev => ({ ...prev, paymentTerms: e.target.value }))}
                      placeholder="T/T, L/C, Western Union"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Certificações (separadas por vírgula)
                    </label>
                    <input
                      type="text"
                      value={formData.certifications}
                      onChange={(e) => setFormData(prev => ({ ...prev, certifications: e.target.value }))}
                      placeholder="ISO 9001, CE, FCC, RoHS"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Contacts Tab */}
            {currentTab === 'contacts' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Contatos</h3>
                  <button
                    onClick={addContact}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm whitespace-nowrap cursor-pointer"
                  >
                    <i className="ri-add-line mr-2"></i>
                    Adicionar Contato
                  </button>
                </div>

                <div className="space-y-4">
                  {contacts.map((contact, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">Contato #{index + 1}</h4>
                        {contacts.length > 1 && (
                          <button
                            onClick={() => removeContact(index)}
                            className="text-red-600 hover:text-red-800 cursor-pointer"
                          >
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={contact.name}
                          onChange={(e) => updateContact(index, 'name', e.target.value)}
                          placeholder="Nome do contato"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <input
                          type="text"
                          value={contact.role}
                          onChange={(e) => updateContact(index, 'role', e.target.value)}
                          placeholder="Cargo/Função"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <input
                          type="email"
                          value={contact.email}
                          onChange={(e) => updateContact(index, 'email', e.target.value)}
                          placeholder="Email"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <input
                          type="tel"
                          value={contact.phone}
                          onChange={(e) => updateContact(index, 'phone', e.target.value)}
                          placeholder="Telefone"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <input
                          type="tel"
                          value={contact.whatsapp}
                          onChange={(e) => updateContact(index, 'whatsapp', e.target.value)}
                          placeholder="WhatsApp (com código do país)"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent md:col-span-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-between pt-6 border-t">
              <div className="text-sm text-gray-600">
                {formData.name && formData.companyName && (
                  <span>✓ Informações básicas preenchidas</span>
                )}
              </div>
              <div className="flex space-x-3">
                <button 
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSave}
                  disabled={loading || !formData.name.trim() || !formData.companyName.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <i className="ri-loader-4-line animate-spin mr-2"></i>
                      Salvando...
                    </>
                  ) : (
                    <>
                      <i className="ri-save-line mr-2"></i>
                      Salvar Fornecedor
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
