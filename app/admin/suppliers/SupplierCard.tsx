'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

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

interface SupplierCardProps {
  supplier: {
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
  };
  onEdit: (supplier: any) => void;
  onDelete: (id: string) => void;
  onManageCatalog: (id: string) => void;
  onViewProducts?: (id: string) => void;
  onView?: (supplier: any) => void;
  onRatingChange: (id: string, rating: number) => void;
  onExtractData: (id: string) => void;
}

export default function SupplierCard({
  supplier,
  onEdit,
  onDelete,
  onManageCatalog,
  onViewProducts,
  onView,
  onRatingChange,
  onExtractData
}: SupplierCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [isUpdatingRating, setIsUpdatingRating] = useState(false);
  const [showProducts, setShowProducts] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800';
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return 'ri-verified-badge-fill';
      case 'active':
        return 'ri-checkbox-circle-fill';
      case 'inactive':
        return 'ri-pause-circle-fill';
      default:
        return 'ri-question-mark';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'verified':
        return 'Verificado';
      case 'active':
        return 'Ativo';
      case 'inactive':
        return 'Inativo';
      default:
        return 'Desconhecido';
    }
  };

  const handleRatingChange = async (rating: number) => {
    setIsUpdatingRating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      onRatingChange(supplier.id, rating);
    } finally {
      setIsUpdatingRating(false);
    }
  };

  const renderStars = (rating: number, interactive = false, onStarClick?: (rating: number) => void) => {
    return Array.from({ length: 5 }, (_, i) => (
      <i
        key={i}
        className={`ri-star-${i < rating ? 'fill' : 'line'} text-yellow-500 ${
          interactive ? 'cursor-pointer hover:text-yellow-600 transition-colors' : ''
        } ${isUpdatingRating && interactive ? 'opacity-50' : ''}`}
        onClick={() => interactive && onStarClick && !isUpdatingRating && onStarClick(i + 1)}
      ></i>
    ));
  };

  const getMarketplaceIcon = (marketplace: string) => {
    const icons: { [key: string]: string } = {
      alibaba: 'ri-store-2-line',
      aliexpress: 'ri-shopping-cart-line',
      amazon: 'ri-amazon-line',
      mercadolivre: 'ri-shopping-bag-line',
      shopee: 'ri-store-line'
    };
    return icons[marketplace] || 'ri-global-line';
  };

  const getMarketplaceName = (marketplace: string) => {
    const names: { [key: string]: string } = {
      alibaba: 'Alibaba',
      aliexpress: 'AliExpress',
      amazon: 'Amazon',
      mercadolivre: 'Mercado Livre',  
      shopee: 'Shopee'
    };
    return names[marketplace] || marketplace;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-lg font-semibold text-gray-900 truncate">{supplier.name}</h3>
              <span className={`px-2 py-1 text-xs rounded-full flex items-center ${getStatusColor(supplier.status)}`}>
                <i className={`${getStatusIcon(supplier.status)} mr-1`}></i>
                {getStatusText(supplier.status)}
              </span>
            </div>
            <p className="text-sm text-gray-600 truncate">{supplier.company}</p>
            <p className="text-xs text-gray-500 mt-1">
              <i className="ri-map-pin-line mr-1"></i>
              {supplier.city}, {supplier.country}
            </p>
          </div>
        </div>

        {/* Ratings */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-1">
              <span className="text-gray-600">Marketplace:</span>
              <div className="flex items-center">
                {renderStars(supplier.rating)}
                <span className="ml-1 text-gray-700">{supplier.rating.toFixed(1)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-1 mt-2 text-sm">
            <span className="text-gray-600">Sua Avaliação:</span>
            <div className="flex items-center">
              {renderStars(supplier.userRating, true, handleRatingChange)}
              <span className="ml-1 text-gray-700">
                {supplier.userRating > 0 ? supplier.userRating.toFixed(1) : 'Não avaliado'}
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="text-center">
            <p className="text-xl font-bold text-gray-900">{supplier.totalProducts}</p>
            <p className="text-xs text-gray-600">Produtos</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-gray-900">{supplier.catalogs.length}</p>
            <p className="text-xs text-gray-600">Catálogos</p>
          </div>
        </div>

        {/* Marketplace Links */}
        {Object.keys(supplier.marketplaceLinks).length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Links dos Marketplaces:</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(supplier.marketplaceLinks).map(([marketplace, link]) => (
                link && (
                  <a
                    key={marketplace}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full hover:bg-blue-100 transition-colors cursor-pointer"
                  >
                    <i className={`${getMarketplaceIcon(marketplace)} mr-1`}></i>
                    {getMarketplaceName(marketplace)}
                  </a>
                )
              ))}
            </div>
          </div>
        )}

        {/* Category and Last Contact */}
        <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
          <span className="px-2 py-1 bg-gray-100 rounded-full">{supplier.category}</span>
          <span>Último contato: {new Date(supplier.lastContact).toLocaleDateString('pt-BR')}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mb-4">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onView?.(supplier)}
              className="flex-1"
            >
              <i className="ri-eye-line mr-1"></i>
              Visualizar
            </Button>
            <Button
              size="sm"
              onClick={() => onEdit(supplier)}
              className="flex-1"
            >
              <i className="ri-edit-line mr-1"></i>
              Editar
            </Button>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <Button
            size="sm"
            onClick={() => onViewProducts?.(supplier.id)}
            className="flex-1"
          >
            <i className="ri-eye-line mr-1"></i>
            Ver Produtos
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onManageCatalog(supplier.id)}
            className="flex-1"
          >
            <i className="ri-folder-line mr-1"></i>
            Catálogos
          </Button>
        </div>

        {/* Additional Actions */}
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onExtractData(supplier.id)}
            className="flex-1"
          >
            <i className="ri-refresh-line mr-1"></i>
            Atualizar
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => window.open(supplier.website, '_blank')}
          >
            <i className="ri-external-link-line"></i>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowDetails(!showDetails)}
          >
            <i className={`ri-arrow-${showDetails ? 'up' : 'down'}-s-line`}></i>
          </Button>
        </div>

        {/* Expanded Details */}
        {showDetails && (
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
            {/* Contact Info */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Informações de Contato</h4>
              <div className="space-y-1 text-sm text-gray-600">
                <p><i className="ri-mail-line mr-2"></i>{supplier.email}</p>
                <p><i className="ri-phone-line mr-2"></i>{supplier.phone}</p>
                <p><i className="ri-global-line mr-2"></i>{supplier.website}</p>
              </div>
            </div>

            {/* Contacts */}
            {supplier.contacts.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Contatos ({supplier.contacts.length})</h4>
                <div className="space-y-2">
                  {supplier.contacts.slice(0, 2).map(contact => (
                    <div key={contact.id} className="p-2 bg-gray-50 rounded text-xs">
                      <p className="font-medium">{contact.name} - {contact.role}</p>
                      <div className="flex items-center space-x-3 mt-1 text-gray-600">
                        <span><i className="ri-mail-line mr-1"></i>{contact.email}</span>
                        <span><i className="ri-phone-line mr-1"></i>{contact.phone}</span>
                        {contact.whatsapp && (
                          <a 
                            href={`https://wa.me/${contact.whatsapp}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-green-600 hover:text-green-700 cursor-pointer"
                          >
                            <i className="ri-whatsapp-line mr-1"></i>WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  {supplier.contacts.length > 2 && (
                    <p className="text-xs text-gray-500">
                      +{supplier.contacts.length - 2} contatos adicionais
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Catalogs */}
            {supplier.catalogs.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Catálogos</h4>
                <div className="space-y-1">
                  {supplier.catalogs.map(catalog => (
                    <div key={catalog.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
                      <span className="font-medium">{catalog.name}</span>
                      <div className="flex items-center space-x-2 text-gray-600">
                        <span>{catalog.products} produtos</span>
                        <span>•</span>
                        <span>{new Date(catalog.lastUpdate).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {supplier.notes && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Observações</h4>
                <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{supplier.notes}</p>
              </div>
            )}

            {/* Danger Zone */}
            <div className="pt-3 border-t border-red-200">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDelete(supplier.id)}
                className="text-red-600 border-red-300 hover:bg-red-50 hover:border-red-400"
              >
                <i className="ri-delete-bin-line mr-1"></i>
                Excluir Fornecedor
              </Button>
            </div>
          </div>
        )}

        {/* Produtos extraídos */}
        {supplier.products && supplier.products.length > 0 && (
          <div className="mt-4 border-t pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-700 flex items-center">
                <i className="ri-shopping-bag-line mr-2"></i>
                Produtos ({supplier.products.length})
              </h4>
              <button
                onClick={() => setShowProducts(!showProducts)}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                {showProducts ? 'Ocultar' : 'Ver produtos'}
              </button>
            </div>

            {showProducts && (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {supplier.products.slice(0, 10).map((product: any, index: number) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    {product.image && (
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {product.name || `Produto ${index + 1}`}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-gray-600">
                        {product.price && (
                          <span className="font-medium text-green-600">
                            {product.price}
                          </span>
                        )}
                        {product.moq && (
                          <span>MOQ: {product.moq}</span>
                        )}
                      </div>
                    </div>
                    {product.url && (
                      <a
                        href={product.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800"
                        title="Ver produto original"
                      >
                        <i className="ri-external-link-line"></i>
                      </a>
                    )}
                  </div>
                ))}
                
                {supplier.products.length > 10 && (
                  <div className="text-center py-2">
                    <span className="text-sm text-gray-500">
                      +{supplier.products.length - 10} produtos adicionais
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Informações de extração */}
        {supplier.extraction_type && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>
                Extração: {supplier.extraction_type === 'completo' ? 'Completa' : 
                          supplier.extraction_type === 'catalogo' ? 'Catálogo' : 'Dados'}
              </span>
              {supplier.extracted_at && (
                <span>
                  {new Date(supplier.extracted_at).toLocaleDateString('pt-BR')}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}