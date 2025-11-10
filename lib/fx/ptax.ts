
// Função para buscar taxa PTAX atualizada
export async function fetchPTAXRate(): Promise<number> {
  try {
    const response = await fetch('/api/ptax-bcb');
    const data = await response.json();
    
    if (data.cotacao_compra) {
      return data.cotacao_compra;
    }
    
    // Fallback
    return 5.12;
  } catch (error) {
    console.error('Erro ao buscar PTAX:', error);
    return 5.12;
  }
}

// Adicionar exportação getPTAX para compatibilidade
export async function getPTAX(): Promise<number> {
  return fetchPTAXRate();
}

// Função para buscar informações de rastreamento usando a nova API unificada
export async function trackShipment(codigo: string, by: 'container' | 'bl' = 'container', shippingLine?: string) {
  try {
    const params = new URLSearchParams({
      action: 'track',
      provider: 'shipsgo',
      code: codigo,
      by
    });
    
    if (shippingLine) {
      params.append('shippingLine', shippingLine);
    }
    
    const response = await fetch(`/api/logistics?${params}`);
    const data = await response.json();
    
    if (response.ok) {
      return data;
    }
    
    throw new Error(data.error || 'Erro ao rastrear envio');
  } catch (error) {
    console.error('Erro no rastreamento:', error);
    throw error;
  }
}

// Função para buscar cotações de frete usando a nova API unificada
export async function getShippingRates(from: string, to: string, weight: number) {
  try {
    const params = new URLSearchParams({
      action: 'rates',
      provider: 'shipsgo',
      from,
      to,
      weight: weight.toString()
    });
    
    const response = await fetch(`/api/logistics?${params}`);
    const data = await response.json();
    
    if (response.ok) {
      return data;
    }
    
    throw new Error(data.error || 'Erro ao buscar cotações');
  } catch (error) {
    console.error('Erro nas cotações de frete:', error);
    throw error;
  }
}

// Função para estimar custos de frete
export async function estimateShipping(params: {
  origem: string;
  destino: string;
  peso: number;
  cbm: number;
  modalidade: string;
}) {
  try {
    const queryParams = new URLSearchParams({
      action: 'estimate',
      ...params,
      peso: params.peso.toString(),
      cbm: params.cbm.toString()
    });
    
    const response = await fetch(`/api/logistics?${queryParams}`);
    const data = await response.json();
    
    if (data.success) {
      return data.data;
    }
    
    throw new Error('Erro ao estimar frete');
  } catch (error) {
    console.error('Erro na estimativa de frete:', error);
    throw error;
  }
}

// Função para converter moedas usando PTAX
export function convertCurrency(amount: number, fromCurrency: string, toCurrency: string, ptaxRate: number): number {
  if (fromCurrency === 'USD' && toCurrency === 'BRL') {
    return amount * ptaxRate;
  }
  
  if (fromCurrency === 'BRL' && toCurrency === 'USD') {
    return amount / ptaxRate;
  }
  
  // Para outras conversões, usar USD como base
  if (fromCurrency === 'EUR' && toCurrency === 'BRL') {
    const eurToUsd = 1.09; // Taxa aproximada EUR/USD
    return amount * eurToUsd * ptaxRate;
  }
  
  return amount;
}

// Função para formatar valores monetários
export function formatCurrency(amount: number, currency: string = 'BRL'): string {
  const locale = currency === 'BRL' ? 'pt-BR' : 'en-US';
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

// Função para calcular variação percentual
export function calculateVariation(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

// Função para obter status de cor baseado na variação
export function getVariationColor(variation: number): string {
  if (variation > 0) return 'text-red-600';
  if (variation < 0) return 'text-green-600';
  return 'text-gray-600';
}

// Função para obter ícone baseado na variação
export function getVariationIcon(variation: number): string {
  if (variation > 0) return 'ri-arrow-up-line';
  if (variation < 0) return 'ri-arrow-down-line';
  return 'ri-subtract-line';
}

// Cache simples para evitar muitas requisições
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

export function getCachedData<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
}

export function setCachedData<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() });
}

// Função para limpar cache expirado
export function clearExpiredCache(): void {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp >= CACHE_DURATION) {
      cache.delete(key);
    }
  }
}

// Executar limpeza de cache periodicamente
if (typeof window !== 'undefined') {
  setInterval(clearExpiredCache, CACHE_DURATION);
}
