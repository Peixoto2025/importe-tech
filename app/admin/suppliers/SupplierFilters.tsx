'use client';

interface SupplierFiltersProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  filters: {
    category: string;
    country: string;
    status: string;
    rating: number;
  };
  onFiltersChange: (filters: any) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  suppliersCount: number;
}

export default function SupplierFilters({
  searchTerm,
  onSearchChange,
  filters,
  onFiltersChange,
  sortBy,
  onSortChange,
  suppliersCount
}: SupplierFiltersProps) {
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

  const clearFilters = () => {
    onSearchChange('');
    onFiltersChange({
      category: '',
      country: '',
      status: '',
      rating: 0
    });
    onSortChange('name');
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
      {/* Search Bar */}
      <div className="mb-4">
        <div className="relative">
          <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar fornecedores, empresas ou categorias..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-4">
        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
          <select
            value={filters.category}
            onChange={(e) => onFiltersChange({ ...filters, category: e.target.value })}
            className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="">Todas</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {/* Country Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">País</label>
          <select
            value={filters.country}
            onChange={(e) => onFiltersChange({ ...filters, country: e.target.value })}
            className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="">Todos</option>
            {countries.map(country => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={filters.status}
            onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
            className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="">Todos</option>
            <option value="verified">Verificado</option>
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
          </select>
        </div>

        {/* Rating Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Avaliação Mínima</label>
          <select
            value={filters.rating}
            onChange={(e) => onFiltersChange({ ...filters, rating: Number(e.target.value) })}
            className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value={0}>Qualquer</option>
            <option value={1}>1+ estrelas</option>
            <option value={2}>2+ estrelas</option>
            <option value={3}>3+ estrelas</option>
            <option value={4}>4+ estrelas</option>
            <option value={5}>5 estrelas</option>
          </select>
        </div>

        {/* Sort */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ordenar por</label>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="name">Nome A-Z</option>
            <option value="rating">Maior Avaliação</option>
            <option value="products">Mais Produtos</option>
            <option value="recent">Contato Recente</option>
          </select>
        </div>
      </div>

      {/* Results and Clear */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {suppliersCount} fornecedor{suppliersCount !== 1 ? 'es' : ''} encontrado{suppliersCount !== 1 ? 's' : ''}
        </p>
        
        <button
          onClick={clearFilters}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
        >
          <i className="ri-refresh-line mr-1"></i>
          Limpar Filtros
        </button>
      </div>
    </div>
  );
}