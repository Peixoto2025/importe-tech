'use client';

import { useState } from 'react';
import Button from '../../../components/ui/Button';

interface FilterOptions {
  searchQuery: string;
  category: string;
  country: string;
  rating: number;
  businessStatus: string;
  isFavorite: boolean;
  sortBy: 'name' | 'rating' | 'lastNegotiation' | 'totalOrders';
  sortOrder: 'asc' | 'desc';
}

interface SupplierFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  totalSuppliers: number;
  filteredCount: number;
}

export default function SupplierFilters({ 
  filters, 
  onFiltersChange, 
  totalSuppliers, 
  filteredCount 
}: SupplierFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const updateFilter = (key: keyof FilterOptions, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFiltersChange({
      searchQuery: '',
      category: '',
      country: '',
      rating: 0,
      businessStatus: '',
      isFavorite: false,
      sortBy: 'name',
      sortOrder: 'asc'
    });
  };

  const countries = [
    'China',
    'Índia',
    'Turquia',
    'Vietnã',
    'Tailândia',
    'Bangladesh',
    'Coreia do Sul',
    'Taiwan'
  ];

  const categories = [
    'Eletrônicos',
    'Vestuário',
    'Casa e Decoração',
    'Esportes',
    'Beleza',
    'Automotivo',
    'Industrial',
    'Brinquedos'
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
        <input
          type="text"
          placeholder="Buscar fornecedores por nome, empresa ou produtos..."
          value={filters.searchQuery}
          onChange={(e) => updateFilter('searchQuery', e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {filters.searchQuery && (
          <button
            onClick={() => updateFilter('searchQuery', '')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <i className="ri-close-line"></i>
          </button>
        )}
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => updateFilter('isFavorite', !filters.isFavorite)}
          className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            filters.isFavorite
              ? 'bg-red-100 text-red-700 border-red-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          } border`}
        >
          <i className={`${filters.isFavorite ? 'ri-heart-fill' : 'ri-heart-line'} mr-1`}></i>
          Favoritos
        </button>

        <select
          value={filters.businessStatus}
          onChange={(e) => updateFilter('businessStatus', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
        >
          <option value="">Todos os Status</option>
          <option value="verified">Verificados</option>
          <option value="premium">Premium</option>
          <option value="unverified">Não Verificados</option>
        </select>

        <select
          value={filters.category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
        >
          <option value="">Todas as Categorias</option>
          {categories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center px-3 py-2 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <i className="ri-filter-3-line mr-1"></i>
          Filtros Avançados
          <i className={`ri-arrow-${showAdvanced ? 'up' : 'down'}-s-line ml-1`}></i>
        </button>
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="border-t pt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                País
              </label>
              <select
                value={filters.country}
                onChange={(e) => updateFilter('country', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
              >
                <option value="">Todos os Países</option>
                {countries.map((country) => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Avaliação Mínima
              </label>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => updateFilter('rating', i + 1)}
                      className={`text-xl ${
                        i < filters.rating ? 'text-yellow-500' : 'text-gray-300'
                      } hover:text-yellow-400 transition-colors`}
                    >
                      <i className="ri-star-fill"></i>
                    </button>
                  ))}
                </div>
                {filters.rating > 0 && (
                  <button
                    onClick={() => updateFilter('rating', 0)}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Limpar
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordenar por
              </label>
              <div className="flex space-x-2">
                <select
                  value={filters.sortBy}
                  onChange={(e) => updateFilter('sortBy', e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8"
                >
                  <option value="name">Nome</option>
                  <option value="rating">Avaliação</option>
                  <option value="lastNegotiation">Última Negociação</option>
                  <option value="totalOrders">Total de Pedidos</option>
                </select>
                <button
                  onClick={() => updateFilter('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <i className={`ri-sort-${filters.sortOrder === 'asc' ? 'asc' : 'desc'}`}></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Count and Clear */}
      <div className="flex items-center justify-between pt-4 border-t">
        <div className="text-sm text-gray-600">
          Mostrando {filteredCount} de {totalSuppliers} fornecedores
          {filteredCount !== totalSuppliers && (
            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
              Filtrado
            </span>
          )}
        </div>
        
        {(filters.searchQuery || filters.category || filters.country || filters.rating > 0 || 
          filters.businessStatus || filters.isFavorite) && (
          <Button variant="outline" size="sm" onClick={clearFilters}>
            <i className="ri-close-line mr-1"></i>
            Limpar Filtros
          </Button>
        )}
      </div>
    </div>
  );
}