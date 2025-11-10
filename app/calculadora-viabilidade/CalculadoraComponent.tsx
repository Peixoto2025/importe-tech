
'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import NCMSearchAdvanced from './components/NCMSearchAdvanced'
import FreightCalculator from './components/FreightCalculator'
import ResultsDisplay from './components/ResultsDisplay'
import InvoiceUpload from '@/components/calculadora/InvoiceUpload'
import { classificarViabilidade } from '@/lib/calc/viabilidade-status'

// Dados iniciais do formulário
const dadosIniciais = {
  // Produto
  ncm: '',
  descricaoProduto: '',
  precoUnitarioUsd: 0,
  quantidade: 0,
  pesoTotalKg: 0,
  volumeTotalCbm: 0,

  // Alíquotas (serão preenchidas automaticamente pelo NCM)
  aliquotaII: 0,
  aliquotaIPI: 0,
  aliquotaPIS: 2.1,
  aliquotaCOFINS: 9.65,

  // Frete
  modoFrete: 'lcl',
  rateCbmUsd: 150,
  rateTonUsd: 350,
  minimoUsd: 300,
  freteUsd: 0,

  // Seguro
  seguroTipo: 'percentual',
  seguroValorUsd: 0,
  seguroPercentual: 0.5,

  // AFRMM
  afrmm: false,

  // Custos origem (USD)
  thcUsd: 150,
  pickupUsd: 50,
  docFeeUsd: 75,
  outrosOrigemUsd: 25,

  // Custos destino (BRL)
  desembaracoBrl: 2000,
  siscomexBrl: 153,
  capataziaUsd: 600,
  armazenagemBrl: 500,
  scannerBrl: 200,
  entregaLocalBrl: 300,

  // Câmbio e tributos
  ptaxAuto: 5.20,
  cambioOverride: 0,
  ufDestino: 'SP',
  aliquotaICMS: 18,
  fecp: 0,

  // IOF e outros
  iofSimulacao: true,
  iofPercentual: 0.38,

  // Análise
  margemDesejada: 30
}

interface CalculadoraComponentProps {
  onCalculationComplete?: (results: any, formData: any) => void;
  isPublicAccess?: boolean;
}

