'use client';

import { useState, useEffect, useRef } from 'react';
import Card from '../../components/ui/Card';

interface MetricData {
  timestamp: string;
  value: number;
  change: number;
}

interface RealTimeMetric {
  id: string;
  name: string;
  icon: string;
  color: string;
  unit: string;
  currentValue: number;
  previousValue: number;
  change: number;
  data: MetricData[];
  status: 'online' | 'offline' | 'warning';
}

export default function RealTimeMetrics() {
  const [metrics, setMetrics] = useState({
    siscomexStatus: 'checking',
    comexstatStatus: 'checking',
    supabaseStatus: 'checking',
    lastUpdate: new Date(),
    dataSource: 'Verificando...'
  });

  useEffect(() => {
    checkDataSources();
    const interval = setInterval(checkDataSources, 60000); // Verifica a cada minuto
    return () => clearInterval(interval);
  }, []);

  const checkDataSources = async () => {
    try {
      // Testa conectividade com APIs oficiais
      const testNCM = '85171231';
      const result = await externalNCMAPI.searchNCM(testNCM);
      
      setMetrics({
        siscomexStatus: result?.fonte === 'siscomex' ? 'online' : 'offline',
        comexstatStatus: result?.fonte === 'siscomex' ? 'online' : 'offline',
        supabaseStatus: result?.fonte === 'supabase' ? 'online' : 'connected',
        lastUpdate: new Date(),
        dataSource: result ? externalNCMAPI.getDataSourceInfo(result.fonte, result.status) : 'Offline'
      });
    } catch (error) {
      setMetrics(prev => ({
        ...prev,
        siscomexStatus: 'offline',
        comexstatStatus: 'offline',
        supabaseStatus: 'connected',
        dataSource: '🔄 Base Supabase (Fallback)'
      }));
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return '🟢';
      case 'connected': return '🔵';
      case 'offline': return '🔴';
      default: return '🟡';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'Online';
      case 'connected': return 'Conectado';
      case 'offline': return 'Offline';
      default: return 'Verificando...';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Status das Fontes de Dados
      </h3>

      <div className="space-y-4">
        {/* Status das APIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Siscomex</span>
              <span className="text-xs">
                {getStatusIcon(metrics.siscomexStatus)} {getStatusText(metrics.siscomexStatus)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Portal Único Siscomex</p>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">ComexStat</span>
              <span className="text-xs">
                {getStatusIcon(metrics.comexstatStatus)} {getStatusText(metrics.comexstatStatus)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">MDIC - Estatísticas</p>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Supabase</span>
              <span className="text-xs">
                {getStatusIcon(metrics.supabaseStatus)} {getStatusText(metrics.supabaseStatus)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Base Local (10.507 NCMs)</p>
          </div>
        </div>

        {/* Fonte ativa */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-blue-900">Fonte Ativa:</span>
              <p className="text-sm text-blue-700 mt-1">{metrics.dataSource}</p>
            </div>
            <button
              onClick={checkDataSources}
              className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
            >
              <i className="ri-refresh-line mr-1"></i>
              Atualizar
            </button>
          </div>
          <p className="text-xs text-blue-600 mt-2">
            Última verificação: {metrics.lastUpdate.toLocaleTimeString()}
          </p>
        </div>

        {/* Estratégia de fallback */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Estratégia de Dados:</h4>
          <div className="space-y-2 text-xs text-gray-600">
            <div className="flex items-center">
              <span className="w-6">1.</span>
              <span>🟢 APIs Oficiais (Siscomex/ComexStat)</span>
            </div>
            <div className="flex items-center">
              <span className="w-6">2.</span>
              <span>🔄 Base Supabase (10.507 NCMs reais)</span>
            </div>
            <div className="flex items-center">
              <span className="w-6">3.</span>
              <span>📋 Base Local (NCMs mais comuns)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}