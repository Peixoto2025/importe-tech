
export interface TrackingResponse {
  provider: string;
  status: string | null;
  last_update: string | null;
  code: string | null;
  history: Array<{
    date: string;
    location: string;
    message: string;
  }>;
  map: any;
  requestId: string | null;
  remainingCredit: string | null;
  raw: any;
}

// Mock data for development/fallback
const MOCK_TRACKING_DATA = {
  status: 'In Transit',
  last_update: new Date().toISOString(),
  history: [
    {
      date: '2024-01-10T08:00:00Z',
      location: 'Shanghai Port, China',
      status: 'Departed',
      description: 'Container departed from origin port'
    },
    {
      date: '2024-01-12T14:30:00Z',
      location: 'Pacific Ocean',
      status: 'In Transit',
      description: 'Vessel en route to destination'
    },
    {
      date: '2024-01-15T10:15:00Z',
      location: 'Santos Port, Brazil',
      status: 'Arrived',
      description: 'Container arrived at destination port'
    }
  ],
  map: {
    current_location: {
      lat: -23.9618,
      lng: -46.3322,
      name: 'Santos Port, Brazil'
    },
    route: [
      { lat: 31.2304, lng: 121.4737, name: 'Shanghai Port' },
      { lat: -23.9618, lng: -46.3322, name: 'Santos Port' }
    ]
  },
  remainingCredit: '999'
};

const MOCK_SHIPPING_RATES = {
  rates: [
    {
      provider: 'MSC',
      service: 'Standard',
      transit_time: '25-30 days',
      price: 2500,
      currency: 'USD'
    },
    {
      provider: 'COSCO',
      service: 'Express',
      transit_time: '20-25 days',
      price: 3200,
      currency: 'USD'
    }
  ]
};

// Mock provider implementation
async function mockTrackingProvider(params: {
  code: string;
  by: 'container' | 'bl';
  shippingLine?: string;
}): Promise<TrackingResponse> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
  
  // Simulate occasional errors for testing
  if (Math.random() < 0.05) {
    throw new Error('Mock API temporarily unavailable');
  }
  
  return {
    ...MOCK_TRACKING_DATA,
    code: params.code,
    by: params.by,
    shippingLine: params.shippingLine,
    cached: false
  };
}

async function mockShippingRatesProvider(params: {
  origin: string;
  destination: string;
  weight?: number;
  volume?: number;
}): Promise<any> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 700));
  
  return {
    ...MOCK_SHIPPING_RATES,
    origin: params.origin,
    destination: params.destination
  };
}

// Provider selector based on environment
function getLogisticsProvider(): 'shipsgo' | 'mock' {
  const provider = process.env.NEXT_PUBLIC_LOGISTICS_PROVIDER;
  return provider === 'mock' ? 'mock' : 'shipsgo';
}

export async function fetchTracking({ 
  code, 
  by = 'container', 
  provider = 'shipsgo', 
  shippingLine 
}: {
  code: string;
  by?: 'container' | 'bl';
  provider?: 'shipsgo';
  shippingLine?: string;
}): Promise<TrackingResponse> {
  const activeProvider = getLogisticsProvider();
  
  // Use mock provider if configured
  if (activeProvider === 'mock') {
    console.log('🔧 Using MOCK logistics provider for development');
    return mockTrackingProvider({ code, by, shippingLine });
  }
  
  // Use real API
  const url = new URL('/api/logistics', window.location.origin);
  url.searchParams.set('action', 'track');
  url.searchParams.set('provider', provider);
  url.searchParams.set('code', code);
  url.searchParams.set('by', by);
  if (shippingLine) url.searchParams.set('shippingLine', shippingLine);
  
  const response = await fetch(url.toString());
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Tracking failed: ${response.status} - ${errorData.error || 'Unknown error'}`);
  }
  
  return response.json();
}

export async function fetchShippingRates({
  origin,
  destination,
  weight,
  volume,
  provider = 'shipsgo'
}: {
  origin: string;
  destination: string;
  weight?: number;
  volume?: number;
  provider?: 'shipsgo';
}) {
  const activeProvider = getLogisticsProvider();
  
  // Use mock provider if configured
  if (activeProvider === 'mock') {
    console.log('🔧 Using MOCK shipping rates provider for development');
    return mockShippingRatesProvider({ origin, destination, weight, volume });
  }
  
  // Use real API
  const url = new URL('/api/logistics', window.location.origin);
  url.searchParams.set('action', 'rates');
  url.searchParams.set('provider', provider);
  url.searchParams.set('origin', origin);
  url.searchParams.set('destination', destination);
  if (weight) url.searchParams.set('weight', weight.toString());
  if (volume) url.searchParams.set('volume', volume.toString());
  
  const response = await fetch(url.toString());
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Rates failed: ${response.status} - ${errorData.error || 'Unknown error'}`);
  }
  
  return response.json();
}

// Adicionar exportações para compatibilidade
export async function trackShipsgo(params: {
  code: string;
  by?: 'container' | 'bl';
  shippingLine?: string;
}): Promise<TrackingResponse> {
  return fetchTracking({
    code: params.code,
    by: params.by || 'container',
    shippingLine: params.shippingLine
  });
}

export async function ratesShipsgo(params: {
  origin: string;
  destination: string;
  weight?: number;
  volume?: number;
}) {
  return fetchShippingRates({
    origin: params.origin,
    destination: params.destination,
    weight: params.weight,
    volume: params.volume
  });
}
