
'use client';

import { HistoricoItem } from './types';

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

interface HistoricoFiltersProps {
  items: HistoricoItem[];
  filteredItems: HistoricoItem[];
  onFiltersChange: (filters: FilterState) => void;
}

export default function HistoricoFiltersComponent({ 
  items, 
  filteredItems, 
  onFiltersChange 
}: HistoricoFiltersProps) {

  const handleBasicFilterChange = (key: string, value: string) => {
    // Para filtros básicos, vamos usar um formato simples
    const basicFilters = {
      status: [],
      type: [],
      dateRange: { start: '', end: '', preset: value === 'todos' ? '' : value },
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

    if (key === 'status' && value !== 'todos') {
      basicFilters.status = [value];
    }
    if (key === 'type' && value !== 'todos') {
      basicFilters.type = [value];
    }

    onFiltersChange(basicFilters);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo
          </label>
          <select
            onChange={(e) => handleBasicFilterChange('type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm pr-8"
          >
            <option value="todos">Todos os tipos</option>
            <option value="solicitacao">Solicitações</option>
            <option value="simulacao">Simulações</option>
            <option value="viabilidade">Viabilidade</option>
            <option value="consultoria">Consultoria</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            onChange={(e) => handleBasicFilterChange('status', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm pr-8"
          >
            <option value="todos">Todos os status</option>
            <option value="pendente">Pendente</option>
            <option value="em-analise">Em Análise</option>
            <option value="aprovado">Aprovado</option>
            <option value="rejeitado">Rejeitado</option>
            <option value="concluido">Concluído</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Período
          </label>
          <select
            onChange={(e) => handleBasicFilterChange('dateRange', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm pr-8"
          >
            <option value="todos">Todos os períodos</option>
            <option value="7dias">Últimos 7 dias</option>
            <option value="30dias">Últimos 30 dias</option>
            <option value="90dias">Últimos 90 dias</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {filteredItems.length} resultado(s) de {items.length} total
        </div>
      </div>
    </div>
  );
}
