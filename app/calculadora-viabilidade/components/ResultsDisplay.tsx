
'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import { supabase } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';
import { classificarViabilidade } from '@/lib/calc/viabilidade-status';

const formatarMoeda = (valor: number, moeda = 'BRL') => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: moeda,
    minimumFractionDigits: 2
  }).format(valor);
};

const formatarPercentual = (valor: number) => {
  return `${valor.toFixed(2)}%`;
};

interface ResultsDisplayProps {
  resultados: any;
  dados: any;
  onNovaSimulacao?: () => void;
}

export default function ResultsDisplay({ resultados, dados, onNovaSimulacao }: ResultsDisplayProps) {
  const router = useRouter();
  const [salvando, setSalvando] = useState(false);
  const [enviandoSolicitacao, setEnviandoSolicitacao] = useState(false);

  // ✅ CORRIGIR: Calcular o fator corretamente usando os dados corretos
  const fobTotalBrl = resultados.fobTotalUsd * resultados.cambioEfetivo;
  const custoFinalBrl = resultados.custoTotalBrl || resultados.custoAterrisadoTotal || 0;
  const precoVendaBrl = resultados.precoSugerido || 0;
  const tributosTotalBrl =
    (resultados.iiBrl || 0) +
    (resultados.ipiBrl || 0) +
    (resultados.pisBrl || 0) +
    (resultados.cofinsBrl || 0) +
    (resultados.icmsBrl || 0) +
    (resultados.fecpBrl || 0);

  // ✅ CÁLCULO CORRETO DA VIABILIDADE
  const analiseViabilidade = classificarViabilidade({
    fobUSD: resultados.fobTotalUsd || 0,
    fxEfetivo: resultados.cambioEfetivo || 5.2,
    custoAterrissadoBRL: custoFinalBrl,
    precoVendaBRL: precoVendaBrl,
    cifBRL: resultados.cifBrl || 0,
    tributosBRL: tributosTotalBrl,
    margemAlvoPct: dados.margemDesejada || 20,
    fatorMin: 2.0,
    fatorMax: 3.0
  });

  // Debug para verificar se está calculando
  console.log('🔍 DADOS PARA CÁLCULO DO FATOR:', {
    fobUSD: resultados.fobTotalUsd,
    fobBRL: fobTotalBrl,
    custoFinalBRL: custoFinalBrl,
    precoVendaBRL: precoVendaBrl,
    fatorCalculado: analiseViabilidade.fatorVenda,
    status: analiseViabilidade.status
  });

  // Cores baseadas no status
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'VIÁVEL':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'ATENÇÃO':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'NÃO VIÁVEL':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const salvarNoHistorico = async () => {
    setSalvando(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Você precisa estar logado para salvar no histórico');
        return;
      }

      // Preparar dados para salvar
      const dadosParaSalvar = {
        user_id: user.id,
        ncm: dados.ncm || null,
        description: dados.descricaoProduto || `Simulação ${dados.ncm || 'NCM não identificado'}`,
        quantity: dados.quantidade || 1,
        unit_price_usd: dados.precoUnitarioUsd || 0,
        total_weight_kg: dados.pesoTotalKg || 0,
        total_volume_cbm: dados.volumeTotalCbm || 0,
        freight_usd: resultados.freteUsd || 0,
        insurance_usd: resultados.seguroUsd || 0,
        fob_total_usd: resultados.fobTotalUsd || 0,
        cif_brl: resultados.cifBrl || 0,
        total_taxes_brl: analiseViabilidade.tributosSobreCIFPct || 0,
        total_cost_brl: custoFinalBrl,
        suggested_price_brl: resultados.precoSugerido || 0,
        margin_percent: dados.margemDesejada || 20,
        viability_status: analiseViabilidade.status || 'PENDENTE',
        exchange_rate: resultados.cambioEfetivo || 5.2,
        uf_destination: dados.ufDestino || 'SP',
        tax_rates: {
          ii: dados.aliquotaII || 0,
          ipi: dados.aliquotaIPI || 0,
          pis: dados.aliquotaPIS || 2.1,
          cofins: dados.aliquotaCOFINS || 9.65,
          icms: dados.aliquotaICMS || 18
        },
        costs_breakdown: {
          thc_usd: dados.thcUsd || 0,
          pickup_usd: dados.pickupUsd || 0,
          doc_fee_usd: dados.docFeeUsd || 0,
          customs_clearance_brl: dados.desembaracoBrl || 0,
          siscomex_brl: dados.siscomexBrl || 0
        },
        viability_analysis: analiseViabilidade || null,
        created_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('simulacoes_viabilidade')
        .insert(dadosParaSalvar);

      if (error) throw error;

      alert('✅ Simulação salva no histórico com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar no histórico:', error);
      alert('❌ Erro ao salvar no histórico. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const enviarParaSolicitacao = async () => {
    setEnviandoSolicitacao(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Você precisa estar logado para enviar solicitação');
        return;
      }

      // Preparar dados da solicitação baseados na calculadora
      const descricaoDetalhada = `
📋 SOLICITAÇÃO DE IMPORTAÇÃO - Baseada em Análise de Viabilidade

🔍 PRODUTO:
• NCM: ${dados.ncm || 'A definir'}
• Descrição: ${dados.descricaoProduto || 'Produto para importação'}
• Quantidade: ${dados.quantidade || 1} unidades
• Peso total: ${dados.pesoTotalKg || 0} kg
• Volume: ${dados.volumeTotalCbm || 0} cbm

💰 ANÁLISE FINANCEIRA:
• Preço FOB unitário: ${formatarMoeda(dados.precoUnitarioUsd || 0, 'USD')}
• FOB em BRL: ${formatarMoeda(fobTotalBrl)}
• Custo total aterrissado: ${formatarMoeda(custoFinalBrl)}
• Status de viabilidade: ${analiseViabilidade.status || 'PENDENTE'}
• Margem atual: ${formatarPercentual(analiseViabilidade.margemRealPct || 0)}
• Fator de viabilidade: ${analiseViabilidade.fatorVenda || 'N/A'}x (FOB → Preço Final)

🚚 LOGÍSTICA:
• Frete estimado: ${formatarMoeda(resultados.freteUsd || 0, 'USD')}
• Seguro: ${formatarMoeda(resultados.seguroUsd || 0, 'USD')}
• UF destino: ${dados.ufDestino || 'SP'}

📊 TRIBUTOS:
• Imposto de Importação: ${formatarPercentual(dados.aliquotaII || 0)}
• IPI: ${formatarPercentual(dados.aliquotaIPI || 0)}
• Total de tributos: ${formatarMoeda(tributosTotalBrl)}
• Carga tributária: ${formatarPercentual(analiseViabilidade.tributosSobreCIFPct || 0)}

${analiseViabilidade.razoes && analiseViabilidade.razoes.length > 0 ? `
⚠️ PONTOS DE ATENÇÃO:
${analiseViabilidade.razoes.map((razao: string) => `• ${razao}`).join('\n')}
` : ''}

${analiseViabilidade.sugestoes && analiseViabilidade.sugestoes.length > 0 ? `
💡 RECOMENDAÇÕES:
${analiseViabilidade.sugestoes.map((sugestao: string) => `• ${sugestao}`).join('\n')}
` : ''}

⏰ Esta solicitação foi gerada automaticamente a partir da Calculadora de Viabilidade em ${new Date().toLocaleString('pt-BR')}.
      `.trim();

      const { error } = await supabase
        .from('sourcing_request')
        .insert({
          user_id: user.id,
          title: `Importação - ${dados.descricaoProduto || dados.ncm || 'Produto'} - ${dados.quantidade || 1} unidades`,
          description: descricaoDetalhada,
          quantity: dados.quantidade || 1,
          target_price: dados.precoUnitarioUsd || null,
          comments: `Análise de viabilidade: ${analiseViabilidade.status || 'PENDENTE'}. Câmbio usado: R$ ${(resultados.cambioEfetivo || 5.2).toFixed(4)}. Fator: ${analiseViabilidade.fatorVenda}x`,
          status: 'pending',
          priority:
            analiseViabilidade.status === 'NÃO VIÁVEL'
              ? 'high'
              : analiseViabilidade.status === 'ATENÇÃO'
                ? 'medium'
                : 'normal'
        });

      if (error) throw error;

      const confirmar = confirm(
        '✅ Solicitação de importação criada com sucesso!\n\nDeseja ir para a página de solicitações para acompanhar?'
      );
      if (confirmar) {
        router.push('/sourcing/pedidos');
      }
    } catch (error) {
      console.error('Erro ao criar solicitação:', error);
      alert('❌ Erro ao criar solicitação. Tente novamente.');
    } finally {
      setEnviandoSolicitacao(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Status da Viabilidade */}
      <Card>
        <div className="text-center mb-6">
          <div className={`inline-flex items-center px-4 py-2 rounded-full border font-semibold text-lg ${getStatusColor(
            analiseViabilidade.status
          )}`}>
            <i
              className={`mr-2 ${
                analiseViabilidade.status === 'VIÁVEL'
                  ? 'ri-checkbox-circle-line'
                  : analiseViabilidade.status === 'ATENÇÃO'
                    ? 'ri-error-warning-line'
                    : 'ri-close-circle-line'
              }`}
            ></i>
            Status da Viabilidade: {analiseViabilidade.status}
          </div>
        </div>

        {/* ✅ EXIBIÇÃO CORRETA DOS FATORES */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {formatarPercentual(analiseViabilidade.margemRealPct)}
            </div>
            <div className="text-sm text-blue-700">Margem atual (alvo {dados.margemDesejada || 20}%)</div>
          </div>

          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{analiseViabilidade.fatorVenda}x</div>
            <div className="text-sm text-purple-700">Fator de viabilidade (ideal 2–3x)</div>
            <div className="text-xs text-purple-600 mt-1">
              FOB: {formatarMoeda(fobTotalBrl)} → Final: {formatarMoeda(precoVendaBrl)}
            </div>
          </div>

          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">
              {formatarPercentual(analiseViabilidade.tributosSobreCIFPct)}
            </div>
            <div className="text-sm text-orange-700">Tributos/CIF</div>
          </div>

          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{analiseViabilidade.fatorCusto}x</div>
            <div className="text-sm text-green-700">Fator de custo</div>
            <div className="text-xs text-green-600 mt-1">FOB → Custo Final</div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-green-50 rounded-lg">
            <div className="text-lg font-semibold text-green-800 mb-2">Preço Recomendado</div>
            <div className="text-2xl font-bold text-green-600">
              {formatarMoeda(analiseViabilidade.precoRecomendadoBRL)}
            </div>
            <div className="text-sm text-green-700">
              Margem sugerida: {formatarPercentual(analiseViabilidade.margemSugeridaPct)}
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-lg font-semibold text-gray-800 mb-2">Preço Atual</div>
            <div className="text-2xl font-bold text-gray-600">
              {formatarMoeda(resultados.precoSugerido)}
            </div>
            <div className="text-sm text-gray-700">
              Margem atual: {formatarPercentual(analiseViabilidade.margemRealPct)}
            </div>
          </div>
        </div>

        {/* Razões */}
        {analiseViabilidade.razoes && analiseViabilidade.razoes.length > 0 && (
          <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-200">
            <h3 className="font-semibold text-red-800 mb-2 flex items-center">
              <i className="ri-alert-line mr-2"></i>
              Problemas Identificados
            </h3>
            <ul className="space-y-1">
              {analiseViabilidade.razoes.map((razao: string, index: number) => (
                <li key={index} className="text-sm text-red-700 flex items-start">
                  <i className="ri-arrow-right-s-line mr-1 mt-0.5 text-red-500"></i>
                  {razao}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recomendações */}
        {analiseViabilidade.sugestoes && analiseViabilidade.sugestoes.length > 0 && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-2 flex items-center">
              <i className="ri-lightbulb-line mr-2"></i>
              Recomendações
            </h3>
            <ul className="space-y-1">
              {analiseViabilidade.sugestoes.map((sugestao: string, index: number) => (
                <li key={index} className="text-sm text-blue-700 flex items-start">
                  <i className="ri-arrow-right-s-line mr-1 mt-0.5 text-blue-500"></i>
                  {sugestao}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {/* Resumo Financeiro */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="ri-money-dollar-circle-line text-green-600 mr-2"></i>
            Composição de Custos
          </h3>

          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">FOB Total (USD)</span>
              <span className="font-medium">{formatarMoeda(resultados.fobTotalUsd, 'USD')}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">FOB Total (BRL)</span>
              <span className="font-medium text-blue-600">
                {formatarMoeda(fobTotalBrl)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Frete Internacional</span>
              <span className="font-medium">{formatarMoeda(resultados.freteUsd, 'USD')}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Seguro</span>
              <span className="font-medium">{formatarMoeda(resultados.seguroUsd, 'USD')}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">CIF (USD)</span>
              <span className="font-medium">{formatarMoeda(resultados.cifUsd, 'USD')}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200 font-semibold">
              <span className="text-gray-800">CIF (BRL)</span>
              <span className="text-blue-600">{formatarMoeda(resultados.cifBrl)}</span>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="ri-government-line text-red-600 mr-2"></i>
            Tributos e Taxas
          </h3>

          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Imposto de Importação</span>
              <span className="font-medium">{formatarMoeda(resultados.iiBrl)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">IPI</span>
              <span className="font-medium">{formatarMoeda(resultados.ipiBrl)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">PIS</span>
              <span className="font-medium">{formatarMoeda(resultados.pisBrl)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">COFINS</span>
              <span className="font-medium">{formatarMoeda(resultados.cofinsBrl)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">ICMS</span>
              <span className="font-medium">{formatarMoeda(resultados.icmsBrl)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200 font-semibold">
              <span className="text-gray-800">Total Tributos</span>
              <span className="text-red-600">
                {formatarMoeda(tributosTotalBrl)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Resultado Final */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <i className="ri-calculator-line text-blue-600 mr-2"></i>
          Resultado Final
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {formatarMoeda(custoFinalBrl)}
            </div>
            <div className="text-sm text-gray-600">Custo Total Aterrissado</div>
            <div className="text-xs text-gray-500 mt-1">
              Unitário: {formatarMoeda(custoFinalBrl / (dados.quantidade || 1))}
            </div>
            <div className="text-xs text-blue-600 mt-1 font-medium">
              Fator: {analiseViabilidade.fatorCusto}x sobre FOB
            </div>
          </div>

          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {formatarMoeda(resultados.precoSugerido)}
            </div>
            <div className="text-sm text-gray-600">Preço de Venda Sugerido</div>
            <div className="text-xs text-gray-500 mt-1">
              {formatarMoeda(resultados.precoSugerido / (dados.quantidade || 1))}
            </div>
            <div className="text-xs text-green-600 mt-1 font-medium">
              Fator: {analiseViabilidade.fatorVenda}x sobre FOB
            </div>
          </div>

          <div className="text-center">
            <div
              className={`text-3xl font-bold mb-2 ${
                analiseViabilidade.status === 'VIÁVEL'
                  ? 'text-green-600'
                  : analiseViabilidade.status === 'ATENÇÃO'
                    ? 'text-yellow-600'
                    : 'text-red-600'
              }`}
            >
              {formatarPercentual(analiseViabilidade.tributosSobreCIFPct)}
            </div>
            <div className="text-sm text-gray-600">Carga Tributária</div>
            <div
              className={`text-xs mt-1 font-medium ${
                analiseViabilidade.status === 'VIÁVEL'
                  ? 'text-green-600'
                  : analiseViabilidade.status === 'ATENÇÃO'
                    ? 'text-yellow-600'
                    : 'text-red-600'
              }`}
            >
              {analiseViabilidade.status}
            </div>
          </div>
        </div>

        {/* ✅ EXPLICAÇÃO CORRETA DO FATOR */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
            <i className="ri-information-line mr-2"></i>
            Como interpretar o fator de viabilidade
          </h4>
          <div className="text-sm text-gray-600 space-y-2">
            <p>
              <strong>Fator {analiseViabilidade.fatorVenda}x:</strong> O preço de venda é {analiseViabilidade.fatorVenda} vezes maior que o FOB em BRL.
            </p>
            <p>
              <strong>Exemplo prático:</strong>
            </p>
            <div className="bg-white p-3 rounded border ml-4">
              <div className="text-xs space-y-1">
                <div>• FOB: {formatarMoeda(fobTotalBrl)}</div>
                <div>• Custo Final: {formatarMoeda(custoFinalBrl)} (fator {analiseViabilidade.fatorCusto}x)</div>
                <div>• Preço Venda: {formatarMoeda(precoVendaBrl)} (fator {analiseViabilidade.fatorVenda}x)</div>
              </div>
            </div>
            <div className="flex items-center mt-3 space-x-6 text-xs">
              <span className="text-green-600 font-medium">✓ VIÁVEL: 2,0x - 3,0x</span>
              <span className="text-yellow-600 font-medium">⚠ ATENÇÃO: próximo aos limites</span>
              <span className="text-red-600 font-medium">✗ NÃO VIÁVEL: &gt; 3,0x</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Informações Adicionais */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <i className="ri-information-line text-gray-600 mr-2"></i>
          Parâmetros da Simulação
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-700">NCM:</span>
            <div className="text-gray-600">{dados.ncm || 'N/D'}</div>
          </div>
          <div>
            <span className="font-medium text-gray-700">Câmbio:</span>
            <div className="text-gray-600">R$ {resultados.cambioEfetivo.toFixed(4)}</div>
          </div>
          <div>
            <span className="font-medium text-gray-700">UF Destino:</span>
            <div className="text-gray-600">{dados.ufDestino}</div>
          </div>
          <div>
            <span className="font-medium text-gray-700">Margem Alvo:</span>
            <div className="text-gray-600">{dados.margemDesejada}%</div>
          </div>
        </div>
      </Card>

      {/* Botões de Ação - Movidos para o final */}
      <Card>
        <div className="flex flex-wrap gap-4 justify-center">
          <Button
            onClick={onNovaSimulacao}
            className="bg-gray-600 hover:bg-gray-700 text-white whitespace-nowrap flex items-center cursor-pointer"
          >
            <i className="ri-refresh-line mr-2"></i>
            Nova Simulação
          </Button>

          <Button
            onClick={salvarNoHistorico}
            disabled={salvando}
            className="bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap flex items-center cursor-pointer"
          >
            {salvando ? (
              <>
                <i className="ri-loader-4-line mr-2 animate-spin"></i>
                Salvando...
              </>
            ) : (
              <>
                <i className="ri-save-line mr-2"></i>
                Salvar no Histórico
              </>
            )}
          </Button>

          <Button
            onClick={enviarParaSolicitacao}
            disabled={enviandoSolicitacao}
            className="bg-green-600 hover:bg-green-700 text-white whitespace-nowrap flex items-center cursor-pointer"
          >
            {enviandoSolicitacao ? (
              <>
                <i className="ri-loader-4-line mr-2 animate-spin"></i>
                Enviando...
              </>
            ) : (
              <>
                <i className="ri-send-plane-2-line mr-2"></i>
                Enviar para Solicitação
              </>
            )}
          </Button>
        </div>

        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            <i className="ri-information-line mr-1"></i>
            Salve sua simulação no histórico ou envie diretamente para nossa equipe de sourcing
          </p>
        </div>
      </Card>
    </div>
  );
}
