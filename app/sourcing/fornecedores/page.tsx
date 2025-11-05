
'use client';

import { useState, useEffect } from 'react';
import SupplierCard from './SupplierCard';
import SupplierFilters from './SupplierFilters';
import SupplierModal from './SupplierModal';
import RFQModal from './RFQModal';
import AddSupplierModal from './AddSupplierModal';
import WebScrapingModal from '@/components/suppliers/WebScrapingModal';
import NotificationCenter from '@/components/notifications/NotificationCenter';
import { Button } from '@/components/ui/Button';
import { ApiClient } from '@/lib/api-client';
import { suppliersAPI, Supplier } from '../../../lib/suppliers-api';
import { AuthWrapper } from '../../../components/auth/AuthWrapper';

interface Supplier {
  id: string;
  company: string;
  description: string;
  email: string;
  phone: string;
  website: string;
  location: string;
  tags: string[];
  rating: number;
  is_favorite: boolean;
  created_at: string;
  certifications?: string[];
}

export default function FornecedoresPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    country: '',
    rating: 0,
    verified: false,
    premium: false,
    favorites: false
  });
  const [sortBy, setSortBy] = useState('name');
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [isRFQModalOpen, setIsRFQModalOpen] = useState(false);
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([]);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [showWebScraping, setShowWebScraping] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [extractingData, setExtractingData] = useState(false);
  const [selectedSupplierForExtraction, setSelectedSupplierForExtraction] = useState<string | null>(null);
  const [isAddSupplierModalOpen, setIsAddSupplierModalOpen] = useState(false);

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await suppliersAPI.getSuppliers();
      setSuppliers(data);
      setFilteredSuppliers(data);
    } catch (err) {
      console.error('Error loading suppliers:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar fornecedores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = suppliers.filter(supplier => {
      const matchesSearch =
        supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.main_products.some(product => product.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCategory = !filters.category || supplier.categories.includes(filters.category);

      const matchesCountry = !filters.country || supplier.country === filters.country;

      const matchesRating = filters.rating === 0 || (supplier.personal_rating && supplier.personal_rating >= filters.rating);

      const matchesVerified = !filters.verified || supplier.is_verified;
      const matchesPremium = !filters.premium || supplier.is_premium;
      const matchesFavorites = !filters.favorites || supplier.is_favorite;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesCountry &&
        matchesRating &&
        matchesVerified &&
        matchesPremium &&
        matchesFavorites
      );
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rating':
          return (b.personal_rating || 0) - (a.personal_rating || 0);
        case 'country':
          return a.country.localeCompare(b.country);
        case 'recent':
          return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
        default:
          return 0;
      }
    });

    setFilteredSuppliers(filtered);
  }, [suppliers, searchTerm, filters, sortBy]);

  const handleSupplierSelect = (supplierId: string, selected: boolean) => {
    setSelectedSuppliers(prev =>
      selected ? [...prev, supplierId] : prev.filter(id => id !== supplierId)
    );
  };

  const handleToggleFavorite = async (supplierId: string, isFavorite: boolean) => {
    try {
      await suppliersAPI.toggleFavorite(supplierId, isFavorite);
      setSuppliers(prev =>
        prev.map(supplier =>
          supplier.id === supplierId ? { ...supplier, is_favorite: isFavorite } : supplier
        )
      );
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handleRatingChange = async (supplierId: string, rating: number) => {
    try {
      await suppliersAPI.updateRating(supplierId, rating);
      setSuppliers(prev =>
        prev.map(supplier =>
          supplier.id === supplierId ? { ...supplier, personal_rating: rating } : supplier
        )
      );
    } catch (err) {
      console.error('Error updating rating:', err);
    }
  };

  const handleSupplierSave = async (supplierData: Supplier, contacts: any[]) => {
    try {
      if (editingSupplier) {
        await suppliersAPI.updateSupplier(editingSupplier.id!, supplierData, contacts);
      } else {
        await suppliersAPI.createSupplier(supplierData, contacts);
      }
      await loadSuppliers();
      setIsSupplierModalOpen(false);
      setEditingSupplier(null);
    } catch (err) {
      console.error('Error saving supplier:', err);
      throw err;
    }
  };

  const handleDeleteSupplier = async (supplierId: string) => {
    try {
      await suppliersAPI.deleteSupplier(supplierId);
      await loadSuppliers();
    } catch (err) {
      console.error('Error deleting supplier:', err);
    }
  };

  const handleEditSupplier = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setIsSupplierModalOpen(true);
  };

  const handleRFQSend = async (rfqData: any) => {
    try {
      await suppliersAPI.createRFQ(rfqData, rfqData.items, selectedSuppliers);
      setIsRFQModalOpen(false);
      setSelectedSuppliers([]);
    } catch (err) {
      console.error('Error sending RFQ:', err);
      throw err;
    }
  };

  const handleExtractWebData = async (url: string) => {
    try {
      setExtractingData(true);
      const apiClient = new ApiClient();
      const response = await apiClient.extractSupplierWebInfo(url, selectedSupplierForExtraction || undefined);

      if (response.success) {
        await loadSuppliers();

        alert(`Informações extraídas com sucesso! ${response.extractedFields} campos foram atualizados.`);
        setShowWebScraping(false);
        setSelectedSupplierForExtraction(null);
      }
    } catch (error) {
      console.error('Erro ao extrair dados:', error);
      alert('Erro ao extrair informações do website. Verifique a URL e tente novamente.');
    } finally {
      setExtractingData(false);
    }
  };

  const handleOpenWebScraping = (supplierId?: string) => {
    setSelectedSupplierForExtraction(supplierId || null);
    setShowWebScraping(true);
  };

  const handleAddSupplier = async (supplierData: any) => {
    try {
      await suppliersAPI.createSupplier(supplierData, supplierData.contacts || []);
      await loadSuppliers();
      setIsAddSupplierModalOpen(false);
      alert('Fornecedor adicionado com sucesso!');
    } catch (err) {
      console.error('Error adding supplier:', err);
      throw err;
    }
  };

  const handleExtractFromUrl = async (url: string) => {
    try {
      const apiClient = new ApiClient();
      const response = await apiClient.extractSupplierWebInfo(url);
      
      if (response.success) {
        return {
          companyName: response.companyName,
          website: url,
          email: response.email,
          phone: response.phone,
          description: response.description,
          products: response.products,
          country: response.country,
          city: response.city,
          foundedYear: response.foundedYear,
          employeeCount: response.employeeCount,
          minOrder: response.minOrder,
          category: response.category
        };
      }
      throw new Error('Falha na extração');
    } catch (error) {
      console.error('Erro ao extrair dados:', error);
      throw error;
    }
  };

  const renderContent = () => {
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

    if (error) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-red-500 mb-4">
              <i className="ri-error-warning-line text-4xl"></i>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Erro ao carregar dados</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={loadSuppliers}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 whitespace-nowrap cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Fornecedores</h1>
            <p className="text-gray-600">Gerencie sua rede de fornecedores globais</p>
          </div>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowNotifications(true)}
              className="relative"
            >
              <i className="ri-notification-line mr-2"></i>
              Notificações
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </Button>

            <Button
              variant="outline"
              onClick={() => handleOpenWebScraping()}
            >
              <i className="ri-global-line mr-2"></i>
              Extrair do Web
            </Button>

            <Button onClick={() => setIsAddSupplierModalOpen(true)}>
              <i className="ri-add-line mr-2"></i>
              Novo Fornecedor
            </Button>
          </div>
        </div>

        <SupplierFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filters={filters}
          onFiltersChange={setFilters}
          sortBy={sortBy}
          onSortChange={setSortBy}
          suppliersCount={filteredSuppliers.length}
        />

        {suppliers.length === 0 && !loading ? (
          <div className="text-center py-12">
            <i className="ri-building-line text-4xl text-gray-400 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum fornecedor encontrado</h3>
            <p className="text-gray-600 mb-4">Comece adicionando seu primeiro fornecedor</p>
            <div className="flex justify-center space-x-3">
              <Button onClick={() => setIsAddSupplierModalOpen(true)}>
                Adicionar Fornecedor
              </Button>
              <Button
                variant="outline"
                onClick={() => handleOpenWebScraping()}
              >
                Extrair do Website
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSuppliers.map((supplier) => (
              <SupplierCard
                key={supplier.id}
                supplier={supplier}
                onSelect={handleSupplierSelect}
                onToggleFavorite={handleToggleFavorite}
                onRatingChange={handleRatingChange}
                onEdit={handleEditSupplier}
                onDelete={handleDeleteSupplier}
                onExtractData={() => handleOpenWebScraping(supplier.id)}
                onSendRFQ={(supplier) => {
                  setSelectedSuppliers([supplier.id]);
                  setIsRFQModalOpen(true);
                }}
                selected={selectedSuppliers.includes(supplier.id!)}
              />
            ))}
          </div>
        )}

        <SupplierModal
          isOpen={isSupplierModalOpen}
          onClose={() => {
            setIsSupplierModalOpen(false);
            setEditingSupplier(null);
          }}
          onSave={handleSupplierSave}
          supplier={editingSupplier}
        />

        <AddSupplierModal
          isOpen={isAddSupplierModalOpen}
          onClose={() => setIsAddSupplierModalOpen(false)}
          onSave={handleAddSupplier}
          onExtractFromUrl={handleExtractFromUrl}
        />

        <RFQModal
          isOpen={isRFQModalOpen}
          onClose={() => setIsRFQModalOpen(false)}
          onSend={handleRFQSend}
          selectedSuppliers={selectedSuppliers}
          suppliers={suppliers}
        />

        <WebScrapingModal
          isOpen={showWebScraping}
          onClose={() => {
            setShowWebScraping(false);
            setSelectedSupplierForExtraction(null);
          }}
          onExtract={handleExtractWebData}
          loading={extractingData}
        />

        <NotificationCenter
          isOpen={showNotifications}
          onClose={() => setShowNotifications(false)}
        />
      </div>
    );
  };

  return (
    <AuthWrapper>
      {renderContent()}
    </AuthWrapper>
  );
}
