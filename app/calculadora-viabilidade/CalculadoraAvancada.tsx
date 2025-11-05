
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import NCMSearchAdvanced from './components/NCMSearchAdvanced';
import PTAXDisplay from './components/PTAXDisplay';
import RegimeSelector from './components/RegimeSelector';
import FreightCalculator from './components/FreightCalculator';
import TaxCalculator from './components/TaxCalculator';
import ResultsDisplay from './components/ResultsDisplay';

// Defaults práticos editáveis
const DEFAULT_VALUES = {
  // AFRMM: on por padrão conforme solicitação
  afrmm: true,
  
  // Despesas destino (BRL) - editáveis
  despesasDestino: {
    desembaraco: 2000,
    siscomex: 153, // 115 + 1 adição (38)
    capatazia: 600,
    armazenagem: 500,
    scanner: 200,
    entregaLocal: 300,
    outrasFixas: 0
  },
  
  // Despesas origem (USD) - sugestões
  despesasOrigemSugeridas: {
    thc: 150,
    pickup: 50,
    docFee: 75,
    outras: 25
  },
  
  // IOF simulação: 0,38% on
  iofSimulacao: {
    ativo: true,
    percentual: 0.38
  },
  
  // PIS/COFINS padrões se não houver override do NCM
  pisCofinsPadrao: {
    pis: 2.1,
    cofins: 9.65
  },
  
  // Margem padrão
  margemDesejada: 20
};

// ICMS por UF com bandeiras (tabela fixa)
const ICMS_POR_UF = {
  'AC': { aliquota: 17, fecp: 0, nome: 'Acre', bandeira: '🏴󠁢󠁲󠁡󠁣󠁿' },
  'AL': { aliquota: 17, fecp: 0, nome: 'Alagoas', bandeira: '🏴󠁢󠁲󠁡󠁬󠁿' },
  'AP': { aliquota: 18, fecp: 0, nome: 'Amapá', bandeira: '🏴󠁢󠁲󠁡󠁰󠁿' },
  'AM': { aliquota: 18, fecp: 0, nome: 'Amazonas', bandeira: '🏴󠁢󠁲󠁡󠁭󠁿' },
  'BA': { aliquota: 18, fecp: 0, nome: 'Bahia', bandeira: '🏴󠁢󠁲󠁢󠁡󠁿' },
  'CE': { aliquota: 18, fecp: 2, nome: 'Ceará', bandeira: '🏴󠁢󠁲󠁣󠁥󠁿' },
  'DF': { aliquota: 18, fecp: 0, nome: 'Distrito Federal', bandeira: '🏴󠁢󠁲󠁤󠁦󠁿' },
  'ES': { aliquota: 17, fecp: 0, nome: 'Espírito Santo', bandeira: '🏴󠁢󠁲󠁥󠁳󠁿' },
  'GO': { aliquota: 17, fecp: 0, nome: 'Goiás', bandeira: '🏴󠁢󠁲󠁧󠁯󠁿' },
  'MA': { aliquota: 18, fecp: 0, nome: 'Maranhão', bandeira: '🏴󠁢󠁲󠁭󠁡󠁿' },
  'MT': { aliquota: 17, fecp: 0, nome: 'Mato Grosso', bandeira: '🏴󠁢󠁲󠁭󠁴󠁿' },
  'MS': { aliquota: 17, fecp: 0, nome: 'Mato Grosso do Sul', bandeira: '🏴󠁢󠁲󠁭󠁳󠁿' },
  'MG': { aliquota: 18, fecp: 0, nome: 'Minas Gerais', bandeira: '🏴󠁢󠁲󠁭󠁧󠁿' },
  'PA': { aliquota: 17, fecp: 0, nome: 'Pará', bandeira: '🏴󠁢󠁲󠁰󠁡󠁿' },
  'PB': { aliquota: 18, fecp: 0, nome: 'Paraíba', bandeira: '🏴󠁢󠁲󠁰󠁢󠁿' },
  'PR': { aliquota: 19, fecp: 0, nome: 'Paraná', bandeira: '🏴󠁢󠁲󠁰󠁲󠁿' },
  'PE': { aliquota: 18, fecp: 2, nome: 'Pernambuco', bandeira: '🏴󠁢󠁲󠁰󠁥󠁿' },
  'PI': { aliquota: 18, fecp: 0, nome: 'Piauí', bandeira: '🏴󠁢󠁲󠁰󠁩󠁿' },
  'RJ': { aliquota: 18, fecp: 2, nome: 'Rio de Janeiro', bandeira: '🏴󠁢󠁲󠁲󠁪󠁿' },
  'RN': { aliquota: 18, fecp: 0, nome: 'Rio Grande do Norte', bandeira: '🏴󠁢󠁲󠁲󠁮󠁿' },
  'RS': { aliquota: 18, fecp: 0, nome: 'Rio Grande do Sul', bandeira: '🏴󠁢󠁲󠁲󠁳󠁿' },
  'RO': { aliquota: 17.5, fecp: 0, nome: 'Rondônia', bandeira: '🏴󠁢󠁲󠁲󠁯󠁿' },
  'RR': { aliquota: 17, fecp: 0, nome: 'Roraima', bandeira: '🏴󠁢󠁲󠁲󠁲󠁿' },
  'SC': { aliquota: 17, fecp: 0, nome: 'Santa Catarina', bandeira: '🏴󠁢󠁲󠁳󠁣󠁿' },
  'SP': { aliquota: 18, fecp: 0, nome: 'São Paulo', bandeira: '🏴󠁢󠁲󠁳󠁰󠁿' },
  'SE': { aliquota: 18, fecp: 0, nome: 'Sergipe', bandeira: '🏴󠁢󠁲󠁳󠁥󠁿' },
  'TO': { aliquota: 18, fecp: 0, nome: 'Tocantins', bandeira: '🏴󠁢󠁲󠁴󠁯󠁿' }
};

