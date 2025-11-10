
// API para busca externa de dados NCM
export interface NCMData {
  codigo: string;
  descricao: string;
  tipi?: number;
  ex?: string;
  unidade?: string;
}

export interface NCMSearchResult {
  success: boolean;
  data?: NCMData[];
  error?: string;
  source: string;
}

// Cache simples para evitar consultas repetidas
const ncmCache = new Map<string, NCMSearchResult>();

// Classe NCMCache para compatibilidade
export class NCMCache {
  static async get(key: string): Promise<NCMSearchResult | null> {
    return ncmCache.get(key) || null;
  }
  
  static set(key: string, value: NCMSearchResult): void {
    ncmCache.set(key, value);
  }
  
  static clear(): void {
    ncmCache.clear();
  }
}

// Classe ExternalNCMAPI para compatibilidade
export class ExternalNCMAPI {
  static async search(query: string): Promise<NCMSearchResult> {
    return searchExternalNCM(query);
  }
  
  static async getCached(query: string): Promise<NCMSearchResult> {
    return getCachedNCMData(query);
  }
}

// Função para buscar dados NCM em APIs externas
export async function searchExternalNCM(query: string): Promise<NCMSearchResult> {
  try {
    // Busca na API oficial da Receita Federal
    const response = await fetch(`/api/ncm/search?q=${encodeURIComponent(query)}`);
    
    if (!response.ok) {
      throw new Error('Falha na busca externa');
    }
    
    const data = await response.json();
    
    return {
      success: true,
      data: data.results || [],
      source: 'Dados internos do sistema Importe Tech'
    };
  } catch (error) {
    console.error('Erro na busca externa NCM:', error);
    
    return {
      success: false,
      error: 'Erro ao consultar dados externos',
      source: 'Dados internos do sistema Importe Tech'
    };
  }
}

// Função para validar código NCM
export function validateNCMCode(code: string): boolean {
  // NCM deve ter 8 dígitos
  const ncmRegex = /^\d{8}$/;
  return ncmRegex.test(code);
}

// Função para formatar código NCM
export function formatNCMCode(code: string): string {
  // Remove caracteres não numéricos
  const cleanCode = code.replace(/\D/g, '');
  
  // Adiciona pontos na formatação padrão: 0000.00.00
  if (cleanCode.length === 8) {
    return `${cleanCode.slice(0, 4)}.${cleanCode.slice(4, 6)}.${cleanCode.slice(6, 8)}`;
  }
  
  return cleanCode;
}

// Função de cache e acesso aos dados NCM
export async function getCachedNCMData(query: string): Promise<NCMSearchResult> {
  const cacheKey = query.toLowerCase().trim();
  
  if (ncmCache.has(cacheKey)) {
    return ncmCache.get(cacheKey)!;
  }
  
  const result = await searchExternalNCM(query);
  
  // Cache apenas resultados bem-sucedidos
  if (result.success) {
    ncmCache.set(cacheKey, result);
  }
  
  return result;
}
