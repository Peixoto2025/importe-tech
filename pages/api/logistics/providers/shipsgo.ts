import { NextApiRequest, NextApiResponse } from 'next';

interface TrackShipsgoParams {
  by: 'container' | 'bl';
  code: string;
  shippingLine?: string;
}

interface RatesShipsgoParams {
  from: string;
  to: string;
  weight: number;
}

interface ShipsgoTrackingResponse {
  provider: 'shipsgo';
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

interface ShipsgoRatesResponse {
  provider: 'shipsgo';
  rates: Array<{
    from: string;
    to: string;
    price: number;
    currency: string;
    transit_time: string;
    service_type: string;
  }>;
  raw: any;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const { action } = req.body;

  try {
    switch (action) {
      case 'track':
        return await handleTracking(req, res);
      case 'rates':
        return await handleRates(req, res);
      default:
        return res.status(400).json({ error: 'Ação não especificada' });
    }
  } catch (error) {
    console.error('Erro no driver Shipsgo:', error);
    return res.status(502).json({ 
      error: 'Erro na comunicação com o provedor Shipsgo',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
}

async function handleTracking(req: NextApiRequest, res: NextApiResponse) {
  const { by, code, shippingLine } = req.body;
  
  if (!by || !code) {
    return res.status(400).json({ error: 'Parâmetros by e code são obrigatórios' });
  }

  try {
    const result = await trackShipsgo({ by, code, shippingLine });
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('Erro no rastreamento Shipsgo:', error);
    return res.status(502).json({ 
      error: 'Erro no rastreamento',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
}

async function handleRates(req: NextApiRequest, res: NextApiResponse) {
  const { from, to, weight } = req.body;
  
  if (!from || !to || !weight) {
    return res.status(400).json({ error: 'Parâmetros from, to e weight são obrigatórios' });
  }

  try {
    const result = await ratesShipsgo({ from, to, weight });
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('Erro na cotação Shipsgo:', error);
    return res.status(502).json({ 
      error: 'Erro na cotação',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
}

export async function trackShipsgo(params: TrackShipsgoParams): Promise<ShipsgoTrackingResponse> {
  const { by, code, shippingLine } = params;
  
  const authCode = process.env.SHIPSGO_AUTH_CODE;
  const baseUrl = process.env.SHIPSGO_BASE_URL || 'https://shipsgo.com';
  
  if (!authCode) {
    throw new Error('SHIPSGO_AUTH_CODE não configurado');
  }

  try {
    // Passo 1: Criar tracking request
    let requestId: string;
    
    if (by === 'container') {
      requestId = await createContainerTracking(baseUrl, authCode, code, shippingLine);
    } else if (by === 'bl') {
      requestId = await createBLTracking(baseUrl, authCode, code, shippingLine);
    } else {
      throw new Error('Tipo de rastreamento inválido. Use "container" ou "bl"');
    }

    // Passo 2: Buscar informações do container
    const trackingData = await getContainerInfo(baseUrl, authCode, requestId);
    
    // Passo 3: Normalizar resposta
    return normalizeTrackingResponse(trackingData, code, requestId);
    
  } catch (error) {
    console.error('Erro no trackShipsgo:', error);
    throw new Error(`Falha no rastreamento Shipsgo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}

export async function ratesShipsgo(params: RatesShipsgoParams): Promise<ShipsgoRatesResponse> {
  const { from, to, weight } = params;
  
  // Stub implementation - será implementado quando a API de rates estiver disponível
  console.log('Cotação Shipsgo (stub):', { from, to, weight });
  
  return {
    provider: 'shipsgo',
    rates: [
      {
        from,
        to,
        price: weight * 2.5, // Preço simulado
        currency: 'USD',
        transit_time: '25-30 dias',
        service_type: 'LCL Standard'
      }
    ],
    raw: { message: 'Implementação stub - aguardando especificação da API de rates' }
  };
}

async function createContainerTracking(baseUrl: string, authCode: string, containerNumber: string, shippingLine?: string): Promise<string> {
  const url = `${baseUrl}/api/ContainerService/ContainerTrackingInsertByContainerNoSimpleForm`;
  
  const formData = new URLSearchParams();
  formData.append('authCode', authCode);
  formData.append('containerNumber', containerNumber);
  if (shippingLine) {
    formData.append('shippingLine', shippingLine);
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString()
  });

  if (!response.ok) {
    throw new Error(`Erro HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  
  // Extrair requestId da resposta ou usar o próprio containerNumber
  return data.requestId || data.id || containerNumber;
}

async function createBLTracking(baseUrl: string, authCode: string, blContainersRef: string, shippingLine?: string): Promise<string> {
  const url = `${baseUrl}/api/ContainerService/ContainerTrackingInsertByBLSimpleForm`;
  
  const formData = new URLSearchParams();
  formData.append('authCode', authCode);
  formData.append('blContainersRef', blContainersRef);
  if (shippingLine) {
    formData.append('shippingLine', shippingLine);
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString()
  });

  if (!response.ok) {
    throw new Error(`Erro HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  
  // Extrair requestId da resposta ou usar o próprio blContainersRef
  return data.requestId || data.id || blContainersRef;
}

async function getContainerInfo(baseUrl: string, authCode: string, requestId: string): Promise<any> {
  const url = `${baseUrl}/api/v1.2/ContainerService/GetContainerInfo/?authCode=${encodeURIComponent(authCode)}&requestId=${encodeURIComponent(requestId)}&mapPoint=true`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
    }
  });

  if (!response.ok) {
    throw new Error(`Erro HTTP ${response.status}: ${response.statusText}`);
  }

  return await response.json();
}

function normalizeTrackingResponse(rawData: any, code: string, requestId: string): ShipsgoTrackingResponse {
  try {
    // Extrair dados principais
    const status = rawData?.status || rawData?.containerStatus || null;
    const lastUpdate = rawData?.lastUpdate || rawData?.updatedAt || null;
    const remainingCredit = rawData?.remainingCredit?.toString() || null;
    
    // Normalizar histórico
    const history = [];
    if (rawData?.trackingHistory && Array.isArray(rawData.trackingHistory)) {
      for (const event of rawData.trackingHistory) {
        history.push({
          date: event.date || event.eventDate || '',
          location: event.location || event.place || '',
          message: event.message || event.description || event.event || ''
        });
      }
    }
    
    // Extrair dados do mapa
    const map = rawData?.mapData || rawData?.geoData || null;

    return {
      provider: 'shipsgo',
      status,
      last_update: lastUpdate,
      code,
      history,
      map,
      requestId,
      remainingCredit,
      raw: rawData
    };
    
  } catch (error) {
    console.error('Erro ao normalizar resposta:', error);
    
    // Retornar estrutura básica em caso de erro
    return {
      provider: 'shipsgo',
      status: null,
      last_update: null,
      code,
      history: [],
      map: null,
      requestId,
      remainingCredit: null,
      raw: rawData
    };
  }
}