interface CalculadoraData {
  // Produto
  ncm: string;
  descricao: string;
  precoUnitUsd: number;
  quantidade: number;
  pesoTotalKg: number;
  volumeTotalCbm: number;
  
  // Frete e seguro
  modoFrete: 'lcl' | 'valor';
  rateCbmUsd: number;
  rateTonUsd: number;
  minimoUsd: number;
  freteUsd: number;
  afrmm: boolean;
  seguroTipo: 'valor' | 'percentual';
  seguroValorUsd: number;
  seguroPercentual: number;
  
  // Câmbio
  ptaxAuto: number;
  markupOculto: number; // 2% fixo
  cambioOverride: number;
  
  // Despesas origem (USD)
  thcOrigin: number;
  pickup: number;
  docFee: number;
  outrasOrigemUsd: number;
  
  // Despesas destino (BRL)
  desembaraco: number;
  siscomex: number;
  capatazia: number;
  armazenagem: number;
  scanner: number;
  entregaLocal: number;
  outrasFixasBrl: number;
  afrmmDestinoBrl: number;
  
  // Tributos e UF
  ufDesembaraco: string;
  aliquotaII: number;
  aliquotaIPI: number;
  aliquotaPIS: number;
  aliquotaCOFINS: number;
  fecpAtivo: boolean;
  fecpPercentual: number;
  iofSimulacao: boolean;
  iofPercentual: number;
  
  // Empresa/Regime
  regime: 'simples' | 'presumido' | 'real';
  creditoPisCofins: boolean;
  creditoICMS: boolean;
  creditoIPI: boolean;
  margemDesejada: number;
}

