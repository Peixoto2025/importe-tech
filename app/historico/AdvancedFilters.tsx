
'use client';

import { useState, useEffect } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

interface FilterState {
  status: string[];
  type: string[];
  dateRange: {
    start: string;
    end: string;
    preset: string;
  };
  priority: string[];
  value: {
    min: string;
    max: string;
  };
  ncm: string;
  category: string[];
  consultant: string[];
  company: string;
  city: string;
  hasFiles: boolean | null;
  hasLicenses: boolean | null;
}

interface AdvancedFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onApplyFilters: () => void;
  onClearFilters: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function AdvancedFilters({
  filters,
  onFiltersChange,
  onApplyFilters,
  onClearFilters,
  isOpen,
  onClose
}: AdvancedFiltersProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  useEffect(() => {
    // Contar filtros ativos
    let count = 0;
    if (localFilters.status.length > 0) count++;
    if (localFilters.type.length > 0) count++;
    if (localFilters.dateRange.start || localFilters.dateRange.end) count++;
    if (localFilters.priority.length > 0) count++;
    if (localFilters.value.min || localFilters.value.max) count++;
    if (localFilters.ncm) count++;
    if (localFilters.category.length > 0) count++;
    if (localFilters.consultant.length > 0) count++;
    if (localFilters.company) count++;
    if (localFilters.city) count++;
    if (localFilters.hasFiles !== null) count++;
    if (localFilters.hasLicenses !== null) count++;
    
    setActiveFiltersCount(count);
  }, [localFilters]);

  const updateFilter = (key: keyof FilterState, value: any) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const updateArrayFilter = (key: keyof FilterState, value: string, checked: boolean) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: checked 
        ? [...(prev[key] as string[]), value]
        : (prev[key] as string[]).filter(item => item !== value)
    }));
  };

  const setDatePreset = (preset: string) => {
    const today = new Date();
    let start = '';
    let end = today.toISOString().split('T')[0];

    switch (preset) {
      case 'hoje':
        start = end;
        break;
      case '7dias':
        start = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        break;
      case '30dias':
        start = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        break;
      case '90dias':
        start = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        break;
      case '6meses':
        start = new Date(today.getFullYear(), today.getMonth() - 6, today.getDate()).toISOString().split('T')[0];
        break;
      case '1ano':
        start = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate()).toISOString().split('T')[0];
        break;
      default:
        start = '';
        end = '';
    }

    updateFilter('dateRange', { start, end, preset });
  };

  const handleApply = () => {
    onFiltersChange(localFilters);
    onApplyFilters();
    onClose();
  };

  const handleClear = () => {
    const clearedFilters: FilterState = {
      status: [],
      type: [],
      dateRange: { start: '', end: '', preset: '' },
      priority: [],
      value: { min: '', max: '' },
      ncm: '',
      category: [],
      consultant: [],
      company: '',
      city: '',
      hasFiles: null,
      hasLicenses: null
    };
    setLocalFilters(clearedFilters);
    onFiltersChange(clearedFilters);
    onClearFilters();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50" onClick={onClose}>
      <div className="flex justify-center items-start pt-8 px-4">
        <div 
          className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-purple-50">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <i className="ri-filter-3-line mr-2 text-blue-600"></i>
                  Filtros Avançados
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Refine sua busca com múltiplos critérios
                  {activeFiltersCount > 0 && (
                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                      {activeFiltersCount} filtro(s) ativo(s)
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 p-2"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Status e Tipo */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-4">
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <i className="ri-flag-line mr-2 text-green-500"></i>
                  Status
                </h3>
                <div className="space-y-2">
                  {[
                    { value: 'pendente', label: 'Pendente', color: 'yellow' },
                    { value: 'em-analise', label: 'Em Análise', color: 'blue' },
                    { value: 'aprovado', label: 'Aprovado', color: 'green' },
                    { value: 'rejeitado', label: 'Rejeitado', color: 'red' },
                    { value: 'concluido', label: 'Concluído', color: 'gray' }
                  ].map(status => (
                    <label key={status.value} className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localFilters.status.includes(status.value)}
                        onChange={(e) => updateArrayFilter('status', status.value, e.target.checked)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm flex items-center">
                        <span className={`w-2 h-2 rounded-full mr-2 bg-${status.color}-500`}></span>
                        {status.label}
                      </span>
                    </label>
                  ))}
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <i className="ri-file-list-line mr-2 text-purple-500"></i>
                  Tipo de Solicitação
                </h3>
                <div className="space-y-2">
                  {[
                    { value: 'solicitacao', label: 'Solicitação de Importação' },
                    { value: 'simulacao', label: 'Simulação de Custos' },
                    { value: 'viabilidade', label: 'Análise de Viabilidade' },
                    { value: 'consultoria', label: 'Consultoria Especializada' }
                  ].map(type => (
                    <label key={type.value} className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localFilters.type.includes(type.value)}
                        onChange={(e) => updateArrayFilter('type', type.value, e.target.checked)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">{type.label}</span>
                    </label>
                  ))}
                </div>
              </Card>
            </div>

            {/* Período */}
            <Card className="p-4">
              <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                <i className="ri-calendar-line mr-2 text-blue-500"></i>
                Período
              </h3>
              
              {/* Presets */}
              <div className="flex flex-wrap gap-2 mb-4">
                {[
                  { value: 'hoje', label: 'Hoje' },
                  { value: '7dias', label: 'Últimos 7 dias' },
                  { value: '30dias', label: 'Últimos 30 dias' },
                  { value: '90dias', label: 'Últimos 90 dias' },
                  { value: '6meses', label: 'Últimos 6 meses' },
                  { value: '1ano', label: 'Último ano' }
                ].map(preset => (
                  <button
                    key={preset.value}
                    onClick={() => setDatePreset(preset.value)}
                    className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                      localFilters.dateRange.preset === preset.value
                        ? 'bg-blue-100 text-blue-800 border-blue-300'
                        : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Datas customizadas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Data de Início
                  </label>
                  <input
                    type="date"
                    value={localFilters.dateRange.start}
                    onChange={(e) => updateFilter('dateRange', {
                      ...localFilters.dateRange,
                      start: e.target.value,
                      preset: ''
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Data de Fim
                  </label>
                  <input
                    type="date"
                    value={localFilters.dateRange.end}
                    onChange={(e) => updateFilter('dateRange', {
                      ...localFilters.dateRange,
                      end: e.target.value,
                      preset: ''
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>
            </Card>

            {/* Prioridade e Valor */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-4">
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <i className="ri-alarm-warning-line mr-2 text-orange-500"></i>
                  Prioridade
                </h3>
                <div className="space-y-2">
                  {[
                    { value: 'alta', label: 'Alta', color: 'red' },
                    { value: 'media', label: 'Média', color: 'yellow' },
                    { value: 'baixa', label: 'Baixa', color: 'green' }
                  ].map(priority => (
                    <label key={priority.value} className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localFilters.priority.includes(priority.value)}
                        onChange={(e) => updateArrayFilter('priority', priority.value, e.target.checked)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm flex items-center">
                        <span className={`w-2 h-2 rounded-full mr-2 bg-${priority.color}-500`}></span>
                        {priority.label}
                      </span>
                    </label>
                  ))}
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <i className="ri-money-dollar-circle-line mr-2 text-green-500"></i>
                  Faixa de Valor (BRL)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mínimo
                    </label>
                    <input
                      type="text"
                      value={localFilters.value.min}
                      onChange={(e) => updateFilter('value', {
                        ...localFilters.value,
                        min: e.target.value
                      })}
                      placeholder="R$ 0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Máximo
                    </label>
                    <input
                      type="text"
                      value={localFilters.value.max}
                      onChange={(e) => updateFilter('value', {
                        ...localFilters.value,
                        max: e.target.value
                      })}
                      placeholder="R$ 999.999"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                </div>
              </Card>
            </div>

            {/* NCM e Categoria */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-4">
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <i className="ri-barcode-line mr-2 text-indigo-500"></i>
                  Código NCM
                </h3>
                <input
                  type="text"
                  value={localFilters.ncm}
                  onChange={(e) => updateFilter('ncm', e.target.value)}
                  placeholder="Ex: 8517.12.31"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Digite parte do código NCM
                </p>
              </Card>

              <Card className="p-4">
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <i className="ri-price-tag-line mr-2 text-pink-500"></i>
                  Categoria
                </h3>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {[
                    'Eletrônicos',
                    'Informática',
                    'Vestuário',
                    'Casa e Decoração',
                    'Esportes',
                    'Automotivo',
                    'Beleza e Cuidados',
                    'Ferramentas',
                    'Brinquedos'
                  ].map(category => (
                    <label key={category} className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localFilters.category.includes(category)}
                        onChange={(e) => updateArrayFilter('category', category, e.target.checked)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">{category}</span>
                    </label>
                  ))}
                </div>
              </Card>
            </div>

            {/* Consultor e Localização */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-4">
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <i className="ri-user-line mr-2 text-teal-500"></i>
                  Consultor Responsável
                </h3>
                <div className="space-y-2">
                  {[
                    'Carlos Silva',
                    'Ana Santos',
                    'Roberto Lima',
                    'Mariana Costa',
                    'Pedro Oliveira'
                  ].map(consultant => (
                    <label key={consultant} className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localFilters.consultant.includes(consultant)}
                        onChange={(e) => updateArrayFilter('consultant', consultant, e.target.checked)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">{consultant}</span>
                    </label>
                  ))}
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <i className="ri-map-pin-line mr-2 text-red-500"></i>
                  Localização
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Empresa
                    </label>
                    <input
                      type="text"
                      value={localFilters.company}
                      onChange={(e) => updateFilter('company', e.target.value)}
                      placeholder="Nome da empresa"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cidade
                    </label>
                    <input
                      type="text"
                      value={localFilters.city}
                      onChange={(e) => updateFilter('city', e.target.value)}
                      placeholder="Ex: São Paulo - SP"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                </div>
              </Card>
            </div>

            {/* Filtros Especiais */}
            <Card className="p-4">
              <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                <i className="ri-settings-line mr-2 text-gray-500"></i>
                Filtros Especiais
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Possui Anexos
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="hasFiles"
                        checked={localFilters.hasFiles === true}
                        onChange={() => updateFilter('hasFiles', true)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">Sim</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="hasFiles"
                        checked={localFilters.hasFiles === false}
                        onChange={() => updateFilter('hasFiles', false)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">Não</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="hasFiles"
                        checked={localFilters.hasFiles === null}
                        onChange={() => updateFilter('hasFiles', null)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">Todos</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Requer Licenças
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="hasLicenses"
                        checked={localFilters.hasLicenses === true}
                        onChange={() => updateFilter('hasLicenses', true)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">Sim</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="hasLicenses"
                        checked={localFilters.hasLicenses === false}
                        onChange={() => updateFilter('hasLicenses', false)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">Não</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="hasLicenses"
                        checked={localFilters.hasLicenses === null}
                        onChange={() => updateFilter('hasLicenses', null)}
                        className="mr-2 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">Todos</span>
                    </label>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Footer */}
          <div className="p-6 border-t bg-gray-50 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {activeFiltersCount > 0 ? (
                <span className="flex items-center">
                  <i className="ri-filter-line mr-1"></i>
                  {activeFiltersCount} filtro(s) configurado(s)
                </span>
              ) : (
                <span>Nenhum filtro ativo</span>
              )}
            </div>

            <div className="flex space-x-3">
              <Button variant="outline" onClick={handleClear}>
                <i className="ri-refresh-line mr-2"></i>
                Limpar Tudo
              </Button>
              <Button onClick={handleApply}>
                <i className="ri-check-line mr-2"></i>
                Aplicar Filtros
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
