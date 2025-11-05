
'use client';

import { useState, useEffect, useId } from 'react';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';

interface Contact {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  whatsapp?: string;
  is_primary?: boolean;
  position?: string;
}

/* -------------------------------------------------------------------------- */
/*                         Supplier Form Types                               */
/* -------------------------------------------------------------------------- */
interface SupplierFormData {
  name: string;
  company: string;
  website: string;
  country: string;
  city: string;
  categories: string[];
  main_products: string[];
  personal_rating: number;
  is_verified: boolean;
  is_premium: boolean;
  is_favorite: boolean;
  company_description?: string;
  certifications: string[];
  years_experience: number;
  employee_count: string;
  notes?: string;
  newProduct?: string; // auxiliary field used only while adding a product
}

/* -------------------------------------------------------------------------- */
/*                         Modal Props Interface                               */
/* -------------------------------------------------------------------------- */
interface SupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (supplier: SupplierFormData, contacts: Contact[]) => Promise<void>;
  supplier?: {
    id?: string;
    name: string;
    company: string;
    website?: string;
    country: string;
    city?: string;
    categories: string[];
    main_products: string[];
    personal_rating?: number;
    marketplace_rating?: number;
    is_verified: boolean;
    is_premium: boolean;
    is_favorite: boolean;
    company_description?: string;
    certifications: string[];
    years_experience?: number;
    employee_count?: string;
  } | null;
}