// Validações essenciais
const validarCampos = (data: CalculadoraData): string[] => {
  const erros: string[] = [];
  
  // NCM: 8 dígitos numéricos
  if (!data.ncm || !/^\d{8}$/.test(data.ncm)) {
    erros.push('NCM deve ter exatamente 8 dígitos numéricos');
  }
  
  // CBM vs kg: se ambos 0 em LCL, alertar
  if (data.modoFrete === 'lcl' && data.volumeTotalCbm === 0 && data.pesoTotalKg === 0) {
    erros.push('Para frete LCL, informe pelo menos peso total ou volume total');
  }
  
  // Frete LCL: exigir ao menos um (rate/CBM, rate/TON, mínimo)
  if (data.modoFrete === 'lcl') {
    if (data.rateCbmUsd === 0 && data.rateTonUsd === 0 && data.minimoUsd === 0) {
      erros.push('Para frete LCL, informe pelo menos: Rate/CBM, Rate/TON ou valor mínimo');
    }
  }
  
  // Seguro: valor ou %, não ambos
  if (data.seguroTipo === 'valor' && data.seguroValorUsd === 0) {
    erros.push('Informe o valor do seguro em USD');
  }
  if (data.seguroTipo === 'percentual' && data.seguroPercentual === 0) {
    erros.push('Informe o percentual do seguro sobre FOB');
  }
  
  // UF: obrigatório para ICMS
  if (!data.ufDesembaraco) {
    erros.push('Selecione a UF de desembaraço para cálculo do ICMS');
  }
  
  // Câmbio: > 0
  const cambioEfetivo = data.cambioOverride > 0 ? data.cambioOverride : data.ptaxAuto * (1 + data.markupOculto / 100);
  if (cambioEfetivo <= 0) {
    erros.push('Câmbio deve ser maior que zero. Verifique PTAX ou informe override');
  }
  
  // Campos obrigatórios básicos
  if (data.precoUnitUsd <= 0) erros.push('Preço unitário FOB deve ser maior que zero');
  if (data.quantidade <= 0) erros.push('Quantidade deve ser maior que zero');
  
  return erros;
};

