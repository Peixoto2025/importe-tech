
'use client';

import { useState } from 'react';

interface Contact {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  whatsapp?: string;
}

interface Supplier {
  id: string;
  name: string;
  companyName: string;
  website: string;
  rating: number;
  userRating: number;
  country: string;
  city: string;
  category: string;
  yearsInBusiness: number;
  employeeCount: string;
  mainProducts: string[];
  certifications: string[];
  minOrderValue: number;
  paymentTerms: string[];
  leadTime: string;
  contacts: Contact[];
  isFavorite: boolean;
  businessStatus: 'verified' | 'unverified' | 'premium';
  lastNegotiation: string;
  totalOrders: number;
  averageOrderValue: number;
  notes: string;
  extractedInfo: {
    description: string;
    foundedYear: number;
    specialties: string[];
    markets: string[];
  };
}

interface SupplierCardProps {
  supplier: Supplier;
  onEdit: (supplier: Supplier) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string, isFavorite: boolean) => void;
  onSendRFQ?: (supplier: Supplier) => void;
  onExtractData?: (supplierId: string) => void;
  onRatingChange?: (id: string, rating: number) => void;
  selected?: boolean;
  onSelect?: (id: string, selected: boolean) => void;
}

export default function SupplierCard({
  supplier,
  onEdit,
  onDelete,
  onToggleFavorite,
  onSendRFQ,
  onExtractData,
  onRatingChange,
  selected = false,
  onSelect
}: SupplierCardProps) {
  const [showActions, setShowActions] = useState(false);
  const [isContacting, setIsContacting] = useState(false);
  const [isFavoriting, setIsFavoriting] = useState(false);

  const handleToggleFavorite = async () => {
    if (onToggleFavorite && supplier.id) {
      setIsFavoriting(true);
      try {
        await onToggleFavorite(supplier.id, !supplier.isFavorite);
      } finally {
        setIsFavoriting(false);
      }
    }
  };

  const handleContact = async () => {
    setIsContacting(true);
    try {
      // Simular contato
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert(`Mensagem enviada para ${supplier.name}!`);
    } finally {
      setIsContacting(false);
    }
  };

  const handleRFQ = () => {
    if (onSendRFQ) {
      onSendRFQ(supplier);
    } else {
      alert(`Criando RFQ para ${supplier.name}...`);
    }
  };

  const handleRatingClick = (rating: number) => {
    if (onRatingChange && supplier.id) {
      onRatingChange(supplier.id, rating);
    }
  };

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onSelect && supplier.id) {
      onSelect(supplier.id, e.target.checked);
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(supplier);
    }
  };

  const handleDelete = () => {
    if (onDelete && supplier.id && confirm('Tem certeza que deseja excluir este fornecedor?')) {
      onDelete(supplier.id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800';
      case 'premium':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return 'ri-verified-badge-fill';
      case 'premium':
        return 'ri-vip-crown-fill';
      default:
        return 'ri-building-line';
    }
  };

  const renderStars = (rating: number, interactive = false, onStarClick?: (rating: number) => void) => {
    return Array.from({ length: 5 }, (_, i) => (
      <i
        key={i}
        className={`ri-star-${i < rating ? 'fill' : 'line'} text-yellow-500 ${interactive ? 'cursor-pointer hover:text-yellow-600' : ''}`}
        onClick={() => interactive && onStarClick && onStarClick(i + 1)}
      ></i>
    ));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              {onSelect && (
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={handleSelect}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              )}
              <h3 className="text-lg font-semibold text-gray-900">{supplier.name}</h3>
              <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(supplier.businessStatus)}`}>
                <i className={`${getStatusIcon(supplier.businessStatus)} mr-1`}></i>
                {supplier.businessStatus === 'verified' ? 'Verificado' : supplier.businessStatus === 'premium' ? 'Premium' : 'Não Verificado'}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-1">{supplier.companyName}</p>
            <p className="text-sm text-gray-500">
              <i className="ri-map-pin-line mr-1"></i>
              {supplier.city}, {supplier.country}
            </p>
          </div>

          <button
            onClick={handleToggleFavorite}
            disabled={isFavoriting}
            className={`p-2 rounded-lg transition-colors ${
              supplier.isFavorite
                ? 'text-red-500 hover:bg-red-50'
                : 'text-gray-400 hover:bg-gray-50 hover:text-red-500'
            } ${isFavoriting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {isFavoriting ? (
              <i className="ri-loader-4-line animate-spin text-xl"></i>
            ) : (
              <i className={`${supplier.isFavorite ? 'ri-heart-fill' : 'ri-heart-line'} text-xl`}></i>
            )}
          </button>
        </div>

        {/* Ratings */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <span className="text-sm text-gray-600">Marketplace:</span>
              <div className="flex items-center">
                {renderStars(supplier.rating)}
                <span className="ml-1 text-sm text-gray-700">{supplier.rating.toFixed(1)}</span>
              </div>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-sm text-gray-600">Sua Avaliação:</span>
              <div className="flex items-center">
                {renderStars(supplier.userRating, true, handleRatingClick)}
                <span className="ml-1 text-sm text-gray-700">{supplier.userRating.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Business Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Categoria:</span>
            <p className="font-medium text-gray-900">{supplier.category}</p>
          </div>
          <div>
            <span className="text-gray-600">Anos no Mercado:</span>
            <p className="font-medium text-gray-900">{supplier.yearsInBusiness} anos</p>
          </div>
          <div>
            <span className="text-gray-600">Funcionários:</span>
            <p className="font-medium text-gray-900">{supplier.employeeCount}</p>
          </div>
          <div>
            <span className="text-gray-600">Pedido Mínimo:</span>
            <p className="font-medium text-gray-900">${supplier.minOrderValue.toLocaleString()}</p>
          </div>
        </div>

        {/* Main Products */}
        <div>
          <span className="text-sm text-gray-600 block mb-2">Principais Produtos:</span>
          <div className="flex flex-wrap gap-1">
            {supplier.mainProducts.slice(0, 3).map((product, index) => (
              <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
                {product}
              </span>
            ))}
            {supplier.mainProducts.length > 3 && (
              <span className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded-full">
                +{supplier.mainProducts.length - 3} mais
              </span>
            )}
          </div>
        </div>

        {/* Certificações */}
        {supplier.certifications && supplier.certifications.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Certificações</h4>
            <div className="flex flex-wrap gap-1">
              {supplier.certifications.map((cert) => (
                <span
                  key={cert}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
                >
                  <i className="ri-award-line mr-1"></i>
                  {cert}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Business Stats */}
        <div className="flex items-center justify-between text-sm bg-gray-50 rounded-lg p-3">
          <div className="text-center">
            <p className="font-semibold text-gray-900">{supplier.totalOrders}</p>
            <p className="text-gray-600">Pedidos</p>
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-900">${supplier.averageOrderValue.toLocaleString()}</p>
            <p className="text-gray-600">Valor Médio</p>
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-900">{supplier.leadTime}</p>
            <p className="text-gray-600">Lead Time</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleContact}
            disabled={isContacting}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isContacting ? (
              <>
                <i className="ri-loader-4-line animate-spin mr-2"></i>
                Enviando...
              </>
            ) : (
              <>
                <i className="ri-mail-line mr-2"></i>
                Contatar
              </>
            )}
          </button>
          
          <button
            onClick={handleToggleFavorite}
            disabled={isFavoriting}
            className={`px-4 py-2 border rounded-lg whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
              supplier.isFavorite 
                ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100' 
                : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            {isFavoriting ? (
              <i className="ri-loader-4-line animate-spin"></i>
            ) : (
              <i className={`${supplier.isFavorite ? 'ri-heart-fill' : 'ri-heart-line'}`}></i>
            )}
          </button>
          
          <button
            onClick={handleRFQ}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 whitespace-nowrap cursor-pointer transition-colors"
          >
            <i className="ri-file-list-line"></i>
          </button>
        </div>

        {/* Contacts Toggle */}
        <button
          onClick={() => setShowActions(!showActions)}
          className="w-full flex items-center justify-between p-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
        >
          <span>Contatos ({supplier.contacts.length})</span>
          <i className={`ri-arrow-${showActions ? 'up' : 'down'}-s-line`}></i>
        </button>

        {/* Contacts List */}
        {showActions && (
          <div className="space-y-2 bg-gray-50 rounded-lg p-3">
            {supplier.contacts.map((contact) => (
              <div key={contact.id} className="flex items-center justify-between p-2 bg-white rounded border">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{contact.name}</p>
                  <p className="text-sm text-gray-600">{contact.role}</p>
                  <div className="flex items-center space-x-3 mt-1">
                    {contact.phone && (
                      <a href={`tel:${contact.phone}`} className="text-xs text-blue-600 hover:text-blue-700">
                        <i className="ri-phone-line mr-1"></i>
                        {contact.phone}
                      </a>
                    )}
                    {contact.email && (
                      <a href={`mailto:${contact.email}`} className="text-xs text-blue-600 hover:text-blue-700">
                        <i className="ri-mail-line mr-1"></i>
                        {contact.email}
                      </a>
                    )}
                  </div>
                </div>
                {contact.whatsapp && (
                  <a
                    href={`https://wa.me/${contact.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    <i className="ri-whatsapp-line text-lg"></i>
                  </a>
                )}
              </div>
            ))}

            {/* Management Actions */}
            <div className="flex justify-between items-center pt-3 border-t">
              <div className="flex space-x-2">
                <button
                  onClick={() => onEdit(supplier)}
                  className="text-blue-600 hover:text-blue-800 cursor-pointer"
                  title="Editar"
                >
                  <i className="ri-edit-line"></i>
                </button>

                {onExtractData && (
                  <button
                    onClick={() => onExtractData(supplier.id)}
                    className="text-purple-600 hover:text-purple-800 cursor-pointer"
                    title="Extrair dados do website"
                  >
                    <i className="ri-global-line"></i>
                  </button>
                )}

                <button
                  onClick={() => window.open(supplier.website, '_blank')}
                  className="text-blue-600 hover:text-blue-800 cursor-pointer"
                  title="Visitar Website"
                >
                  <i className="ri-external-link-line"></i>
                </button>

                <button
                  onClick={handleDelete}
                  className="text-red-600 hover:text-red-800 cursor-pointer"
                  title="Excluir"
                >
                  <i className="ri-delete-bin-line"></i>
                </button>
              </div>

              {/* Last Activity */}
              <div className="text-xs text-gray-500">
                <i className="ri-time-line mr-1"></i>
                Última negociação: {supplier.lastNegotiation}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
