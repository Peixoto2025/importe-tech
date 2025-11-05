
import { useState, useEffect } from 'react';

// Cliente para APIs da calculadora de viabilidade

interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

interface SimulationProgress {
  stage: string;
  progress: number;
  message: string;
}

// Constantes para URLs base
const SUPABASE_FUNCTIONS_URL = process.env.NEXT_PUBLIC_SUPABASE_URL 
  ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1`
  : '';

// Função auxiliar para requisições
const request = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export class ApiClient {
  private static readonly BASE_URL = '/api/simulate';
  private static readonly TIMEOUT = 30000; // 30 segundos

  // Simulação Simplificada
  static async createSimplifiedSimulation(data: {
    value_usd: number;
    exchange_rate: number;
    weight_kg: number;
    user_id?: string;
    simulation_name?: string;
  }): Promise<ApiResponse<any>> {
    try {
      const response = await this.fetchWithTimeout(`${this.BASE_URL}/simplified`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorData = await response.json();
        return { error: errorData.error || 'Erro na simulação simplificada' };
      }

      const result = await response.json();
      return { data: result };
    } catch (error) {
      console.error('Erro na API de simulação simplificada:', error);
      return { error: 'Falha na conexão com o servidor' };
    }
  }

  // Simulação Formal
  static async createFormalSimulation(data: {
    importer: {
      company_name: string;
      cnpj: string;
      address: string;
      city: string;
      state: string;
      responsible: string;
    };
    supplier: {
      company_name: string;
      country: string;
      address?: string;
      incoterm: string;
    };
    destination_state: string;
    products: Array<{
      description: string;
      ncm: string;
      quantity: number;
      unit_value: number;
    }>;
    expenses: {
      exchange_rate: number;
      freight: number;
      insurance: number;
      advisory: number;
      other_expenses?: number;
    };
    user_id?: string;
    simulation_name?: string;
  }): Promise<ApiResponse<any>> {
    try {
      // Simular progresso de cálculo para UX melhor
      const progressCallback = this.createProgressCallback();

      progressCallback('Validando dados de entrada...', 10);

      const response = await this.fetchWithTimeout(`${this.BASE_URL}/formal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      progressCallback('Calculando impostos...', 60);

      if (!response.ok) {
        const errorData = await response.json();
        return { error: errorData.error || 'Erro na simulação formal' };
      }

      progressCallback('Finalizando cálculos...', 90);

      const result = await response.json();

      progressCallback('Concluído!', 100);

      return { data: result };
    } catch (error) {
      console.error('Erro na API de simulação formal:', error);
      return { error: 'Falha na conexão com o servidor' };
    }
  }

  // Comparação de Simulações
  static async compareSimulations(data: {
    simulations: Array<{
      id: string;
      type: 'simplified' | 'formal';
      name?: string;
    }>;
    comparison_criteria: {
      focus_on: 'cost' | 'profit' | 'taxes' | 'overall';
      include_detailed_breakdown: boolean;
      state_comparison?: string[];
    };
  }): Promise<ApiResponse<any>> {
    try {
      const response = await this.fetchWithTimeout(`${this.BASE_URL}/compare`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorData = await response.json();
        return { error: errorData.error || 'Erro na comparação de simulações' };
      }

      const result = await response.json();
      return { data: result };
    } catch (error) {
      console.error('Erro na API de comparação:', error);
      return { error: 'Falha na conexão com o servidor' };
    }
  }

  // Buscar Simulação por ID
  static async getSimulation(id: string, type: 'simplified' | 'formal'): Promise<ApiResponse<any>> {
    try {
      const endpoint = type === 'simplified' ? 'simplified' : 'formal';
      const response = await this.fetchWithTimeout(`${this.BASE_URL}/${endpoint}?id=${id}`);

      if (!response.ok) {
        const errorData = await response.json();
        return { error: errorData.error || 'Simulação não encontrada' };
      }

      const result = await response.json();
      return { data: result };
    } catch (error) {
      console.error('Erro ao buscar simulação:', error);
      return { error: 'Falha na conexão com o servidor' };
    }
  }

  // Métricas do Sistema
  static async getMetrics(params: {
    time_period?: 'last_7_days' | 'last_30_days' | 'last_90_days' | 'custom';
    custom_start_date?: string;
    custom_end_date?: string;
    include_user_breakdown?: boolean;
    include_performance_stats?: boolean;
  } = {}): Promise<ApiResponse<any>> {
    try {
      const searchParams = new URLSearchParams();

      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });

      const response = await this.fetchWithTimeout(`${this.BASE_URL}/metrics?${searchParams.toString()}`);

      if (!response.ok) {
        const errorData = await response.json();
        return { error: errorData.error || 'Erro ao buscar métricas' };
      }

      const result = await response.json();
      return { data: result };
    } catch (error) {
      console.error('Erro na API de métricas:', error);
      return { error: 'Falha na conexão com o servidor' };
    }
  }

  // Validação em Tempo Real
  static async validateInput(type: 'simplified' | 'formal', data: any): Promise<ApiResponse<any>> {
    try {
      // Validação local rápida antes de enviar para API
      if (type === 'simplified') {
        return this.validateSimplifiedInput(data);
      } else {
        return this.validateFormalInput(data);
      }
    } catch (error) {
      console.error('Erro na validação de entrada:', error);
      return { error: 'Erro na validação dos dados' };
    }
  }

  // Estimativa de Tempo de Processamento
  static estimateProcessingTime(type: 'simplified' | 'formal', complexity: number = 1): number {
    if (type === 'simplified') {
      return 1000 + (complexity * 200); // 1-3 segundos
    } else {
      return 2000 + (complexity * 500); // 2-10 segundos
    }
  }

  // Exportar Simulação para PDF
  static async exportToPDF(simulationId: string, format: 'detailed' | 'summary' = 'detailed'): Promise<ApiResponse<Blob>> {
    try {
      // Em produção, implementar endpoint específico para PDF
      const response = await this.fetchWithTimeout(`${this.BASE_URL}/export/pdf?id=${simulationId}&format=${format}`);

      if (!response.ok) {
        return { error: 'Erro ao gerar PDF' };
      }

      const pdfBlob = await response.blob();
      return { data: pdfBlob };
    } catch (error) {
      console.error('Erro ao exportar PDF:', error);
      return { error: 'Falha ao gerar PDF' };
    }
  }

  // Extração automática de informações
  async extractSupplierWebInfo(url: string, supplierId?: string) {
    const response = await fetch(`${this.BASE_URL}/functions/v1/supplier-web-scraper`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ url, supplierId })
    });

    if (!response.ok) {
      throw new Error('Erro ao extrair informações do website');
    }

    return response.json();
  }

  // Sistema de comunicação
  async sendEmail(data: {
    to: string;
    subject: string;
    body: string;
    rfqId?: string;
  }) {
    const response = await fetch(`${this.BASE_URL}/functions/v1/communication-hub`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        action: 'send_email',
        data
      })
    });

    if (!response.ok) {
      throw new Error('Erro ao enviar email');
    }

    return response.json();
  }

  async sendWhatsApp(data: {
    to: string;
    message: string;
    type?: 'text' | 'document' | 'image';
  }) {
    const response = await fetch(`${this.BASE_URL}/functions/v1/communication-hub`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        action: 'send_whatsapp',
        data: { ...data, type: data.type || 'text' }
      })
    });

    if (!response.ok) {
      throw new Error('Erro ao enviar WhatsApp');
    }

    return response.json();
  }

  async createNotification(data: {
    userId: string;
    title: string;
    message: string;
    type?: string;
    rfqId?: string;
  }) {
    const response = await fetch(`${this.BASE_URL}/functions/v1/communication-hub`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        action: 'create_notification',
        data
      })
    });

    if (!response.ok) {
      throw new Error('Erro ao criar notificação');
    }

    return response.json();
  }

  // Processamento de RFQs
  async sendRFQToSuppliers(rfqId: string, supplierIds: string[]) {
    const response = await fetch(`${this.BASE_URL}/functions/v1/rfq-processor`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        action: 'send_rfq_to_suppliers',
        data: { rfqId, supplierIds }
      })
    });

    if (!response.ok) {
      throw new Error('Erro ao enviar RFQ para fornecedores');
    }

    return response.json();
  }

  async receiveRFQResponse(responseData: {
    rfqId: string;
    supplierId: string;
    items: Array<{
      itemId: string;
      unitPrice: number;
      totalPrice: number;
      deliveryTime: string;
      notes?: string;
    }>;
    paymentTerms: string;
    validityDays: number;
    notes?: string;
  }) {
    const response = await fetch(`${this.BASE_URL}/functions/v1/rfq-processor`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        action: 'receive_response',
        data: responseData
      })
    });

    if (!response.ok) {
      throw new Error('Erro ao registrar resposta da RFQ');
    }

    return response.json();
  }

  async compareRFQProposals(rfqId: string) {
    const response = await fetch(`${this.BASE_URL}/functions/v1/rfq-processor`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        action: 'compare_proposals',
        data: { rfqId }
      })
    });

    if (!response.ok) {
      throw new Error('Erro ao comparar propostas');
    }

    return response.json();
  }

  async approveRFQProposal(responseId: string, rfqId: string, userId: string) {
    const response = await fetch(`${this.BASE_URL}/functions/v1/rfq-processor`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        action: 'approve_proposal',
        data: { responseId, rfqId, userId }
      })
    });

    if (!response.ok) {
      throw new Error('Erro ao aprovar proposta');
    }

    return response.json();
  }

  async trackRFQResponses(rfqId: string) {
    const response = await fetch(`${this.BASE_URL}/functions/v1/rfq-processor`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        action: 'track_responses',
        data: { rfqId }
      })
    });

    if (!response.ok) {
      throw new Error('Erro ao rastrear respostas da RFQ');
    }

    return response.json();
  }

  // Notificações
  async getNotifications() {
    try {
      const response = await fetch(`${SUPABASE_FUNCTIONS_URL}/notification-system?action=get_notifications`, {
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar notificações');
      }

      return response.json();
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
      throw error;
    }
  }

  async markNotificationAsRead(notificationId: string) {
    try {
      const response = await fetch(`${SUPABASE_FUNCTIONS_URL}/notification-system`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ 
          action: 'mark_as_read',
          notification_id: notificationId 
        })
      });

      if (!response.ok) {
        throw new Error('Erro ao marcar notificação como lida');
      }

      return response.json();
    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error);
      throw error;
    }
  }

  // Analytics endpoints (instance property)
  analytics = {
    getDashboardMetrics: (period = '30d') =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=dashboard_metrics&period=${period}`),

    getSupplierPerformance: (supplierId) =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=supplier_performance${supplierId ? `&supplier_id=${supplierId}` : ''}`),

    getPriceTrends: (product, period = '30d') =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=price_trends${product ? `&product=${product}` : ''}&period=${period}`),

    getMarketAnalysis: (category) =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=market_analysis${category ? `&category=${category}` : ''}`),

    getNegotiationReports: (dateFrom, dateTo) =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=negotiation_reports${dateFrom ? `&date_from=${dateFrom}` : ''}${dateTo ? `&date_to=${dateTo}` : ''}`),

    updateMetrics: () =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=update_metrics`, {
        method: 'POST'
      })
  };

  // External integrations endpoints (instance property)
  integrations = {
    verifyCompany: (data) =>
      request(`${SUPABASE_FUNCTIONS_URL}/external-integrations?action=verify_company`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    setupPayment: (data) =>
      request(`${SUPABASE_FUNCTIONS_URL}/external-integrations?action=setup_payment`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    syncMarketplace: (data) =>
      request(`${SUPABASE_FUNCTIONS_URL}/external-integrations?action=sync_marketplace`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    calculateShipping: (data) =>
      request(`${SUPABASE_FUNCTIONS_URL}/external-integrations?action=calculate_shipping`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    getMarketPrices: (product, region) =>
      request(`${SUPABASE_FUNCTIONS_URL}/external-integrations?action=get_market_prices${product ? `&product=${product}` : ''}${region ? `&region=${region}` : ''}`)
  };

  // Métodos auxiliares privados
  private static async fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.TIMEOUT);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private static createProgressCallback(): (message: string, progress: number) => void {
    return (message: string, progress: number) => {
      // Emitir evento customizado para componentes React escutarem
      const event = new CustomEvent('simulation-progress', {
        detail: { message, progress }
      });
      window.dispatchEvent(event);
    };
  }

  private static validateSimplifiedInput(data: any): ApiResponse<any> {
    const errors: string[] = [];

    if (!data.value_usd || data.value_usd <= 0) {
      errors.push('Valor USD deve ser maior que zero');
    } else if (data.value_usd > 3000) {
      errors.push('Modalidade simplificada limitada a US$ 3.000');
    }

    if (!data.exchange_rate || data.exchange_rate <= 0) {
      errors.push('Taxa de câmbio é obrigatória');
    } else if (data.exchange_rate < 3.0 || data.exchange_rate > 10.0) {
      errors.push('Taxa de câmbio deve estar entre R$ 3,00 e R$ 10,00');
    }

    if (!data.weight_kg || data.weight_kg <= 0) {
      errors.push('Peso deve ser maior que zero');
    } else if (data.weight_kg > 30) {
      errors.push('Modalidade simplificada limitada a 30kg');
    }

    if (errors.length > 0) {
      return { error: errors.join('; ') };
    }

    return { data: { valid: true } };
  }

  private static validateFormalInput(data: any): ApiResponse<any> {
    const errors: string[] = [];

    if (!data.importer?.company_name) {
      errors.push('Nome da empresa importadora é obrigatório');
    }

    if (!data.importer?.cnpj) {
      errors.push('CNPJ é obrigatório');
    }

    if (!data.products || data.products.length === 0) {
      errors.push('Pelo menos um produto deve ser informado');
    }

    if (!data.expenses?.exchange_rate) {
      errors.push('Taxa de câmbio é obrigatória');
    }

    if (errors.length > 0) {
      return { error: errors.join('; ') };
    }

    return { data: { valid: true } };
  }

  private getHeaders(): { [key: string]: string } {
    return {
      'Content-Type': 'application/json',
    };
  }

  // Cache para otimização
  private static cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  static getCached(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() - cached.timestamp > cached.ttl) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  static setCached(key: string, data: any, ttl: number = 300000): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  static clearCache(): void {
    this.cache.clear();
  }
}

// Hook para React Components
export const useCalculatorAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<SimulationProgress | null>(null);

  useEffect(() => {
    const handleProgress = (event: CustomEvent) => {
      setProgress(event.detail);
    };

    window.addEventListener('simulation-progress', handleProgress as EventListener);
    return () => window.removeEventListener('simulation-progress', handleProgress as EventListener);
  }, []);

  const executeSimulation = async (
    type: 'simplified' | 'formal',
    data: any
  ): Promise<any> => {
    setLoading(true);
    setError(null);
    setProgress(null);

    try {
      const result = type === 'simplified'
        ? await ApiClient.createSimplifiedSimulation(data)
        : await ApiClient.createFormalSimulation(data);

      if (result.error) {
        setError(result.error);
        return null;
      }

      return result.data;
    } catch (err) {
      setError('Erro inesperado na simulação');
      return null;
    } finally {
      setLoading(false);
      setProgress(null);
    }
  };

  return {
    executeSimulation,
    loading,
    error,
    progress
  };
};

// API client object for direct usage (without React hook)
export const apiClient = {
  // Analytics endpoints
  analytics: {
    getDashboardMetrics: (period = '30d') =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=dashboard_metrics&period=${period}`),

    getSupplierPerformance: (supplierId) =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=supplier_performance${supplierId ? `&supplier_id=${supplierId}` : ''}`),

    getPriceTrends: (product, period = '30d') =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=price_trends${product ? `&product=${product}` : ''}&period=${period}`),

    getMarketAnalysis: (category) =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=market_analysis${category ? `&category=${category}` : ''}`),

    getNegotiationReports: (dateFrom, dateTo) =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=negotiation_reports${dateFrom ? `&date_from=${dateFrom}` : ''}${dateTo ? `&date_to=${dateTo}` : ''}`),

    updateMetrics: () =>
      request(`${SUPABASE_FUNCTIONS_URL}/analytics-reports?action=update_metrics`, {
        method: 'POST'
      })
  },

  // External integrations endpoints
  integrations: {
    verifyCompany: (data) =>
      request(`${SUPABASE_FUNCTIONS_URL}/external-integrations?action=verify_company`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    setupPayment: (data) =>
      request(`${SUPABASE_FUNCTIONS_URL}/external-integrations?action=setup_payment`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    syncMarketplace: (data) =>
      request(`${SUPABASE_FUNCTIONS_URL}/external-integrations?action=sync_marketplace`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    calculateShipping: (data) =>
      request(`${SUPABASE_FUNCTIONS_URL}/external-integrations?action=calculate_shipping`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    getMarketPrices: (product, region) =>
      request(`${SUPABASE_FUNCTIONS_URL}/external-integrations?action=get_market_prices${product ? `&product=${product}` : ''}${region ? `&region=${region}` : ''}`)
  }
};
