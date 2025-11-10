/**
 * Configuração para integração com Ocean/Shipsgo
 * Lê as variáveis de ambiente de forma segura
 */

export const shipsgoConfig = {
  authCode: process.env.SHIPSGO_AUTH_CODE || '',
  baseUrl: process.env.SHIPSGO_BASE_URL || 'https://shipsgo.com',
  
  // Validação das configurações
  isConfigured(): boolean {
    return !!(this.authCode && this.baseUrl);
  },
  
  // Headers padrão para requisições
  getHeaders(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.authCode}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  },
  
  // URL completa para endpoints
  getEndpoint(path: string): string {
    return `${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  }
};

// Validação na inicialização (apenas em desenvolvimento)
if (process.env.NODE_ENV === 'development') {
  console.log('🚢 Shipsgo Config Status:', {
    baseUrl: shipsgoConfig.baseUrl,
    hasAuthCode: !!shipsgoConfig.authCode,
    isConfigured: shipsgoConfig.isConfigured()
  });
}