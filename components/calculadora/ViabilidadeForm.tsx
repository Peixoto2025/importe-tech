
'use client';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { calcularViabilidade } from '@/lib/calc/viabilidade';
import { getPTAX } from '@/lib/fx/ptax';
import { BRL } from '@/lib/money';
import NCMSearch from './NCMSearch';
import { supabase } from '@/lib/supabase-client';
import { useNcmInfo } from '@/lib/hooks/useNcmInfo';

export function ViabilidadeForm() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const [formData, setFormData] = useState({
    ncm: '',
    valor_fob_usd: 0,
    quantidade: 1,
    peso_kg: 0,
    frete_origem_usd: 0,
    seguro_usd: 0,
    cotacao_usd: 0,
    aliquota_ii: 0.14,
    aliquota_ipi: 0,
    aliquota_pis: 0.0165,
    aliquota_cofins: 0.076,
    despachante: 800,
    armazenagem_percent: 2,
    handling: 150,
    taxa_siscomex: 185,
    margem_cambio_percent: 1.5,
    frete_origem_percent: 5,
    seguro_percent: 0.2
  });

  const [ptax, setPTAX] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [defaultsLoaded, setDefaultsLoaded] = useState(false);
  const [ptaxLoaded, setPtaxLoaded] = useState(false);

  // Hook para buscar informações do NCM
  const ncmInfo = useNcmInfo(formData.ncm);

  // Calcular resultado usando useMemo para evitar recálculos desnecessários
  const resultado = useMemo(() => {
    if (!mounted || !formData.valor_fob_usd || !formData.quantidade) return null;
    
    try {
      return calcularViabilidade({
        ...formData,
        cotacao_usd: formData.cotacao_usd || ptax?.valor || 5.5
      });
    } catch (error) {
      console.error('Erro no cálculo:', error);
      return null;
    }
  }, [formData, ptax, mounted]);

  // Preencher alíquotas automaticamente quando NCM info estiver disponível
  useEffect(() => {
    if (!mounted || !ncmInfo) return;
    
    setFormData(prev => {
      // Só atualiza se realmente mudou para evitar loops
      if (prev.aliquota_ii !== ncmInfo.ii || 
          prev.aliquota_ipi !== ncmInfo.ipi || 
          prev.aliquota_pis !== ncmInfo.pis || 
          prev.aliquota_cofins !== ncmInfo.cofins) {
        return {
          ...prev,
          aliquota_ii: ncmInfo.ii,
          aliquota_ipi: ncmInfo.ipi,
          aliquota_pis: ncmInfo.pis,
          aliquota_cofins: ncmInfo.cofins
        };
      }
      return prev;
    });
  }, [ncmInfo, mounted]);

  // Carregar custos padrão - apenas uma vez
  useEffect(() => {
    if (!mounted || defaultsLoaded) return;
    
    const loadDefaults = async () => {
      try {
        const { data } = await supabase.from('ref_cost_defaults').select('*');
        if (data) {
          const defaults: any = {};
          data.forEach(item => {
            defaults[item.key] = item.amount;
          });
          
          setFormData(prev => ({
            ...prev,
            despachante: defaults.despachante || prev.despachante,
            armazenagem_percent: defaults.armazenagem || prev.armazenagem_percent,
            handling: defaults.handling || prev.handling,
            taxa_siscomex: defaults.taxa_siscomex || prev.taxa_siscomex,
            margem_cambio_percent: defaults.margem_cambio || prev.margem_cambio_percent,
            frete_origem_percent: defaults.frete_origem || prev.frete_origem_percent,
            seguro_percent: defaults.seguro || prev.seguro_percent
          }));
        }
      } catch (error) {
        console.error('Erro ao carregar custos padrão:', error);
      } finally {
        setDefaultsLoaded(true);
      }
    };

    loadDefaults();
  }, [mounted, defaultsLoaded]);

  // Buscar PTAX automaticamente - apenas uma vez
  useEffect(() => {
    if (!mounted || ptaxLoaded) return;
    
    const loadPTAX = async () => {
      try {
        const p = await getPTAX();
        setPTAX(p);
        if (p?.sell && formData.cotacao_usd === 0) {
          setFormData(prev => ({ ...prev, cotacao_usd: p.sell }));
        }
      } catch (error) {
        console.error('Erro ao carregar PTAX:', error);
      } finally {
        setPtaxLoaded(true);
      }
    };

    loadPTAX();
  }, [mounted, ptaxLoaded, formData.cotacao_usd]);

  const salvar = useCallback(async () => {
    if (!resultado) return;
    try {
      await fetch('/api/calc/log', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          user_id: undefined,
          ptax: ptax,
          payload: formData,
          result: resultado
        })
      });
      alert('Simulação salva com sucesso!');
    } catch (error) {
      alert('Erro ao salvar simulação');
    }
  }, [resultado, ptax, formData]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simular loading para feedback visual
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  }, []);

  // Função para garantir que valores não sejam NaN
  const safeValue = useCallback((value: any, defaultValue: number = 0) => {
    const num = Number(value);
    return isNaN(num) ? defaultValue : num;
  }, []);

  const handleNCMSelect = useCallback((ncm: any) => {
    setFormData(prev => ({
      ...prev,
      ncm: ncm.codigo,
      aliquota_ii: safeValue(ncm.aliquota_ii, 0.14),
      aliquota_ipi: safeValue(ncm.aliquota_ipi, 0),
      aliquota_pis: safeValue(ncm.aliquota_pis, 0.0165),
      aliquota_cofins: safeValue(ncm.aliquota_cofins, 0.076)
    }));
  }, [safeValue]);

  const usePTAX = useCallback(() => {
    if (ptax?.valor) {
      setFormData(prev => ({ ...prev, cotacao_usd: ptax.valor }));
    }
  }, [ptax]);

  if (!mounted) return null;

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* NCM Search */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            NCM (Código ou Descrição)
          </label>
          <NCMSearch onSelect={handleNCMSelect} />
        </div>

        {/* Alíquotas */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-3">Alíquotas (%)</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">II</label>
              <input
                type="number"
                step="0.01"
                value={formData.aliquota_ii === 0 ? '' : (formData.aliquota_ii * 100).toFixed(2)}
                onChange={(e) => setFormData(prev => ({ ...prev, aliquota_ii: safeValue(e.target.value) / 100 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">IPI</label>
              <input
                type="number"
                step="0.01"
                value={formData.aliquota_ipi === 0 ? '' : (formData.aliquota_ipi * 100).toFixed(2)}
                onChange={(e) => setFormData(prev => ({ ...prev, aliquota_ipi: safeValue(e.target.value) / 100 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">PIS</label>
              <input
                type="number"
                step="0.01"
                value={formData.aliquota_pis === 0 ? '' : (formData.aliquota_pis * 100).toFixed(2)}
                onChange={(e) => setFormData(prev => ({ ...prev, aliquota_pis: safeValue(e.target.value) / 100 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">COFINS</label>
              <input
                type="number"
                step="0.01"
                value={formData.aliquota_cofins === 0 ? '' : (formData.aliquota_cofins * 100).toFixed(2)}
                onChange={(e) => setFormData(prev => ({ ...prev, aliquota_cofins: safeValue(e.target.value) / 100 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Dados Básicos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor FOB (USD)
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.valor_fob_usd === 0 ? '' : formData.valor_fob_usd}
              onChange={(e) => setFormData(prev => ({ ...prev, valor_fob_usd: safeValue(e.target.value) }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantidade
            </label>
            <input
              type="number"
              value={formData.quantidade === 0 ? '' : formData.quantidade}
              onChange={(e) => setFormData(prev => ({ ...prev, quantidade: safeValue(e.target.value, 1) }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Peso (kg)
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.peso_kg === 0 ? '' : formData.peso_kg}
              onChange={(e) => setFormData(prev => ({ ...prev, peso_kg: safeValue(e.target.value) }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        {/* Custos Logísticos */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-3">Custos Logísticos</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Frete Origem (% FOB)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.frete_origem_percent === 0 ? '' : formData.frete_origem_percent}
                onChange={(e) => setFormData(prev => ({ ...prev, frete_origem_percent: safeValue(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Seguro (% FOB)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.seguro_percent === 0 ? '' : formData.seguro_percent}
                onChange={(e) => setFormData(prev => ({ ...prev, seguro_percent: safeValue(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Margem Câmbio (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.margem_cambio_percent === 0 ? '' : formData.margem_cambio_percent}
                onChange={(e) => setFormData(prev => ({ ...prev, margem_cambio_percent: safeValue(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Custos Fixos */}
        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-3">Custos Fixos (BRL)</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Despachante
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.despachante === 0 ? '' : formData.despachante}
                onChange={(e) => setFormData(prev => ({ ...prev, despachante: safeValue(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Handling
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.handling === 0 ? '' : formData.handling}
                onChange={(e) => setFormData(prev => ({ ...prev, handling: safeValue(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Taxa SISCOMEX
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.taxa_siscomex === 0 ? '' : formData.taxa_siscomex}
                onChange={(e) => setFormData(prev => ({ ...prev, taxa_siscomex: safeValue(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Armazenagem (% FOB)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.armazenagem_percent === 0 ? '' : formData.armazenagem_percent}
                onChange={(e) => setFormData(prev => ({ ...prev, armazenagem_percent: safeValue(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Cotação */}
        <div className="bg-yellow-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-3">Cotação</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                USD/BRL (Manual)
              </label>
              <input
                type="number"
                step="0.0001"
                value={formData.cotacao_usd === 0 ? '' : formData.cotacao_usd}
                onChange={(e) => setFormData(prev => ({ ...prev, cotacao_usd: safeValue(e.target.value) }))}
                placeholder={ptax?.valor ? `PTAX: ${ptax.valor}` : 'Carregando...'}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {ptax && (
              <div className="flex flex-col justify-center">
                <p className="text-sm text-gray-600">
                  PTAX: {BRL(ptax.valor)} - {new Date(ptax.data).toLocaleDateString('pt-BR')}
                </p>
                <button
                  type="button"
                  onClick={usePTAX}
                  className="text-sm text-blue-600 hover:text-blue-800 text-left cursor-pointer"
                >
                  Usar PTAX atual
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            {isLoading ? 'Calculando...' : 'Calcular Viabilidade'}
          </button>
          
          {resultado && (
            <button
              type="button"
              onClick={salvar}
              className="bg-green-600 text-white py-3 px-6 rounded-md hover:bg-green-700 whitespace-nowrap cursor-pointer"
            >
              Salvar
            </button>
          )}
        </div>
      </form>

      {/* Resultado - Calculado automaticamente */}
      {resultado && (
        <div className="mt-8 bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4">Resultado da Viabilidade</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Valores CIF */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Valores CIF</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>CIF USD:</span>
                  <span className="font-medium">US$ {resultado.cifUSD.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between">
                  <span>CIF BRL:</span>
                  <span className="font-medium">R$ {resultado.cifBRL.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Taxa Câmbio:</span>
                  <span>{resultado.taxaCambio.toLocaleString('pt-BR', {minimumFractionDigits: 4})}</span>
                </div>
              </div>
            </div>

            {/* Impostos */}
            <div className="bg-red-50 p-4 rounded-lg">
              <h4 className="font-semibold text-red-800 mb-2">Impostos</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>II:</span>
                  <span className="font-medium">R$ {resultado.ii.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between">
                  <span>IPI:</span>
                  <span className="font-medium">R$ {resultado.ipi.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between">
                  <span>PIS:</span>
                  <span className="font-medium">R$ {resultado.pis.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between">
                  <span>COFINS:</span>
                  <span className="font-medium">R$ {resultado.cofins.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between">
                  <span>ICMS:</span>
                  <span className="font-medium">R$ {resultado.icms.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between">
                  <span>IOF:</span>
                  <span className="font-medium">R$ {resultado.iof.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
              </div>
            </div>

            {/* Custos e Total */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">Custos e Total</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Custos Fixos:</span>
                  <span className="font-medium">R$ {resultado.custosFixos.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between font-bold">
                    <span>Custo Total:</span>
                    <span className="text-green-700">R$ {resultado.custoTotal.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Custo Unitário:</span>
                    <span className="text-green-700">R$ {resultado.custoUnitario.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Detalhes dos Custos */}
          <div className="mt-6 bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-800 mb-2">Detalhamento dos Custos</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex justify-between">
                <span>FOB:</span>
                <span>US$ {resultado.detalhes.fobUSD.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
              </div>
              <div className="flex justify-between">
                <span>Frete:</span>
                <span>US$ {resultado.detalhes.freteOrigemUSD.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
              </div>
              <div className="flex justify-between">
                <span>Seguro:</span>
                <span>US$ {resultado.detalhes.seguroUSD.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
              </div>
              <div className="flex justify-between">
                <span>Armazenagem:</span>
                <span>R$ {resultado.detalhes.armazenagem.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
              </div>
              <div className="flex justify-between">
                <span>Despachante:</span>
                <span>R$ {resultado.detalhes.despachante.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
              </div>
              <div className="flex justify-between">
                <span>Handling:</span>
                <span>R$ {resultado.detalhes.handling.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
              </div>
              <div className="flex justify-between">
                <span>SISCOMEX:</span>
                <span>R$ {resultado.detalhes.taxaSiscomex.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