export default function CalculadoraAvancada() {
  const [etapaAtual, setEtapaAtual] = useState(1);
  const [dados, setDados] = useState<CalculadoraData>({
    // Inicializar com defaults práticos
    ncm: '',
    descricao: '',
    precoUnitUsd: 0,
    quantidade: 1,
    pesoTotalKg: 0,
    volumeTotalCbm: 0,
    
    modoFrete: 'lcl',
    rateCbmUsd: 0,
    rateTonUsd: 0,
    minimoUsd: 0,
    freteUsd: 0,
    afrmm: DEFAULT_VALUES.afrmm,
    seguroTipo: 'percentual',
    seguroValorUsd: 0,
    seguroPercentual: 0.5,
    
    ptaxAuto: 0,
    markupOculto: 2, // Fixo 2%
    cambioOverride: 0,
    
    thcOrigin: 0,
    pickup: 0,
    docFee: 0,
    outrasOrigemUsd: 0,
    
    desembaraco: DEFAULT_VALUES.despesasDestino.desembaraco,
    siscomex: DEFAULT_VALUES.despesasDestino.siscomex,
    capatazia: DEFAULT_VALUES.despesasDestino.capatazia,
    armazenagem: DEFAULT_VALUES.despesasDestino.armazenagem,
    scanner: DEFAULT_VALUES.despesasDestino.scanner,
    entregaLocal: DEFAULT_VALUES.despesasDestino.entregaLocal,
    outrasFixasBrl: DEFAULT_VALUES.despesasDestino.outrasFixas,
    afrmmDestinoBrl: 0,
    
    ufDesembaraco: '',
    aliquotaII: 0,
    aliquotaIPI: 0,
    aliquotaPIS: DEFAULT_VALUES.pisCofinsPadrao.pis,
    aliquotaCOFINS: DEFAULT_VALUES.pisCofinsPadrao.cofins,
    fecpAtivo: false,
    fecpPercentual: 0,
    iofSimulacao: DEFAULT_VALUES.iofSimulacao.ativo,
    iofPercentual: DEFAULT_VALUES.iofSimulacao.percentual,
    
    regime: 'presumido',
    creditoPisCofins: false,
    creditoICMS: false,
    creditoIPI: false,
    margemDesejada: DEFAULT_VALUES.margemDesejada
  });

  const [resultados, setResultados] = useState<any>(null);
  const [errosValidacao, setErrosValidacao] = useState<string[]>([]);
  const [calculando, setCalculando] = useState(false);

  // Aplicar sugestões de despesas de origem
  const aplicarSugestoesOrigem = () => {
    setDados(prev => ({
      ...prev,
      thcOrigin: DEFAULT_VALUES.despesasOrigemSugeridas.thc,
      pickup: DEFAULT_VALUES.despesasOrigemSugeridas.pickup,
      docFee: DEFAULT_VALUES.despesasOrigemSugeridas.docFee,
      outrasOrigemUsd: DEFAULT_VALUES.despesasOrigemSugeridas.outras
    }));
  };

  // Atualizar ICMS/FECP quando UF muda
  useEffect(() => {
    if (dados.ufDesembaraco && ICMS_POR_UF[dados.ufDesembaraco]) {
      const uf = ICMS_POR_UF[dados.ufDesembaraco];
      setDados(prev => ({
        ...prev,
        fecpAtivo: uf.fecp > 0,
        fecpPercentual: uf.fecp
      }));
    }
  }, [dados.ufDesembaraco]);

  // Lógica de cálculo completa (R() = arredonda 2 casas)
  const calcularViabilidade = () => {
    setCalculando(true);
    
    // Validações essenciais
    const erros = validarCampos(dados);
    if (erros.length > 0) {
      setErrosValidacao(erros);
      setCalculando(false);
      return;
    }
    
    setErrosValidacao([]);
    
    try {
      // Função auxiliar para arredondamento
      const R = (valor: number): number => Math.round(valor * 100) / 100;
      
      // 1. FOB total (USD)
      const fobTotalUsd = R(dados.precoUnitUsd * dados.quantidade);
      
      // 2. Frete (USD)
      let freteUsd = 0;
      if (dados.modoFrete === 'lcl') {
        const freteCbm = dados.rateCbmUsd * dados.volumeTotalCbm;
        const freteTon = dados.rateTonUsd * (dados.pesoTotalKg / 1000);
        freteUsd = R(Math.max(freteCbm, freteTon, dados.minimoUsd));
      } else {
        freteUsd = R(dados.freteUsd);
      }
      
      // 3. Seguro (USD)
      const seguroUsd = dados.seguroTipo === 'valor' 
        ? R(dados.seguroValorUsd)
        : R(fobTotalUsd * dados.seguroPercentual / 100);
      
      // 4. Custos origem (USD)
      const custosOrigemUsd = R(dados.thcOrigin + dados.pickup + dados.docFee + dados.outrasOrigemUsd);
      
      // 5. AFRMM (USD) - posição única
      const afrmmUsd = dados.afrmm ? R(freteUsd * 0.25) : 0;
      
      // 6. CIF (USD)
      const cifUsd = R(fobTotalUsd + freteUsd + seguroUsd + custosOrigemUsd + afrmmUsd);
      
      // 7. Câmbio efetivo
      const cambioEfetivo = dados.cambioOverride > 0 
        ? dados.cambioOverride 
        : R(dados.ptaxAuto * (1 + dados.markupOculto / 100));
      
      // 8. CIF (BRL)
      const cifBrl = R(cifUsd * cambioEfetivo);
      
      // 9. II (BRL)
      const iiBrl = R(cifBrl * dados.aliquotaII / 100);
      
      // 10. IPI (BRL)
      const ipiBrl = R((cifBrl + iiBrl) * dados.aliquotaIPI / 100);
      
      // 11. Base PIS/COFINS
      const afrmmDestinoBrl = dados.afrmm ? 0 : dados.afrmmDestinoBrl; // Se já está em USD, não duplicar
      const basePisCofins = R(cifBrl + iiBrl + ipiBrl + afrmmDestinoBrl);
      
      // 12. PIS/COFINS (BRL)
      const pisBrl = R(basePisCofins * dados.aliquotaPIS / 100);
      const cofinsBrl = R(basePisCofins * dados.aliquotaCOFINS / 100);
      
      // 13. Despesas destino (BRL)
      const despesasDestinoBrl = R(
        dados.desembaraco + dados.siscomex + dados.capatazia + 
        dados.armazenagem + dados.scanner + dados.entregaLocal + 
        dados.outrasFixasBrl + afrmmDestinoBrl
      );
      
      // 14. Base ICMS (por dentro)
      const ufInfo = ICMS_POR_UF[dados.ufDesembaraco];
      const aliquotaIcmsTotal = ufInfo ? (ufInfo.aliquota + ufInfo.fecp) / 100 : 0.18;
      const baseIcms = R((cifBrl + iiBrl + ipiBrl + pisBrl + cofinsBrl + despesasDestinoBrl) / (1 - aliquotaIcmsTotal));
      
      // 15. ICMS/FECP (BRL)
      const icmsBrl = R(baseIcms * (ufInfo?.aliquota || 18) / 100);
      const fecpBrl = dados.fecpAtivo ? R(baseIcms * dados.fecpPercentual / 100) : 0;
      
      // 16. IOF simulação (BRL)
      const iofBrl = dados.iofSimulacao ? R(cifBrl * dados.iofPercentual / 100) : 0;
      
      // 17. Custo aterrissado total (BRL)
      const custoTotalBrl = R(baseIcms + iofBrl);
      
      // 18. Custo unitário (BRL/unid)
      const custoUnitarioBrl = R(custoTotalBrl / dados.quantidade);
      
      // 19. Créditos por regime
      let creditosPisCofins = 0;
      let creditosIcms = 0;
      let creditosIpi = 0;
      
      if (dados.regime !== 'simples') {
        if (dados.creditoPisCofins) {
          creditosPisCofins = R((pisBrl + cofinsBrl) * 0.85); // 85% aproveitamento
        }
        if (dados.creditoICMS) {
          creditosIcms = R(icmsBrl * 0.90); // 90% aproveitamento
        }
        if (dados.creditoIPI) {
          creditosIpi = R(ipiBrl * 0.80); // 80% aproveitamento
        }
      }
      
      const totalCreditos = R(creditosPisCofins + creditosIcms + creditosIpi);
      
      // 20. Custo líquido pós-crédito
      const custoLiquidoBrl = R(custoTotalBrl - totalCreditos);
      const custoLiquidoUnitario = R(custoLiquidoBrl / dados.quantidade);
      
      // 21. Preço sugerido
      const precoSugerido = dados.margemDesejada > 0 
        ? R(custoLiquidoBrl / (1 - dados.margemDesejada / 100))
        : custoLiquidoBrl;
      const precoSugeridoUnitario = R(precoSugerido / dados.quantidade);
      
      // 22. Análise de viabilidade
      const totalTributos = R(iiBrl + ipiBrl + pisBrl + cofinsBrl + icmsBrl + fecpBrl + iofBrl);
      const percentualTributos = R((totalTributos / cifBrl) * 100);
      
      let statusViabilidade = 'OK';
      let corStatus = 'text-green-600';
      if (percentualTributos > 60) {
        statusViabilidade = 'CRÍTICO';
        corStatus = 'text-red-600';
      } else if (percentualTributos > 40) {
        statusViabilidade = 'ATENÇÃO';
        corStatus = 'text-yellow-600';
      }
      
      // Resultado final
      const resultado = {
        // Bases
        fobTotalUsd,
        freteUsd,
        seguroUsd,
        custosOrigemUsd,
        afrmmUsd,
        cifUsd,
        cambioEfetivo,
        cifBrl,
        
        // Tributos
        iiBrl,
        ipiBrl,
        basePisCofins,
        pisBrl,
        cofinsBrl,
        despesasDestinoBrl,
        baseIcms,
        icmsBrl,
        fecpBrl,
        iofBrl,
        totalTributos,
        
        // Custos finais
        custoTotalBrl,
        custoUnitarioBrl,
        totalCreditos,
        custoLiquidoBrl,
        custoLiquidoUnitario,
        
        // Análise
        percentualTributos,
        statusViabilidade,
        corStatus,
        precoSugerido,
        precoSugeridoUnitario,
        
        // Detalhes
        ufInfo,
        breakdown: {
          tributos: { iiBrl, ipiBrl, pisBrl, cofinsBrl, icmsBrl, fecpBrl, iofBrl },
          creditos: { creditosPisCofins, creditosIcms, creditosIpi },
          despesas: { origem: custosOrigemUsd, destino: despesasDestinoBrl }
        }
      };
      
      setResultados(resultado);
      
    } catch (error) {
      console.error('Erro no cálculo:', error);
      setErrosValidacao(['Erro interno no cálculo. Verifique os dados informados.']);
    }
    
    setCalculando(false);
  };

  const etapas = [
    { numero: 1, titulo: 'Produto', icon: 'ri-box-3-line' },
    { numero: 2, titulo: 'Frete & Seguro', icon: 'ri-ship-line' },
    { numero: 3, titulo: 'Câmbio & Despesas', icon: 'ri-exchange-dollar-line' },
    { numero: 4, titulo: 'Impostos & Regime', icon: 'ri-receipt-line' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            ATENÇÃO: Isso é apenas uma análise prévia!
Para saber exatamente o valor final, consulte um de nossos especialistas.
          </h1>
          <p className="text-gray-600">
            Análise completa de custos de importação com integração PTAX e validações essenciais
          </p>
        </div>

        {/* Navegação de Etapas */}
        <div className="flex justify-center mb-8">
          <div className="flex space-x-4">
            {etapas.map((etapa) => (
              <button
                key={etapa.numero}
                onClick={() => setEtapaAtual(etapa.numero)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all whitespace-nowrap ${
                  etapaAtual === etapa.numero
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:bg-blue-50'
                }`}
              >
                <i className={`${etapa.icon} text-lg`}></i>
                <span className="font-medium">{etapa.titulo}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Conteúdo das Etapas */}
        <div className="mb-8">
          {etapaAtual === 1 && (
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <i className="ri-box-3-line text-blue-600 mr-2"></i>
                Informações do Produto
              </h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* NCM Search */}
                <div className="lg:col-span-2">
                  <NCMSearchAdvanced
                    value={dados.ncm}
                    description={dados.descricao}
                    onSelect={(ncmData) => {
                      setDados(prev => ({
                        ...prev,
                        ncm: ncmData.ncm,
                        descricao: ncmData.descricao,
                        aliquotaII: ncmData.aliquotas.ii || 0,
                        aliquotaIPI: ncmData.aliquotas.ipi || 0,
                        aliquotaPIS: ncmData.aliquotas.pis || DEFAULT_VALUES.pisCofinsPadrao.pis,
                        aliquotaCOFINS: ncmData.aliquotas.cofins || DEFAULT_VALUES.pisCofinsPadrao.cofins
                      }));
                    }}
                  />
                </div>

                {/* Preço e Quantidade */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preço Unitário FOB (USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={dados.precoUnitUsd || ''}
                    onChange={(e) => setDados(prev => ({ ...prev, precoUnitUsd: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: 125.50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantidade *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={dados.quantidade || ''}
                    onChange={(e) => setDados(prev => ({ ...prev, quantidade: parseInt(e.target.value) || 1 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: 100"
                  />
                </div>

                {/* Peso e Volume */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Peso Total (kg)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={dados.pesoTotalKg || ''}
                    onChange={(e) => setDados(prev => ({ ...prev, pesoTotalKg: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: 2500.00"
                  />
                  <p className="text-xs text-gray-500 mt-1">Para cálculo de frete LCL</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Volume Total (CBM)
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    value={dados.volumeTotalCbm || ''}
                    onChange={(e) => setDados(prev => ({ ...prev, volumeTotalCbm: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: 15.750"
                  />
                  <p className="text-xs text-gray-500 mt-1">Para cálculo de frete LCL</p>
                </div>
              </div>
            </Card>
          )}

          {etapaAtual === 2 && (
            <FreightCalculator
              dados={dados}
              setDados={setDados}
              aplicarSugestoesOrigem={aplicarSugestoesOrigem}
            />
          )}

          {etapaAtual === 3 && (
            <div className="space-y-6">
              <PTAXDisplay
                dados={dados}
                setDados={setDados}
              />
              
              {/* Despesas Destino */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                  <i className="ri-map-pin-line text-green-600 mr-2"></i>
                  Despesas de Destino (BRL)
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Desembaraço
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={dados.desembaraco || ''}
                      onChange={(e) => setDados(prev => ({ ...prev, desembaraco: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="R$ 2.000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SISCOMEX
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={dados.siscomex || ''}
                      onChange={(e) => setDados(prev => ({ ...prev, siscomex: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="R$ 153"
                    />
                    <p className="text-xs text-gray-500 mt-1">115 + 1 adição (38)</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Capatazia/THC
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={dados.capatazia || ''}
                      onChange={(e) => setDados(prev => ({ ...prev, capatazia: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="R$ 600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Armazenagem
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={dados.armazenagem || ''}
                      onChange={(e) => setDados(prev => ({ ...prev, armazenagem: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="R$ 500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Scanner
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={dados.scanner || ''}
                      onChange={(e) => setDados(prev => ({ ...prev, scanner: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="R$ 200"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Entrega Local
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={dados.entregaLocal || ''}
                      onChange={(e) => setDados(prev => ({ ...prev, entregaLocal: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="R$ 300"
                    />
                  </div>

                  <div className="md:col-span-2 lg:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Outras Taxas Fixas
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={dados.outrasFixasBrl || ''}
                      onChange={(e) => setDados(prev => ({ ...prev, outrasFixasBrl: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Campo livre para outras despesas"
                    />
                  </div>
                </div>
              </Card>
            </div>
          )}

          {etapaAtual === 4 && (
            <TaxCalculator
              dados={dados}
              setDados={setDados}
              icmsPorUf={ICMS_POR_UF}
            />
          )}
        </div>

        {/* Erros de Validação */}
        {errosValidacao.length > 0 && (
          <Card className="p-4 mb-6 bg-red-50 border-red-200">
            <div className="flex items-start">
              <i className="ri-error-warning-line text-red-600 text-xl mr-3 mt-0.5"></i>
              <div>
                <h3 className="text-red-800 font-semibold mb-2">Corrija os erros abaixo:</h3>
                <ul className="text-red-700 space-y-1">
                  {errosValidacao.map((erro, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-red-500 mr-2">•</span>
                      {erro}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        )}

        {/* Botões de Ação */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex space-x-3">
            {etapaAtual > 1 && (
              <Button
                variant="outline"
                onClick={() => setEtapaAtual(etapaAtual - 1)}
              >
                <i className="ri-arrow-left-line mr-2"></i>
                Anterior
              </Button>
            )}
            
            {etapaAtual < 4 && (
              <Button
                onClick={() => setEtapaAtual(etapaAtual + 1)}
              >
                Próximo
                <i className="ri-arrow-right-line ml-2"></i>
              </Button>
            )}
          </div>

          <Button
            onClick={calcularViabilidade}
            disabled={calculando}
            className="bg-green-600 hover:bg-green-700 text-white whitespace-nowrap"
          >
            {calculando ? (
              <>
                <i className="ri-loader-4-line animate-spin mr-2"></i>
                Calculando...
              </>
            ) : (
              <>
                <i className="ri-calculator-line mr-2"></i>
                Calcular Viabilidade
              </>
            )}
          </Button>
        </div>

        {/* Resultados */}
        {resultados && (
          <ResultsDisplay 
            resultados={resultados}
            dados={dados}
          />
        )}
      </div>
    </div>
  );
}