export default function CalculadoraComponent({ 
  onCalculationComplete,
  isPublicAccess = false 
}: CalculadoraComponentProps = {}) {
  const [dados, setDados] = useState(dadosIniciais)
  const [resultados, setResultados] = useState(null)
  const [etapaAtual, setEtapaAtual] = useState(1)
  const [mounted, setMounted] = useState(false)
  const [manualTaxes, setManualTaxes] = useState(false)
  const [exportandoPDF, setExportandoPDF] = useState(false)
  const [extractedInfo, setExtractedInfo] = useState<any>(null)

  useEffect(() => {
    setMounted(true)
    // Buscar PTAX do dia
    buscarPTAX()
  }, [])

  const buscarPTAX = async () => {
    try {
      const response = await fetch('/api/ptax-bcb')
      if (response.ok) {
        const data = await response.json()
        setDados(prev => ({ ...prev, ptaxAuto: data.ptax }))
      }
    } catch (error) {
      console.log('Usando PTAX simulado:', dados.ptaxAuto)
    }
  }

  const aplicarSugestoesOrigem = () => {
    setDados(prev => ({
      ...prev,
      thcUsd: 150,
      pickupUsd: 50,
      docFeeUsd: 75,
      outrosOrigemUsd: 25
    }))
  }

  const aplicarSugestoesDestino = () => {
    setDados(prev => ({
      ...prev,
      desembaracoBrl: 2000,
      siscomexBrl: 153,
      capataziaUsd: 600,
      armazenagemBrl: 500,
      scannerBrl: 200,
      entregaLocalBrl: 300
    }))
  }

  const calcularViabilidade = () => {
    // Cálculos básicos
    const fobTotalUsd = dados.precoUnitarioUsd * dados.quantidade
    
    // Frete
    let freteUsd = 0
    if (dados.modoFrete === 'lcl') {
      const freteCbm = dados.rateCbmUsd * dados.volumeTotalCbm
      const freteTon = dados.rateTonUsd * (dados.pesoTotalKg / 1000)
      freteUsd = Math.max(freteCbm, freteTon, dados.minimoUsd)
    } else {
      freteUsd = dados.freteUsd
    }

    // Seguro
    const seguroUsd = dados.seguroTipo === 'valor' 
      ? dados.seguroValorUsd 
      : fobTotalUsd * (dados.seguroPercentual / 100)

    // Custos origem
    const custosOrigemUsd = dados.thcUsd + dados.pickupUsd + dados.docFeeUsd + dados.outrosOrigemUsd

    // AFRMM - Alterado para 8%
    const afrmmUsd = dados.afrmm ? freteUsd * 0.08 : 0

    // CIF USD
    const cifUsd = fobTotalUsd + freteUsd + seguroUsd + custosOrigemUsd + afrmmUsd

    // Câmbio efetivo (PTAX + 2% markup)
    const cambioEfetivo = dados.cambioOverride > 0 ? dados.cambioOverride : dados.ptaxAuto * 1.02

    // CIF BRL
    const cifBrl = cifUsd * cambioEfetivo

    // Tributos
    const iiBrl = cifBrl * (dados.aliquotaII / 100)
    const ipiBrl = (cifBrl + iiBrl) * (dados.aliquotaIPI / 100)
    
    const basePisCofins = cifBrl + iiBrl + ipiBrl
    const pisBrl = basePisCofins * (dados.aliquotaPIS / 100)
    const cofinsBrl = basePisCofins * (dados.aliquotaCOFINS / 100)

    // Despesas destino
    const despesasDestinoBrl = dados.desembaracoBrl + dados.siscomexBrl + dados.capataziaUsd + dados.armazenagemBrl + dados.scannerBrl + dados.entregaLocalBrl

    // Base ICMS (por dentro)
    const aliquotaICMSTotal = (dados.aliquotaICMS + dados.fecp) / 100
    const baseIcms = (cifBrl + iiBrl + ipiBrl + pisBrl + cofinsBrl + despesasDestinoBrl) / (1 - aliquotaICMSTotal)
    
    const icmsBrl = baseIcms * (dados.aliquotaICMS / 100)
    const fecpBrl = baseIcms * (dados.fecp / 100)

    // IOF simulação
    const iofBrl = dados.iofSimulacao ? cifBrl * (dados.iofPercentual / 100) : 0

    // Totais
    const totalTributos = iiBrl + ipiBrl + pisBrl + cofinsBrl + icmsBrl + fecpBrl
    const custoTotalBrl = baseIcms + iofBrl
    const custoUnitarioBrl = custoTotalBrl / dados.quantidade

    // Preço sugerido
    const precoSugerido = custoTotalBrl / (1 - dados.margemDesejada / 100)
    const precoSugeridoUnitario = precoSugerido / dados.quantidade

    // ✅ Classificação de viabilidade usando nova função - VERIFICANDO SE ESTÁ CALCULANDO
    const viabilidade = classificarViabilidade({
      fobUSD: fobTotalUsd,
      fxEfetivo: cambioEfetivo,
      custoAterrissadoBRL: custoTotalBrl,
      precoVendaBRL: precoSugerido,
      cifBRL: cifBrl,
      tributosBRL: totalTributos,
      margemAlvoPct: 20  // Margem padrão de 20%
    })

    // Análise de viabilidade (manter para compatibilidade)
    const percentualTributos = (totalTributos / cifBrl) * 100
    let statusViabilidade = viabilidade.status
    let corStatus = viabilidade.status === 'VIÁVEL' ? 'text-green-600' : 
                    viabilidade.status === 'ATENÇÃO' ? 'text-yellow-600' : 'text-red-600'

    const resultadosCalculados = {
      fobTotalUsd,
      freteUsd,
      seguroUsd,
      custosOrigemUsd,
      afrmmUsd,
      cifUsd,
      cambioEfetivo,
      cifBrl,
      iiBrl,
      ipiBrl,
      pisBrl,
      cofinsBrl,
      baseIcms,
      icmsBrl,
      fecpBrl,
      iofBrl,
      despesasDestinoBrl,
      totalTributos,
      custoTotalBrl,
      custoUnitarioBrl,
      percentualTributos,
      statusViabilidade,
      corStatus,
      precoSugerido,
      precoSugeridoUnitario,
      totalCreditos: 0,
      // ✅ Adicionar classificação de viabilidade - RESULTADO DO CÁLCULO
      viabilidade: {
        ...viabilidade,
        // Log para verificar se está calculando
        debug: {
          fobUSD: fobTotalUsd,
          fxEfetivo: cambioEfetivo,
          custoAterrissadoBRL: custoTotalBrl,
          precoVendaBRL: precoSugerido,
          cifBRL: cifBrl,
          tributosBRL: totalTributos,
          calculado: true
        }
      }
    }

    console.log('🔄 Dados enviados para classificarViabilidade:', {
      fobUSD: fobTotalUsd,
      fxEfetivo: cambioEfetivo,
      custoAterrissadoBRL: custoTotalBrl,
      precoVendaBRL: precoSugerido,
      cifBRL: cifBrl,
      tributosBRL: totalTributos
    })
    
    console.log('✅ Resultado da classificação:', viabilidade)

    setResultados(resultadosCalculados)
    
    // Se for acesso público, chamar callback em vez de mostrar resultados
    if (isPublicAccess && onCalculationComplete) {
      onCalculationComplete(resultadosCalculados, dados);
      return;
    }
    
    setEtapaAtual(5) // Ir para a etapa de resultados apenas se autenticado
  }

  const handleNCMSelect = (ncmData) => {
    setDados(prev => ({
      ...prev,
      ncm: ncmData.ncm,
      descricaoProduto: ncmData.descricao,
      // Só aplicar alíquotas se não estiver em modo manual
      ...(manualTaxes ? {} : {
        aliquotaII: ncmData.aliquotas.ii,
        aliquotaIPI: ncmData.aliquotas.ipi,
        aliquotaPIS: ncmData.aliquotas.pis,
        aliquotaCOFINS: ncmData.aliquotas.cofins
      })
    }))
  }

  const handleUnitSelect = (unit) => {
    setDados(prev => ({
      ...prev,
      unidadeTributaria: unit
    }))
  }

  // Detectar alteração manual nas alíquotas
  const handleTaxChange = (field, value) => {
    setManualTaxes(true) // Ativar modo manual ao editar
    setDados(prev => ({
      ...prev,
      [field]: parseFloat(value) || 0
    }))
  }

  const exportarPDF = async () => {
    if (!resultados) {
      alert('Nenhum resultado para exportar. Calcule a viabilidade primeiro.');
      return;
    }

    setExportandoPDF(true);
    
    try {
      // Importar módulo diretamente
      const { generateViabilityPdf } = await import('../../lib/pdf/simple-pdf-generator');

      // Preparar dados no formato correto
      const dadosPDF = {
        cliente: 'Cliente ImporteTech',
        ncm: dados.ncm || 'N/A',
        descricao: dados.descricaoProduto || 'Produto',
        valorFOB: resultados.fobTotalUsd || 0,
        peso: dados.pesoTotalKg || 0,
        frete: resultados.freteUsd || 0,
        seguro: resultados.seguroUsd || 0,
        taxas: {
          ii: resultados.iiBrl || 0,
          ipi: resultados.ipiBrl || 0,
          pis: resultados.pisBrl || 0,
          cofins: resultados.cofinsBrl || 0,
          icms: resultados.icmsBrl || 0
        },
        custoTotal: resultados.custoTotalBrl || 0,
        margem: dados.margemDesejada || 30,
        precoSugerido: resultados.precoSugerido || 0,
        observacoes: `Simulação realizada com NCM ${dados.ncm || 'N/A'}, PTAX R$ ${(resultados.cambioEfetivo || 5.20).toFixed(4)}, UF ${dados.ufDestino || 'SP'}. Status: ${resultados.statusViabilidade || 'OK'}. Percentual de tributos: ${(resultados.percentualTributos || 0).toFixed(1)}%.`
      };

      await generateViabilityPdf(dadosPDF);
      
    } catch (error) {
      console.error('Erro ao exportar PDF:', error);
      alert('Erro ao gerar PDF. Verifique os dados e tente novamente.');
    } finally {
      setExportandoPDF(false);
    }
  };

  const handleDataExtracted = (extractionResult: any) => {
    setExtractedInfo(extractionResult);
  };

  if (!mounted) return null

  return (
    <div className="mx-auto max-w-7xl p-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {isPublicAccess ? 'Teste Nossa Calculadora Gratuitamente' : 'Calculadora de Viabilidade'}
        </h1>
        <p className="text-gray-600 text-lg">
          {isPublicAccess 
            ? 'Faça uma simulação completa e veja os resultados após criar sua conta gratuita'
            : 'Sistema completo com busca automática de NCM, PTAX em tempo real, múltiplos modos de frete e análise tributária detalhada'
          }
        </p>
      </div>

      {/* Navegação por etapas */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-4">
          {[1, 2, 3, 4, 5].map(etapa => (
            <button
              key={etapa}
              onClick={() => setEtapaAtual(etapa)}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                etapa === etapaAtual
                  ? 'bg-blue-600 text-white'
                  : etapa < etapaAtual
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-600'
              }`}
            >
              {etapa < etapaAtual ? '✓' : etapa}
            </button>
          ))}
        </div>
        <div className="text-center mt-2">
          <span className="text-sm text-gray-600">
            {etapaAtual === 1 ? 'Produto e NCM' :
             etapaAtual === 2 ? 'Frete e Seguro' :
             etapaAtual === 3 ? 'Custos e Despesas' :
             etapaAtual === 4 ? 'Tributos e Câmbio' :
             'Resultados'}
          </span>
        </div>
      </div>

      {/* Etapa 1: Upload de Invoice + Produto e NCM */}
      {etapaAtual === 1 && (
        <div className="space-y-6">
          {/* Upload de Invoice - sempre visível */}
          <InvoiceUpload 
            onDataExtracted={handleDataExtracted}
            form={dados}
            setForm={setDados}
          />
          
          {/* Mostrar resumo dos dados extraídos se houver */}
          {extractedInfo && (
            <Card className="bg-green-50 border-green-200">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="ri-check-line text-green-600"></i>
                </div>
                <div>
                  <h3 className="font-medium text-green-900 mb-1">
                    Dados importados com sucesso!
                  </h3>
                  <p className="text-sm text-green-700">
                    Campos preenchidos automaticamente. Revise e complete as informações abaixo.
                  </p>
                  {extractedInfo.missing && extractedInfo.missing.length > 0 && (
                    <p className="text-sm text-yellow-700 mt-1">
                      <i className="ri-information-line mr-1"></i>
                      Ainda faltam: {extractedInfo.missing.join(', ')}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* Formulário de produto - sempre visível */}
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <i className="ri-box-line text-blue-600 mr-2"></i>
              Informações do Produto
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preço Unitário (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dados.precoUnitarioUsd || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, precoUnitarioUsd: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="25.50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade</label>
                <input
                  type="number"
                  value={dados.quantidade || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, quantidade: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="1000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Peso Total (Kg)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dados.pesoTotalKg || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, pesoTotalKg: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="500.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Volume Total (CBM)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dados.volumeTotalCbm || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, volumeTotalCbm: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="2.50"
                />
              </div>
            </div>
          </Card>

          <NCMSearchAdvanced
            value={dados.ncm}
            description={dados.descricaoProduto}
            onSelect={handleNCMSelect}
            onUnitSelect={handleUnitSelect}
            manualTaxes={manualTaxes}
            onManualTaxesChange={setManualTaxes}
          />

          <div className="flex justify-center">
            <Button onClick={() => setEtapaAtual(2)} className="whitespace-nowrap">
              Próxima Etapa: Frete e Seguro
            </Button>
          </div>
        </div>
      )}

      {/* Etapa 2: Frete e Seguro */}
      {etapaAtual === 2 && (
        <div className="space-y-6">
          <FreightCalculator
            dados={dados}
            setDados={setDados}
            aplicarSugestoesOrigem={aplicarSugestoesOrigem}
          />

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setEtapaAtual(1)} className="whitespace-nowrap">
              Etapa Anterior
            </Button>
            <Button onClick={() => setEtapaAtual(3)} className="whitespace-nowrap">
              Próxima Etapa: Custos
            </Button>
          </div>
        </div>
      )}

      {/* Etapa 3: Custos e Despesas */}
      {etapaAtual === 3 && (
        <div className="space-y-6">
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <i className="ri-money-dollar-circle-line text-green-600 mr-2"></i>
              Custos de Origem (USD)
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">THC (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dados.thcUsd || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, thcUsd: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pickup (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dados.pickupUsd || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, pickupUsd: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Doc Fee (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dados.docFeeUsd || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, docFeeUsd: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Outros (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dados.outrosOrigemUsd || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, outrosOrigemUsd: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-center">
              <Button variant="outline" onClick={aplicarSugestoesOrigem} className="whitespace-nowrap">
                <i className="ri-magic-line mr-2"></i>
                Aplicar Sugestões Padrão
              </Button>
            </div>
          </Card>

          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <i className="ri-map-pin-line text-red-600 mr-2"></i>
              Despesas de Destino (BRL)
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Desembaraço (BRL)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dados.desembaracoBrl || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, desembaracoBrl: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SISCOMEX (BRL)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dados.siscomexBrl || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, siscomexBrl: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Capatazia (BRL)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dados.capataziaUsd || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, capataziaUsd: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-center">
              <Button variant="outline" onClick={aplicarSugestoesDestino} className="whitespace-nowrap">
                <i className="ri-magic-line mr-2"></i>
                Aplicar Sugestões Padrão
              </Button>
            </div>
          </Card>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setEtapaAtual(2)} className="whitespace-nowrap">
              Etapa Anterior
            </Button>
            <Button onClick={() => setEtapaAtual(4)} className="whitespace-nowrap">
              Próxima Etapa: Tributos
            </Button>
          </div>
        </div>
      )}

      {/* Etapa 4: Tributos e Câmbio */}
      {etapaAtual === 4 && (
        <div className="space-y-6">
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <i className="ri-government-line text-purple-600 mr-2"></i>
              Configurações Tributárias
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">UF de Desembaraço</label>
                <select
                  value={dados.ufDestino}
                  onChange={(e) => setDados(prev => ({ 
                    ...prev, 
                    ufDestino: e.target.value,
                    aliquotaICMS: e.target.value === 'SP' ? 18 : 17,
                    fecp: ['RJ', 'CE', 'PE'].includes(e.target.value) ? 2 : 0
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 pr-8"
                >
                  <option value="SP">São Paulo (18%)</option>
                  <option value="SC">Santa Catarina (17%)</option>
                  <option value="RJ">Rio de Janeiro (18% + 2% FECP)</option>
                  <option value="PR">Paraná (19%)</option>
                  <option value="MG">Minas Gerais (18%)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Câmbio Efetivo (BRL/USD)</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    step="0.0001"
                    value={dados.cambioOverride || dados.ptaxAuto * 1.02}
                    onChange={(e) => setDados(prev => ({ ...prev, cambioOverride: parseFloat(e.target.value) || 0 }))}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                  <Button variant="outline" onClick={buscarPTAX} size="sm" className="whitespace-nowrap">
                    <i className="ri-refresh-line"></i>
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">PTAX + 2% markup: R$ {(dados.ptaxAuto * 1.02).toFixed(4)}</p>
              </div>
            </div>

            {/* Alíquotas manuais com flag de travamento */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">Alíquotas de Importação</h3>
                {manualTaxes && (
                  <div className="flex items-center text-amber-600 text-sm">
                    <i className="ri-lock-line mr-1"></i>
                    Modo manual ativo
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">II (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={dados.aliquotaII || ''}
                    onChange={(e) => handleTaxChange('aliquotaII', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">IPI (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={dados.aliquotaIPI || ''}
                    onChange={(e) => handleTaxChange('aliquotaIPI', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PIS (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={dados.aliquotaPIS || ''}
                    onChange={(e) => handleTaxChange('aliquotaPIS', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">COFINS (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={dados.aliquotaCOFINS || ''}
                    onChange={(e) => handleTaxChange('aliquotaCOFINS', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
              
              {manualTaxes && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-amber-800">
                      <i className="ri-information-line mr-1"></i>
                      Alíquotas travadas - não serão sobrescritas por novos lookups de NCM
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setManualTaxes(false)}
                      className="text-xs whitespace-nowrap"
                    >
                      <i className="ri-unlock-line mr-1"></i>
                      Destravar
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* IOF Simulação */}
            <div className="mt-6 flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
              <div>
                <h4 className="font-medium text-yellow-900">IOF para Simulação</h4>
                <p className="text-sm text-yellow-700">Adicional de {dados.iofPercentual}% sobre CIF (não aplicado no câmbio)</p>
              </div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={dados.iofSimulacao}
                  onChange={(e) => setDados(prev => ({ ...prev, iofSimulacao: e.target.checked }))}
                  className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
                />
                <span className="text-sm text-yellow-700">Incluir IOF</span>
              </label>
            </div>
          </Card>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setEtapaAtual(3)} className="whitespace-nowrap">
              Etapa Anterior
            </Button>
            <Button onClick={calcularViabilidade} className="bg-green-600 hover:bg-green-700 whitespace-nowrap">
              <i className="ri-calculator-line mr-2"></i>
              Calcular Viabilidade
            </Button>
          </div>
        </div>
      )}

      {/* Etapa 5: Resultados */}
      {etapaAtual === 5 && resultados && (
        <div className="space-y-6">
          <ResultsDisplay resultados={resultados} dados={dados} />
          
          <div className="flex justify-center space-x-4">
            <Button variant="outline" onClick={() => setEtapaAtual(4)} className="whitespace-nowrap">
              Voltar para Editar
            </Button>
            <Button 
              onClick={exportarPDF}
              disabled={exportandoPDF}
              className="border border-blue-500 text-blue-600 hover:bg-blue-50 whitespace-nowrap flex items-center justify-center"
            >
              {exportandoPDF ? (
                <>
                  <i className="ri-loader-4-line mr-2 animate-spin"></i>
                  Gerando PDF...
                </>
              ) : (
                <>
                  <i className="ri-file-pdf-line mr-2"></i>
                  Exportar PDF
                </>
              )}
            </Button>
            <Button onClick={() => {
              setDados(dadosIniciais)
              setResultados(null)
              setEtapaAtual(1)
              setExtractedInfo(null)
            }} className="whitespace-nowrap">
              Nova Simulação
            </Button>
          </div>
        </div>
      )}

      {/* Informações de apoio */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <div className="text-xs text-gray-500 space-y-1">
          <p>• <strong>NCM Automático:</strong> Busca II/IPI/PIS/COFINS com override manual</p>
          <p>• <strong>PTAX:</strong> Cotação BCB do dia com markup de +2% (editável)</p>
          <p>• <strong>Frete:</strong> LCL (rate/CBM, rate/TON, mínimo) ou valor fixo</p>
          <p>• <strong>AFRMM:</strong> 25% do frete marítimo quando aplicável</p>
          <p>• <strong>ICMS:</strong> Por UF com FECP opcional</p>
          <p>• <strong>IOF:</strong> Simulação opcional (não aplicado no câmbio do dia)</p>
        </div>
      </div>
    </div>
  )
}
