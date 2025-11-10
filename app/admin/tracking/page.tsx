
'use client';

import { useState } from 'react';
import { fetchTracking } from '@/lib/logistics';
import { TrackingResponse } from '@/lib/logistics';
import { getLogisticsProvider, getProviderDisplayName, PROVIDER_CONFIG } from '@/lib/logistics-config';

export default function AdminTrackingPage() {
  const [trackingCode, setTrackingCode] = useState('');
  const [trackingType, setTrackingType] = useState<'container' | 'bl'>('container');
  const [shippingLine, setShippingLine] = useState('');
  const [trackingData, setTrackingData] = useState<TrackingResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentProvider = getLogisticsProvider();
  const providerInfo = PROVIDER_CONFIG[currentProvider];

  const handleTrack = async () => {
    if (!trackingCode.trim()) {
      setError('Por favor, insira um código de rastreamento');
      return;
    }

    setLoading(true);
    setError('');
    setTrackingData(null);

    try {
      const data = await fetchTracking({
        code: trackingCode.trim(),
        by: trackingType,
        shippingLine: shippingLine.trim() || undefined
      });
      setTrackingData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao rastrear');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Rastreamento de Cargas
          </h1>
          <p className="text-gray-600">
            Acompanhe containers e conhecimentos de embarque em tempo real
          </p>
          
          {/* Provider Status Indicator */}
          <div className="mt-4 p-4 rounded-lg border-l-4 border-blue-500 bg-blue-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-blue-800">
                  Provider Ativo: {getProviderDisplayName(currentProvider)}
                </h3>
                <p className="text-sm text-blue-600 mt-1">
                  {providerInfo.description}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${
                  currentProvider === 'shipsgo' ? 'bg-green-500' : 'bg-yellow-500'
                }`}></div>
                <span className="text-sm font-medium text-blue-800">
                  {currentProvider === 'shipsgo' ? 'Produção' : 'Desenvolvimento'}
                </span>
              </div>
            </div>
            
            {currentProvider === 'mock' && (
              <div className="mt-3 p-3 bg-yellow-100 rounded-md">
                <p className="text-sm text-yellow-800">
                  ⚠️ <strong>Modo de Emergência:</strong> Usando dados mock. 
                  Para voltar ao provider real, altere NEXT_PUBLIC_LOGISTICS_PROVIDER=shipsgo no .env
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Formulário de Rastreamento */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Buscar Rastreamento</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Código de Rastreamento
              </label>
              <input
                type="text"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value)}
                placeholder="Ex: MSKU1234567"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Busca
              </label>
              <select
                value={trackingType}
                onChange={(e) => setTrackingType(e.target.value as 'container' | 'bl')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="container">Container</option>
                <option value="bl">Bill of Lading</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Companhia Marítima (Opcional)
              </label>
              <input
                type="text"
                value={shippingLine}
                onChange={(e) => setShippingLine(e.target.value)}
                placeholder="Ex: MSC, MAERSK"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={handleTrack}
                disabled={loading}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {loading ? 'Rastreando...' : 'Rastrear'}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}
        </div>

        {/* Resultados do Rastreamento */}
        {trackingData && (
          <div className="space-y-6">
            {/* Status Atual */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold mb-4">Status Atual</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Código</p>
                  <p className="font-medium">{trackingData.code || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="font-medium">{trackingData.status || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Última Atualização</p>
                  <p className="font-medium">
                    {trackingData.last_update 
                      ? new Date(trackingData.last_update).toLocaleString('pt-BR')
                      : 'N/A'
                    }
                  </p>
                </div>
              </div>
              
              {trackingData.remainingCredit && (
                <div className="mt-4 p-3 bg-blue-50 rounded-md">
                  <p className="text-sm text-blue-700">
                    Créditos restantes: {trackingData.remainingCredit}
                  </p>
                </div>
              )}
            </div>

            {/* Timeline de Eventos */}
            {trackingData.history && trackingData.history.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold mb-4">Histórico de Movimentação</h3>
                <div className="space-y-4">
                  {trackingData.history.map((event, index) => (
                    <div key={index} className="flex items-start space-x-4 pb-4 border-b border-gray-100 last:border-b-0">
                      <div className="flex-shrink-0 w-3 h-3 bg-blue-600 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                          <p className="font-medium text-gray-900">{event.message}</p>
                          <p className="text-sm text-gray-500 mt-1 sm:mt-0">
                            {new Date(event.date).toLocaleString('pt-BR')}
                          </p>
                        </div>
                        {event.location && (
                          <p className="text-sm text-gray-600 mt-1">{event.location}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mapa */}
            {trackingData.map && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold mb-4">Localização no Mapa</h3>
                <div className="bg-gray-100 rounded-lg p-4 text-center">
                  <p className="text-gray-600">Dados do mapa disponíveis</p>
                  <pre className="text-xs text-left mt-2 overflow-auto">
                    {JSON.stringify(trackingData.map, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {/* Dados Brutos (Debug) */}
            {process.env.NODE_ENV === 'development' && trackingData.raw && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold mb-4">Dados Brutos (Debug)</h3>
                <pre className="text-xs bg-gray-100 p-4 rounded-lg overflow-auto">
                  {JSON.stringify(trackingData.raw, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
