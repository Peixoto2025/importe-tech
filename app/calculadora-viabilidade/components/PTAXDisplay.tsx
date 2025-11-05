
'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface PTAXDisplayProps {
  dados: any;
  setDados: (fn: (prev: any) => any) => void;
}

export default function PTAXDisplay({ dados, setDados }: PTAXDisplayProps) {
  const [ptaxLoading, setPtaxLoading] = useState(false);
  const [ptaxError, setPtaxError] = useState('');
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState<Date | null>(null);

  // Buscar PTAX do BCB (integração com dados abertos)
  const buscarPTAX = async () => {
    setPtaxLoading(true);
    setPtaxError('');
    
    try {
      // Tentar buscar PTAX da API do BCB
      const response = await fetch('/api/ptax-bcb');
      
      if (response.ok) {
        const data = await response.json();
        setDados(prev => ({
          ...prev,
          ptaxAuto: data.cotacao || 5.20 // Fallback se não conseguir
        }));
        setUltimaAtualizacao(new Date());
      } else {
        throw new Error('Erro na API do BCB');
      }
    } catch (error) {
      console.warn('Erro ao buscar PTAX, usando fallback:', error);
      
      // Fallback para dados simulados (cache local ou valor padrão)
      const ptaxFallback = 5.20; // Valor simulado para desenvolvimento
      setDados(prev => ({
        ...prev,
        ptaxAuto: ptaxFallback
      }));
      setUltimaAtualizacao(new Date());
      setPtaxError('Usando cotação simulada. Conecte-se à internet para dados em tempo real.');
    }
    
    setPtaxLoading(false);
  };

  // Buscar PTAX automaticamente ao carregar
  useEffect(() => {
    if (dados.ptaxAuto === 0) {
      buscarPTAX();
    }
  }, []);

  // Câmbio efetivo (com markup oculto de +2%)
  const cambioEfetivo = dados.cambioOverride > 0 
    ? dados.cambioOverride 
    : dados.ptaxAuto * (1 + dados.markupOculto / 100);

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
        <i className="ri-exchange-dollar-line text-blue-600 mr-2"></i>
        Câmbio e Conversão
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PTAX BCB */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-blue-900 flex items-center">
              <i className="ri-bank-line mr-2"></i>
              PTAX BCB (Oficial)
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={buscarPTAX}
              disabled={ptaxLoading}
              className="text-blue-600 border-blue-300 hover:bg-blue-100 whitespace-nowrap"
            >
              {ptaxLoading ? (
                <i className="ri-loader-4-line animate-spin"></i>
              ) : (
                <i className="ri-refresh-line"></i>
              )}
            </Button>
          </div>

          <div className="text-2xl font-bold text-blue-900 mb-2">
            R$ {dados.ptaxAuto.toFixed(4)}
          </div>

          {ultimaAtualizacao && (
            <p className="text-xs text-blue-700">
              Última atualização: {ultimaAtualizacao.toLocaleString('pt-BR')}
            </p>
          )}

          {ptaxError && (
            <div className="mt-3 p-2 bg-yellow-100 border border-yellow-300 rounded text-xs text-yellow-800">
              <i className="ri-alert-line mr-1"></i>
              {ptaxError}
            </div>
          )}
        </div>

        {/* Câmbio Efetivo */}
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <h3 className="font-semibold text-green-900 mb-3 flex items-center">
            <i className="ri-calculator-line mr-2"></i>
            Câmbio Efetivo para Cálculo
          </h3>

          <div className="text-2xl font-bold text-green-900 mb-2">
            R$ {cambioEfetivo.toFixed(4)}
          </div>

          <p className="text-xs text-green-700">
            PTAX + 2% de markup operacional
          </p>

          {dados.cambioOverride > 0 && (
            <div className="mt-2 p-2 bg-orange-100 border border-orange-300 rounded text-xs text-orange-800">
              <i className="ri-edit-line mr-1"></i>
              Usando taxa personalizada
            </div>
          )}
        </div>

        {/* Override Manual */}
        <div className="lg:col-span-2">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Override de Câmbio (opcional)
              </label>
              <input
                type="number"
                step="0.0001"
                min="0"
                value={dados.cambioOverride || ''}
                onChange={(e) => setDados(prev => ({ 
                  ...prev, 
                  cambioOverride: parseFloat(e.target.value) || 0 
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: 5.2500 (deixe vazio para usar PTAX + markup)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Use para simular cenários com taxa específica
              </p>
            </div>

            {dados.cambioOverride > 0 && (
              <Button
                variant="outline"
                onClick={() => setDados(prev => ({ ...prev, cambioOverride: 0 }))}
                className="mt-6 text-red-600 border-red-300 hover:bg-red-50 whitespace-nowrap"
              >
                <i className="ri-close-line mr-1"></i>
                Limpar
              </Button>
            )}
          </div>
        </div>

        {/* Despesas de Origem (USD) */}
        <div className="lg:col-span-2 mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="ri-ship-line text-orange-600 mr-2"></i>
              Despesas de Origem (USD)
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDados(prev => ({
                  ...prev,
                  thcOrigin: 150,
                  pickup: 50,
                  docFee: 75,
                  outrasOrigemUsd: 25
                }));
              }}
              className="text-orange-600 border-orange-300 hover:bg-orange-50 whitespace-nowrap"
            >
              <i className="ri-magic-line mr-1"></i>
              Aplicar Sugestões
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                THC/Origin Handling
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={dados.thcOrigin || ''}
                onChange={(e) => setDados(prev => ({ ...prev, thcOrigin: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="USD 150"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pickup
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={dados.pickup || ''}
                onChange={(e) => setDados(prev => ({ ...prev, pickup: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="USD 50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Doc Fee
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={dados.docFee || ''}
                onChange={(e) => setDados(prev => ({ ...prev, docFee: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="USD 75"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Outras
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={dados.outrasOrigemUsd || ''}
                onChange={(e) => setDados(prev => ({ ...prev, outrasOrigemUsd: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="USD 25"
              />
            </div>
          </div>

          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              <i className="ri-lightbulb-line text-yellow-500 mr-1"></i>
              <strong>Sugestão:</strong> Para cálculo preciso, use os valores sugeridos como base e ajuste conforme necessário.
              Total de despesas de origem: <strong>USD {((dados.thcOrigin || 0) + (dados.pickup || 0) + (dados.docFee || 0) + (dados.outrasOrigemUsd || 0)).toFixed(2)}</strong>
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