/* -------------------------------------------------------------------------- */
/*                         Main Modal Component                                 */
/* -------------------------------------------------------------------------- */
export function SupplierModal({
  isOpen,
  onClose,
  onSave,
  supplier,
}: SupplierModalProps) {
  const uniqueId = useId();

  /* --------------------------- UI State ----------------------------------- */
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractedInfo, setExtractedInfo] = useState<null | {
    description: string;
    foundedYear: number;
    specialties: string[];
    markets: string[];
    companyName: string;
    location: string;
    employeeRange: string;
    certifications: string[];
  }>(null);

  const [formData, setFormData] = useState<SupplierFormData>({
    name: '',
    company: '',
    website: '',
    country: '',
    city: '',
    categories: [],
    main_products: [],
    personal_rating: 0,
    is_verified: false,
    is_premium: false,
    is_favorite: false,
    company_description: '',
    certifications: [],
    years_experience: 0,
    employee_count: '',
    notes: '',
    newProduct: '',
  });

  const [contacts, setContacts] = useState<Contact[]>([
    { id: `${uniqueId}-contact-1`, name: '', position: '', email: '', phone: '', whatsapp: '', is_primary: true },
  ]);

  /* --------------------------- Effects ------------------------------------ */
  useEffect(() => {
    if (supplier) {
      setFormData({
        name: supplier.name || '',
        company: supplier.company || '',
        website: supplier.website || '',
        country: supplier.country || '',
        city: supplier.city || '',
        categories: supplier.categories || [],
        main_products: supplier.main_products || [],
        personal_rating: supplier.personal_rating || 0,
        is_verified: supplier.is_verified || false,
        is_premium: supplier.is_premium || false,
        is_favorite: supplier.is_favorite || false,
        company_description: supplier.company_description || '',
        certifications: supplier.certifications || [],
        years_experience: supplier.years_experience || 0,
        employee_count: supplier.employee_count || '',
        notes: '',
        newProduct: '',
      });

      // In a real implementation you would fetch the contacts of the supplier.
      // For now we just keep the default placeholder contact.
    } else {
      // Reset to defaults when creating a new supplier
      setFormData({
        name: '',
        company: '',
        website: '',
        country: '',
        city: '',
        categories: [],
        main_products: [],
        personal_rating: 0,
        is_verified: false,
        is_premium: false,
        is_favorite: false,
        company_description: '',
        certifications: [],
        years_experience: 0,
        employee_count: '',
        notes: '',
        newProduct: '',
      });
      setContacts([{ id: `${uniqueId}-contact-${Date.now()}`, name: '', position: '', email: '', phone: '', whatsapp: '', is_primary: true }]);
    }
  }, [supplier, isOpen, uniqueId]);

  /* --------------------------- Handlers ----------------------------------- */

  // Save supplier + contacts
  const handleSave = async () => {
    try {
      setLoading(true);
      await onSave(formData, contacts);
    } catch (error) {
      console.error('Error saving supplier:', error);
    } finally {
      setLoading(false);
    }
  };

  // Simulated extraction of website data
  const handleExtractWebsiteInfo = async () => {
    if (!formData.website) {
      alert('Por favor, insira o link da loja primeiro');
      return;
    }

    setExtracting(true);
    try {
      // Simulate a network request
      await new Promise(resolve => setTimeout(resolve, 3000));

      const mockExtractedInfo = {
        description:
          'Empresa especializada em eletrônicos e acessórios com mais de 10 anos de experiência no mercado internacional.',
        foundedYear: 2012,
        specialties: ['Eletrônicos', 'Acessórios', 'Componentes'],
        markets: ['América do Norte', 'Europa', 'Ásia'],
        companyName: 'TechSource Electronics Co., Ltd.',
        location: 'Shenzhen, China',
        employeeRange: '50-100',
        certifications: ['ISO 9001', 'CE', 'FCC', 'RoHS'],
      };

      setExtractedInfo(mockExtractedInfo);

      // Auto‑fill form fields where appropriate
      setFormData(prev => ({
        ...prev,
        company: prev.company || mockExtractedInfo.companyName,
        city: prev.city || 'Shenzhen',
        country: prev.country || 'China',
        categories:
          prev.categories.length === 0 ? mockExtractedInfo.specialties : prev.categories,
        main_products:
          prev.main_products.length === 0 ? mockExtractedInfo.specialties : prev.main_products,
      }));
    } catch (error) {
      console.error('Erro ao extrair informações:', error);
      alert('Erro ao extrair informações do website. Tente novamente.');
    } finally {
      setExtracting(false);
    }
  };

  const addProduct = () => {
    if (!formData.newProduct) return;
    if (formData.main_products.length >= 5) return;
    if (formData.main_products.includes(formData.newProduct)) return;

    setFormData(prev => ({
      ...prev,
      main_products: [...prev.main_products, prev.newProduct as string],
      newProduct: '',
    }));
  };

  const removeProduct = (index: number) => {
    setFormData(prev => ({
      ...prev,
      main_products: prev.main_products.filter((_, i) => i !== index),
    }));
  };

  const addContact = () => {
    if (contacts.length >= 5) return;
    setContacts(prev => [
      ...prev,
      {
        id: `${uniqueId}-contact-${Date.now()}`,
        name: '',
        position: '',
        email: '',
        phone: '',
        whatsapp: '',
        is_primary: false,
      },
    ]);
  };

  const removeContact = (index: number) => {
    setContacts(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.website) {
      alert('Nome e website são obrigatórios');
      return;
    }

    handleSave();
    onClose();
  };

  /* --------------------------- Render ------------------------------------ */
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {supplier ? 'Editar Fornecedor' : 'Adicionar Fornecedor'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <Card title="Informações Básicas">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nome */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome do Fornecedor *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                    onChange={e => setFormData(prev => ({ ...prev, company: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Website */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website da Loja *
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="url"
                      value={formData.website}
                      onChange={e => setFormData(prev => ({ ...prev, website: e.target.value }))}
                      placeholder="https://exemplo.com"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleExtractWebsiteInfo}
                      disabled={extracting}
                    >
                      {extracting ? (
                        <>
                          <div className="animate-spin w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full mr-2"></div>
                          Extraindo...
                        </>
                      ) : (
                        <>
                          <i className="ri-magic-line mr-2"></i>
                          Extrair Info
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* País */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    País
                  </label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={e => setFormData(prev => ({ ...prev, country: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Cidade */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={e => setFormData(prev => ({ ...prev, city: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Categoria */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categoria
                  </label>
                  <select
                    value={formData.categories.join(',')}
                    onChange={e =>
                      setFormData(prev => ({ ...prev, categories: e.target.value ? e.target.value.split(',') : [] }))
                    }
                    className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecione uma categoria</option>
                    <option value="Eletrônicos">Eletrônicos</option>
                    <option value="Vestuário">Vestuário</option>
                    <option value="Casa e Decoração">Casa e Decoração</option>
                    <option value="Esportes">Esportes</option>
                    <option value="Beleza">Beleza</option>
                    <option value="Automotivo">Automotivo</option>
                    <option value="Industrial">Industrial</option>
                  </select>
                </div>

                {/* Avaliação */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sua Avaliação
                  </label>
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, personal_rating: i + 1 }))}
                        className={`text-2xl ${i < formData.personal_rating ? 'text-yellow-500' : 'text-gray-300'} hover:text-yellow-400 transition-colors`}
                      >
                        <i className="ri-star-fill"></i>
                      </button>
                    ))}
                    <span className="ml-2 text-sm text-gray-600">
                      {formData.personal_rating > 0 ? `${formData.personal_rating}/5` : 'Não avaliado'}
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Extracted Information (conditionally rendered) */}
            {extractedInfo && (
              <Card title="Informações Extraídas do Website" className="bg-green-50 border-green-200">
                <div className="space-y-3">
                  <div>
                    <span className="text-sm font-medium text-gray-700">Descrição:</span>
                    <p className="text-sm text-gray-600 mt-1">{extractedInfo.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm font-medium text-gray-700">Fundada em:</span>
                      <p className="text-sm text-gray-600">{extractedInfo.foundedYear}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-700">Funcionários:</span>
                      <p className="text-sm text-gray-600">{extractedInfo.employeeRange}</p>
                    </div>
                  </div>

                  <div>
                    <span className="text-sm font-medium text-gray-700">Mercados Atendidos:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {extractedInfo.markets.map((market, idx) => (
                        <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                          {market}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-sm font-medium text-gray-700">Certificações:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {extractedInfo.certifications.map((cert, idx) => (
                        <span key={idx} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Main Products */}
            <Card title="Principais Produtos">
              <div className="space-y-3">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={formData.newProduct ?? ''}
                    onChange={e => setFormData(prev => ({ ...prev, newProduct: e.target.value }))}
                    placeholder="Digite um produto"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addProduct())}
                  />
                  <Button type="button" onClick={addProduct} size="sm">
                    <i className="ri-add-line mr-1"></i>
                    Adicionar
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {formData.main_products.map((product, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full"
                    >
                      {product}
                      <button
                        type="button"
                        onClick={() => removeProduct(idx)}
                        className="ml-2 text-blue-600 hover:text-blue-800"
                      >
                        <i className="ri-close-line text-sm"></i>
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </Card>

            {/* Contacts */}
            <Card title="Contatos">
              <div className="space-y-4">
                {/* Form for a new contact (always the last entry in the array) */}
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Adicionar Novo Contato</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Nome"
                      value={contacts[contacts.length - 1]?.name ?? ''}
                      onChange={e =>
                        setContacts(prev =>
                          prev.map((c, i) => (i === contacts.length - 1 ? { ...c, name: e.target.value } : c))
                        )
                      }
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                      type="text"
                      placeholder="Cargo"
                      value={contacts[contacts.length - 1]?.position ?? ''}
                      onChange={e =>
                        setContacts(prev =>
                          prev.map((c, i) => (i === contacts.length - 1 ? { ...c, position: e.target.value } : c))
                        )
                      }
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                      type="tel"
                      placeholder="Telefone"
                      value={contacts[contacts.length - 1]?.phone ?? ''}
                      onChange={e =>
                        setContacts(prev =>
                          prev.map((c, i) => (i === contacts.length - 1 ? { ...c, phone: e.target.value } : c))
                        )
                      }
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={contacts[contacts.length - 1]?.email ?? ''}
                      onChange={e =>
                        setContacts(prev =>
                          prev.map((c, i) => (i === contacts.length - 1 ? { ...c, email: e.target.value } : c))
                        )
                      }
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                      type="tel"
                      placeholder="WhatsApp (opcional)"
                      value={contacts[contacts.length - 1]?.whatsapp ?? ''}
                      onChange={e =>
                        setContacts(prev =>
                          prev.map((c, i) => (i === contacts.length - 1 ? { ...c, whatsapp: e.target.value } : c))
                        )
                      }
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <Button type="button" onClick={addContact} size="sm">
                      <i className="ri-add-line mr-1"></i>
                      Adicionar Contato
                    </Button>
                  </div>
                </div>

                {/* List already added contacts (excluding the temporary "new" one) */}
                {contacts.length > 1 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-900">Contatos Cadastrados</h4>
                    {contacts.map((c, idx) => (
                      <div key={c.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{c.name}</p>
                          <p className="text-sm text-gray-600">{c.position}</p>
                          <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500">
                            {c.phone && (
                              <span>
                                <i className="ri-phone-line mr-1"></i>
                                {c.phone}
                              </span>
                            )}
                            {c.email && (
                              <span>
                                <i className="ri-mail-line mr-1"></i>
                                {c.email}
                              </span>
                            )}
                            {c.whatsapp && (
                              <span className="text-green-600">
                                <i className="ri-whatsapp-line mr-1"></i>
                                WhatsApp
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeContact(idx)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* Observações */}
            <Card title="Observações">
              <textarea
                value={formData.notes}
                onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Adicione observações sobre este fornecedor..."
                rows={4}
                maxLength={500}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <div className="text-right text-xs text-gray-500 mt-1">
                {formData.notes?.length ?? 0}/500 caracteres
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                <i className="ri-save-line mr-2"></i>
                {supplier ? 'Salvar Alterações' : 'Adicionar Fornecedor'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* Export both as named and default for convenience */
export default SupplierModal;
