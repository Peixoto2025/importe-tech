
import { NextApiRequest, NextApiResponse } from 'next';
import { trackShipsgo, ratesShipsgo } from '../../../lib/logistics';
import { createClient } from '@supabase/supabase-js';

// Rate limiting em memória (para produção, usar Redis)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minuto
const RATE_LIMIT_MAX = 20; // 20 requests por minuto

// Cache em memória (para produção, usar Redis)
const cacheMap = new Map<string, { data: any; expiry: number }>();
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutos

// Função para rate limiting
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const key = ip;
  
  if (!rateLimitMap.has(key)) {
    rateLimitMap.set(key, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  const limit = rateLimitMap.get(key)!;
  
  if (now > limit.resetTime) {
    // Reset do contador
    rateLimitMap.set(key, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (limit.count >= RATE_LIMIT_MAX) {
    return false;
  }
  
  limit.count++;
  return true;
}

// Função para cache
function getCacheKey(action: string, provider: string, code: string, by: string): string {
  return `${action}:${provider}:${code}:${by}`;
}

function getFromCache(key: string): any | null {
  const cached = cacheMap.get(key);
  if (!cached) return null;
  
  if (Date.now() > cached.expiry) {
    cacheMap.delete(key);
    return null;
  }
  
  return cached.data;
}

function setCache(key: string, data: any): void {
  cacheMap.set(key, {
    data,
    expiry: Date.now() + CACHE_DURATION
  });
}

// Função para retry com backoff exponencial
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      // Se não é erro 5xx ou é a última tentativa, não retry
      if (!error.message?.includes('5') || attempt === maxRetries) {
        throw error;
      }
      
      // Backoff exponencial: 1s, 2s, 4s
      const delay = baseDelay * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError!;
}

// Função para log estruturado
function logRequest(req: NextApiRequest, res: NextApiResponse, startTime: number, remainingCredit?: string) {
  const duration = Date.now() - startTime;
  const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress || 'unknown';
  
  // Query sem tokens sensíveis
  const safeQuery = { ...req.query };
  delete safeQuery.token;
  delete safeQuery.apiKey;
  
  const logData = {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.url?.split('?')[0],
    query: safeQuery,
    ip: Array.isArray(ip) ? ip[0] : ip,
    statusCode: res.statusCode,
    duration: `${duration}ms`,
    remainingCredit: remainingCredit || 'unknown',
    userAgent: req.headers['user-agent']
  };
  
  console.log('[LOGISTICS API]', JSON.stringify(logData, null, 2));
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const startTime = Date.now();
  const clientIp = getClientIp(req);
  let remainingCredit: string | undefined;

  // Check feature flag for emergency rollback
  const logisticsProvider = process.env.NEXT_PUBLIC_LOGISTICS_PROVIDER;
  if (logisticsProvider === 'mock') {
    // Emergency mock mode - return static data
    const mockResponse = {
      status: 'In Transit',
      last_update: new Date().toISOString(),
      history: [
        {
          date: '2024-01-15T10:00:00Z',
          location: 'Santos Port, Brazil',
          status: 'In Transit',
          description: 'Emergency mock mode - Container in transit'
        }
      ],
      map: {
        current_location: {
          lat: -23.9618,
          lng: -46.3322,
          name: 'Santos Port, Brazil'
        }
      },
      remainingCredit: '999',
      cached: false,
      emergency_mode: true
    };
    
    logRequest(req, res, startTime, clientIp, '999');
    return res.status(200).json(mockResponse);
  }

  // Rate limiting
  if (!checkRateLimit(clientIp)) {
    const duration = Date.now() - startTime;
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      method: req.method,
      path: '/api/logistics',
      query: sanitizeQuery(req.query),
      ip: clientIp,
      statusCode: 429,
      duration: `${duration}ms`,
      error: 'Rate limit exceeded',
      userAgent: req.headers['user-agent']
    }));
    
    return res.status(429).json({ 
      error: 'Rate limit exceeded. Maximum 20 requests per minute.' 
    });
  }

  // ... existing code ...
  try {
    // Apenas GET é suportado
    if (req.method !== 'GET') {
      res.status(405).json({ error: 'Method not allowed' });
      logRequest(req, res, startTime);
      return;
    }
    
    const { action, provider, code, by, shippingLine, from, to, weight } = req.query;
    
    // Validação de parâmetros básicos
    if (!action || !provider) {
      res.status(400).json({ 
        error: 'Missing required parameters', 
        details: 'action and provider are required' 
      });
      logRequest(req, res, startTime);
      return;
    }
    
    // Validação de provider
    if (provider !== 'shipsgo') {
      res.status(400).json({ 
        error: 'Provider not supported', 
        details: `Provider '${provider}' is not supported. Available providers: shipsgo` 
      });
      logRequest(req, res, startTime);
      return;
    }
    
    // Validação de action
    if (!['track', 'rates'].includes(action as string)) {
      res.status(400).json({ 
        error: 'Invalid action', 
        details: 'action must be either "track" or "rates"' 
      });
      logRequest(req, res, startTime);
      return;
    }
    
    if (action === 'track') {
      // Validação para tracking
      if (!code || !by) {
        res.status(400).json({ 
          error: 'Missing required parameters for tracking', 
          details: 'code and by are required for tracking' 
        });
        logRequest(req, res, startTime);
        return;
      }
      
      if (!['container', 'bl'].includes(by as string)) {
        res.status(400).json({ 
          error: 'Invalid by parameter', 
          details: 'by must be either "container" or "bl"' 
        });
        logRequest(req, res, startTime);
        return;
      }
      
      // Verificar cache
      const cacheKey = getCacheKey(action as string, provider as string, code as string, by as string);
      const cachedResult = getFromCache(cacheKey);
      
      if (cachedResult) {
        res.status(200).json({ ...cachedResult, cached: true });
        logRequest(req, res, startTime, cachedResult.remainingCredit);
        return;
      }
      
      // Chamar API com retry
      const result = await retryWithBackoff(async () => {
        return await trackShipsgo({
          code: code as string,
          by: by as 'container' | 'bl',
          shippingLine: shippingLine as string
        });
      });
      
      remainingCredit = result.remainingCredit;
      
      // Salvar no cache
      setCache(cacheKey, result);
      
      // Salvar no banco de dados
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY!
        );
        
        await supabase
          .from('logistics_shipments')
          .upsert({
            provider: provider as string,
            code: code as string,
            by: by as string,
            request_id: result.requestId,
            last_status: result.status,
            last_update: result.last_update,
            payload: result.raw
          }, {
            onConflict: 'provider,code,by'
          });
      } catch (dbError) {
        console.warn('[LOGISTICS API] Database save failed:', dbError);
        // Não falha a requisição se o banco falhar
      }
      
      res.status(200).json(result);
      
    } else if (action === 'rates') {
      // Validação para rates
      if (!from || !to || !weight) {
        res.status(400).json({ 
          error: 'Missing required parameters for rates', 
          details: 'from, to, and weight are required for rates' 
        });
        logRequest(req, res, startTime);
        return;
      }
      
      const weightNum = parseFloat(weight as string);
      if (isNaN(weightNum) || weightNum <= 0) {
        res.status(400).json({ 
          error: 'Invalid weight parameter', 
          details: 'weight must be a positive number' 
        });
        logRequest(req, res, startTime);
        return;
      }
      
      // Verificar cache para rates
      const cacheKey = getCacheKey(action as string, provider as string, `${from}-${to}-${weight}`, 'rates');
      const cachedResult = getFromCache(cacheKey);
      
      if (cachedResult) {
        res.status(200).json({ ...cachedResult, cached: true });
        logRequest(req, res, startTime, cachedResult.remainingCredit);
        return;
      }
      
      // Chamar API com retry
      const result = await retryWithBackoff(async () => {
        return await ratesShipsgo({
          from: from as string,
          to: to as string,
          weight: weightNum
        });
      });
      
      remainingCredit = result.remainingCredit;
      
      // Salvar no cache
      setCache(cacheKey, result);
      
      res.status(200).json(result);
    }
    
  } catch (error: any) {
    console.error('[LOGISTICS API] Error:', error);
    
    // Determinar se é erro de upstream (5xx)
    const isUpstreamError = error.message?.includes('5') || 
                           error.message?.includes('timeout') || 
                           error.message?.includes('network') ||
                           error.code === 'ECONNRESET' ||
                           error.code === 'ETIMEDOUT';
    
    if (isUpstreamError) {
      res.status(502).json({ 
        error: 'Upstream service error', 
        details: error.message || 'Service temporarily unavailable' 
      });
    } else {
      res.status(500).json({ 
        error: 'Internal server error', 
        details: error.message || 'An unexpected error occurred' 
      });
    }
  } finally {
    logRequest(req, res, startTime, remainingCredit);
  }
}

// ... existing code ...

