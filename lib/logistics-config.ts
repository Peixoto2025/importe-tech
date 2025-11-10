/**
 * Logistics Provider Configuration
 * 
 * This module handles the logistics provider selection based on environment variables.
 * Supports emergency rollback to mock data when needed.
 */

export type LogisticsProvider = 'shipsgo' | 'mock';

/**
 * Get the active logistics provider based on environment configuration
 */
export function getLogisticsProvider(): LogisticsProvider {
  const provider = process.env.NEXT_PUBLIC_LOGISTICS_PROVIDER;
  
  // Default to shipsgo in production, allow mock for development
  if (provider === 'mock') {
    return 'mock';
  }
  
  return 'shipsgo';
}

/**
 * Check if we're running in mock mode
 */
export function isMockMode(): boolean {
  return getLogisticsProvider() === 'mock';
}

/**
 * Get provider display name for UI
 */
export function getProviderDisplayName(provider: LogisticsProvider): string {
  switch (provider) {
    case 'shipsgo':
      return 'Shipsgo (Ocean Insights)';
    case 'mock':
      return 'Mock Provider (Development)';
    default:
      return 'Unknown Provider';
  }
}

/**
 * Provider configuration for different environments
 */
export const PROVIDER_CONFIG = {
  shipsgo: {
    name: 'Shipsgo',
    description: 'Real-time tracking via Ocean Insights API',
    features: ['Real tracking data', 'API credits consumption', 'Database persistence'],
    production: true
  },
  mock: {
    name: 'Mock Provider',
    description: 'Static mock data for development and emergency fallback',
    features: ['Static responses', 'No API consumption', 'Instant responses'],
    production: false
  }
} as const;