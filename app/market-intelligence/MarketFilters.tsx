'use client';

interface MarketFiltersProps {
  filters: {
    state: string;
    industry: string;
    segment: string;
    marginMin: number;
    period: string;
    ncmCode: string;
  };
  onFiltersChange: (filters: any) => void;
}

export default function MarketFilters({ filters, onFiltersChange }: MarketFiltersProps) {
  const handleFilterChange = (key: string, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFiltersChange({
      state: 'todos',
      industry: 'todos',
      segment: 'todos',
      marginMin: 0,
      period: '30',
      ncmCode: ''
    });
  };

  const states = [
    { value: 'todos', label: 'Todos os Estados', icms: null },
    { value: 'AC', label: 'Acre', icms: 17 },
    { value: 'AL', label: 'Alagoas', icms: 17 },
    { value: 'AP', label: 'Amapá', icms: 18 },
    { value: 'AM', label: 'Amazonas', icms: 18 },
    { value: 'BA', label: 'Bahia', icms: 18 },
    { value: 'CE', label: 'Ceará', icms: 18 },
    { value: 'DF', label: 'Distrito Federal', icms: 18 },
    { value: 'ES', label: 'Espírito Santo', icms: 17 },
    { value: 'GO', label: 'Goiás', icms: 17 },
    { value: 'MA', label: 'Maranhão', icms: 18 },
    { value: 'MT', label: 'Mato Grosso', icms: 17 },
    { value: 'MS', label: 'Mato Grosso do Sul', icms: 17 },
    { value: 'MG', label: 'Minas Gerais', icms: 18 },
    { value: 'PA', label: 'Pará', icms: 17 },
    { value: 'PB', label: 'Paraíba', icms: 18 },
    { value: 'PR', label: 'Paraná', icms: 18 },
    { value: 'PE', label: 'Pernambuco', icms: 18 },
    { value: 'PI', label: 'Piauí', icms: 18 },
    { value: 'RJ', label: 'Rio de Janeiro', icms: 20 },
    { value: 'RN', label: 'Rio Grande do Norte', icms: 18 },
    { value: 'RS', label: 'Rio Grande do Sul', icms: 18 },
    { value: 'RO', label: 'Rondônia', icms: 17.5 },
    { value: 'RR', label: 'Roraima', icms: 17 },
    { value: 'SC', label: 'Santa Catarina', icms: 17 },
    { value: 'SP', label: 'São Paulo', icms: 18 },
    { value: 'SE', label: 'Sergipe', icms: 18 },
    { value: 'TO', label: 'Tocantins', icms: 18 }
  ];

  const industries = [
    { value: 'todos', label: 'Todas as Indústrias' },
    { value: 'eletronicos', label: 'Eletrônicos e Tecnologia' },
    { value: 'textil', label: 'Têxtil e Confecções' },
    { value: 'automotivo', label: 'Automotivo e Peças' },
    { value: 'casa-decoracao', label: 'Casa e Decoração' },
    { value: 'saude-beleza', label: 'Saúde e Beleza' },
    { value: 'esporte-lazer', label: 'Esporte e Lazer' },
    { value: 'industrial', label: 'Máquinas e Equipamentos' },
    { value: 'alimenticio', label: 'Produtos Alimentícios' }
  ];

  const segments = [
    { value: 'todos', label: 'Todos os Segmentos' },
    { value: 'b2b', label: 'B2B (Empresarial)' },
    { value: 'b2c', label: 'B2C (Consumidor Final)' },
    { value: 'marketplace', label: 'Marketplace/E-commerce' },
    { value: 'varejo', label: 'Varejo Físico' },
    { value: 'distribuicao', label: 'Distribuição' }
  ];

  const periods = [
    { value: '7', label: 'Últimos 7 dias' },
    { value: '30', label: 'Últimos 30 dias' },
    { value: '90', label: 'Últimos 3 meses' },
    { value: '180', label: 'Últimos 6 meses' },
    { value: '365', label: 'Último ano' }
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Filtros de Análise</h3>
        <button
          onClick={clearFilters}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          <i className="ri-refresh-line mr-1"></i>
          Limpar Filtros
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Estado */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <i className="ri-map-pin-line mr-2"></i>
            Estado
          </label>
          <select
            value={filters.state}
            onChange={(e) => handleFilterChange('state', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm pr-8"
          >
            {states.map(state => (
              <option key={state.value} value={state.value}>
                {state.icms ? `${state.label} (ICMS: ${state.icms}%)` : state.label}
              </option>
            ))}
          </select>
          {filters.state !== 'todos' && (
            <div className="mt-1 text-xs text-blue-600">
              <i className="ri-information-line mr-1"></i>
              ICMS de referência: {states.find(s => s.value === filters.state)?.icms}%
            </div>
          )}
        </div>

        {/* Indústria */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <i className="ri-building-line mr-2"></i>
            Indústria
          </label>
          <select
            value={filters.industry}
            onChange={(e) => handleFilterChange('industry', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm pr-8"
          >
            {industries.map(industry => (
              <option key={industry.value} value={industry.value}>
                {industry.label}
              </option>
            ))}
          </select>
        </div>

        {/* Segmento */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <i className="ri-group-line mr-2"></i>
            Segmento
          </label>
          <select
            value={filters.segment}
            onChange={(e) => handleFilterChange('segment', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm pr-8"
          >
            {segments.map(segment => (
              <option key={segment.value} value={segment.value}>
                {segment.label}
              </option>
            ))}
          </select>
        </div>

        {/* Margem Mínima */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <i className="ri-percent-line mr-2"></i>
            Margem Mínima
          </label>
          <div className="relative">
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={filters.marginMin}
              onChange={(e) => handleFilterChange('marginMin', parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0%</span>
              <span className="font-medium text-blue-600">{filters.marginMin}%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Período */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <i className="ri-calendar-line mr-2"></i>
            Período de Análise
          </label>
          <select
            value={filters.period}
            onChange={(e) => handleFilterChange('period', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm pr-8"
          >
            {periods.map(period => (
              <option key={period.value} value={period.value}>
                {period.label}
              </option>
            ))}
          </select>
        </div>

        {/* Código NCM */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <i className="ri-barcode-line mr-2"></i>
            Código NCM (Opcional)
          </label>
          <input
            type="text"
            placeholder="Ex: 8517.12.31"
            value={filters.ncmCode}
            onChange={(e) => handleFilterChange('ncmCode', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
        </div>
      </div>

      {/* Resumo dos Filtros Ativos */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Filtros Ativos:</h4>
        <div className="flex flex-wrap gap-2">
          {filters.state !== 'todos' && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              Estado: {states.find(s => s.value === filters.state)?.label} 
              {states.find(s => s.value === filters.state)?.icms && 
                ` (ICMS: ${states.find(s => s.value === filters.state)?.icms}%)`
              }
            </span>
          )}
          {filters.industry !== 'todos' && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              Indústria: {industries.find(i => i.value === filters.industry)?.label}
            </span>
          )}
          {filters.segment !== 'todos' && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              Segmento: {segments.find(s => s.value === filters.segment)?.label}
            </span>
          )}
          {filters.marginMin > 0 && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              Margem ≥ {filters.marginMin}%
            </span>
          )}
          {filters.ncmCode && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              NCM: {filters.ncmCode}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}