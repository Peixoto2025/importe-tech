
'use client';

import { useState } from 'react';
import { fetchTracking, TrackingResponse } from '@/lib/logistics';
import { getLogisticsProvider } from '@/lib/logistics-config';

export default function CargoTracking() {
  const [trackingCode, setTrackingCode] = useState('');
  const [trackingType, setTrackingType] = useState<'container' | 'bl'>('container');
  const [shippingLine, setShippingLine] = useState('');
  const [trackingData, setTrackingData] = useState<TrackingResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentProvider = getLogisticsProvider();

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
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Rastreamento de Cargas
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Acompanhe seus containers em tempo real
          </p>
        </div>

        {/* Provider indicator */}
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${
            currentProvider === 'shipsgo' ? 'bg-green-500' : 'bg-yellow-500'
          }`}></div>
          <span className="text-xs text-gray-500">
            {currentProvider === 'shipsgo' ? 'Live' : 'Mock'}
          </span>
        </div>
      </div>

      {/* Formulário */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Código
          </label>
          <input
            type="text"
            value={trackingCode}
            onChange={(e) => setTrackingCode(e.target.value)}
            placeholder="Ex: MSKU1234567"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo
          </label>
          <select
            value={trackingType}
            onChange={(e) => setTrackingType(e.target.value as 'container' | 'bl')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          >
            <option value="container">Container</option>
            <option value="bl">Bill of Lading</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Companhia (Opcional)
          </label>
          <input
            type="text"
            value={shippingLine}
            onChange={(e) => setShippingLine(e.target.value)}
            placeholder="Ex: MSC"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>

        <div className="flex items-end">
          <button
            onClick={handleTrack}
            disabled={loading}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm whitespace-nowrap"
          >
            {loading ? 'Rastreando...' : 'Rastrear'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-md text-sm mb-4">
          {error}
        </div>
      )}

      {/* Resultados */}
      {trackingData && (
        <div className="space-y-4">
          {/* Status Resumido */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Código:</span>
                <span className="ml-2 font-medium">{trackingData.code || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-600">Status:</span>
                <span className="ml-2 font-medium">{trackingData.status || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-600">Atualização:</span>
                <span className="ml-2 font-medium">
                  {trackingData.last_update
                    ? new Date(trackingData.last_update).toLocaleDateString('pt-BR')
                    : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Timeline Compacta */}
          {trackingData.history && trackingData.history.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Últimos Eventos</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {trackingData.history.slice(0, 5).map((event, index) => (
                  <div key={index} className="flex items-start space-x-3 text-sm">
                    <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 truncate">{event.message}</p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span>{new Date(event.date).toLocaleDateString('pt-BR')}</span>
                        {event.location && (
                          <>
                            <span>•</span>
                            <span className="truncate">{event.location}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {trackingData.history.length > 5 && (
                <p className="text-xs text-gray-500 mt-2">
                  +{trackingData.history.length - 5} eventos anteriores
                </p>
              )}
            </div>
          )}

          {trackingData.remainingCredit && (
            <div className="text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded">
              Créditos restantes: {trackingData.remainingCredit}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
