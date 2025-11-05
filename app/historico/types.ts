
export interface HistoricoItem {
  id: string;
  type: 'solicitacao' | 'simulacao' | 'viabilidade' | 'consultoria';
  title: string;
  description: string;
  status: 'pendente' | 'em-analise' | 'aprovado' | 'rejeitado' | 'concluido';
  priority: 'alta' | 'media' | 'baixa';
  createdAt: string;
  updatedAt: string;
  consultant: string;
  estimatedValue: number;
  company: string;
  city: string;
  ncm: string;
  category: string;
  hasFiles: boolean;
  hasLicenses: boolean;
  products: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    ncm: string;
  }>;
  timeline: Array<{
    date: string;
    status: string;
    type: 'info' | 'success' | 'warning' | 'error';
  }>;
}

export interface HistoricoFilters {
  search: string;
  status: string;
  type: string;
  dateRange: string;
}

export interface AdvancedFilterState {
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
