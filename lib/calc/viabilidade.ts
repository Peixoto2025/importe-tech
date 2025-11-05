
// Utilitário para arredondamento R() = 2 casas decimais
const R = (value: number): number => Math.round(value * 100) / 100;

export interface ViabilidadeInput {
  // Produto
  ncm: string;
  descricao: string;
  precoUnitUsd: number;
  quantidade: number;
  pesoTotalKg: number;
  volumeTotalCbm: number;

  // Frete e seguro
  modoFrete: 'lcl' | 'valor';
  // Se LCL
  rateCbmUsd?: number;
  rateTonUsd?: number;
  minimoUsd?: number;
  // Se valor
  freteUsd?: number;
  
  // Seguro
  tipoSeguro: 'valor' | 'percentual';
  seguroValorUsd?: number;
  seguroPercentual?: number;

  // AFRMM
  incluirAfrmm: boolean;
  afrmmDestino: boolean; // true = destino BRL, false = origem USD

  // Câmbio
  ptaxAtual: number;
  usarOverrideCambio: boolean;
  cambioOverride?: number;

  // Despesas origem (USD)
  thcOrigemUsd: number;
  pickupUsd: number;
  docFeeUsd: number;
  outrasOrigemUsd: number;

  // Despesas destino (BRL)
  desembaracoBrl: number;
  siscomexBrl: number;
  capataziaThcBrl: number;
  armanazemBrl: number;
  scannerBrl: number;
  entregaLocalBrl: number;
  outrasTaxasBrl: number;

  // Tributos
  ufDesembaraco: string;
  aliqII: number;
  aliqIPI: number;
  aliqPIS: number;
  aliqCOFINS: number;
  aliqICMS: number;
  
  // FECP
  incluirFecp: boolean;
  aliqFECP: number;

  // IOF simulação
  incluirIof: boolean;
  aliqIOF: number;

  // Regime e créditos
  regime: 'simples' | 'presumido' | 'real';
  creditoPisCofins: boolean;
  creditoICMS: boolean;
  creditoIPI: boolean;

  // Margem
  margemDesejada: number;
}

export interface ViabilidadeResultado {
  // Valores base
  fobTotalUsd: number;
  freteUsd: number;
  seguroUsd: number;
  custosOrigemUsd: number;
  afrmmUsd: number;
  cifUsd: number;
  
  // Conversão
  cambioEfetivo: number;
  cifBrl: number;
  fobTotalBrl: number; // FOB em BRL para cálculo do fator
  
  // Tributos
  iiBrl: number;
  ipiBrl: number;
  basePisCofins: number;
  pisBrl: number;
  cofinsBrl: number;
  despesasDestinoBrl: number;
  baseICMS: number;
  icmsBrl: number;
  fecpBrl: number;
  iofSimulacaoBrl: number;
  
  // Custos finais
  custoAterrisadoTotal: number;
  custoUnitario: number;
  
  // Créditos
  creditosPisCofins: number;
  creditosICMS: number;
  creditosIPI: number;
  totalCreditos: number;
  custoLiquidoPosCredito: number;
  
  // Preço sugerido
  precoSugerido: number;
  
  // Fator de viabilidade
  fatorViabilidade: number; // preço_final / fob_brl
  
  // Análise
  percentualTributosSobreCif: number;
  statusViabilidade: 'VIÁVEL' | 'ATENÇÃO' | 'NÃO VIÁVEL';
  
  // Breakdown detalhado
  breakdown: {
    fob: number;
    frete: number;
    seguro: number;
    custosOrigem: number;
    afrmm: number;
    cif: number;
    ii: number;
    ipi: number;
    pisCofins: number;
    despesasDestino: number;
    icmsFecp: number;
    iofSimulacao: number;
    creditos: number;
  };
}

export function calcularViabilidade(input: ViabilidadeInput): ViabilidadeResultado {
  // 1. FOB total (USD) = preço_unit_usd * quantidade
  const fobTotalUsd = R(input.precoUnitUsd * input.quantidade);
  
  // 2. Frete (USD)
  let freteUsd = 0;
  if (input.modoFrete === 'lcl') {
    const freteCbm = (input.rateCbmUsd || 0) * input.volumeTotalCbm;
    const freteTon = (input.rateTonUsd || 0) * (input.pesoTotalKg / 1000);
    const freteMinimo = input.minimoUsd || 0;
    freteUsd = R(Math.max(freteCbm, freteTon, freteMinimo));
  } else {
    freteUsd = R(input.freteUsd || 0);
  }
  
  // 3. Seguro (USD)
  const seguroUsd = input.tipoSeguro === 'valor' 
    ? R(input.seguroValorUsd || 0)
    : R(fobTotalUsd * (input.seguroPercentual || 0) / 100);
  
  // 4. Custos origem (USD)
  const custosOrigemUsd = R(
    input.thcOrigemUsd + input.pickupUsd + input.docFeeUsd + input.outrasOrigemUsd
  );
  
  // 5. AFRMM (USD) = frete_usd * 0,25 (se marcado)
  const afrmmUsd = input.incluirAfrmm && !input.afrmmDestino 
    ? R(freteUsd * 0.25) 
    : 0;
  
  // 6. CIF (USD) = FOB + frete + seguro + custos_origem (+ AFRMM_USD opcional)
  const cifUsd = R(fobTotalUsd + freteUsd + seguroUsd + custosOrigemUsd + afrmmUsd);
  
  // 7. Câmbio efetivo (BRL/USD) = PTAX * 1,02 (markup oculto) ou override
  const cambioEfetivo = input.usarOverrideCambio 
    ? R(input.cambioOverride || input.ptaxAtual)
    : R(input.ptaxAtual * 1.02);
  
  // 8. CIF (BRL) = CIF_USD * câmbio_efetivo
  const cifBrl = R(cifUsd * cambioEfetivo);
  
  // 8.1. FOB em BRL para cálculo do fator
  const fobTotalBrl = R(fobTotalUsd * cambioEfetivo);
  
  // 9. II (BRL) = CIF_BRL * aliq_II
  const iiBrl = R(cifBrl * input.aliqII / 100);
  
  // 10. IPI (BRL) = (CIF_BRL + II) * aliq_IPI
  const ipiBrl = R((cifBrl + iiBrl) * input.aliqIPI / 100);
  
  // 11. AFRMM no destino (se aplicável)
  const afrmmDestinoBrl = input.incluirAfrmm && input.afrmmDestino 
    ? R(freteUsd * cambioEfetivo * 0.25)
    : 0;
  
  // 12. Base PIS/COFINS = CIF_BRL + II + IPI (+ AFRMM_BRL se lançado no destino)
  const basePisCofins = R(cifBrl + iiBrl + ipiBrl + afrmmDestinoBrl);
  
  // 13. PIS/COFINS
  const pisBrl = R(basePisCofins * input.aliqPIS / 100);
  const cofinsBrl = R(basePisCofins * input.aliqCOFINS / 100);
  
  // 14. Despesas destino (BRL)
  let despesasDestinoBrl = R(
    input.desembaracoBrl + input.siscomexBrl + input.capataziaThcBrl + 
    input.armanazemBrl + input.scannerBrl + input.entregaLocalBrl + input.outrasTaxasBrl
  );
  
  // Incluir AFRMM nas despesas se lançado no destino
  if (input.incluirAfrmm && input.afrmmDestino) {
    despesasDestinoBrl = R(despesasDestinoBrl + afrmmDestinoBrl);
  }
  
  // 15. Base ICMS (por dentro) = (CIF + II + IPI + PIS + COFINS + despesas) / (1 - aliq_ICMS_total)
  const aliqIcmsTotal = (input.aliqICMS + (input.incluirFecp ? input.aliqFECP : 0)) / 100;
  const baseICMS = R((cifBrl + iiBrl + ipiBrl + pisBrl + cofinsBrl + despesasDestinoBrl) / (1 - aliqIcmsTotal));
  
  // 16. ICMS e FECP
  const icmsBrl = R(baseICMS * input.aliqICMS / 100);
  const fecpBrl = input.incluirFecp ? R(baseICMS * input.aliqFECP / 100) : 0;
  
  // 17. IOF simulação (BRL) = CIF_BRL * iof_pct (se marcado; padrão 0,38%)
  const iofSimulacaoBrl = input.incluirIof ? R(cifBrl * input.aliqIOF / 100) : 0;
  
  // 18. Custo aterrissado total (BRL) = base_icms + iof_sim
  const custoAterrisadoTotal = R(baseICMS + iofSimulacaoBrl);
  
  // 19. Custo unitário (BRL/unid) = custo_total / quantidade
  const custoUnitario = R(custoAterrisadoTotal / input.quantidade);
  
  // 20. Créditos por regime (estimativa)
  let creditosPisCofins = 0;
  let creditosICMS = 0;
  let creditosIPI = 0;
  
  if (input.regime !== 'simples') {
    // PIS/COFINS: até 9,65% sobre insumos (heurística conservadora)
    if (input.creditoPisCofins) {
      creditosPisCofins = R((pisBrl + cofinsBrl) * 0.85); // 85% de aproveitamento estimado
    }
    
    // ICMS: creditável se contribuinte e produto gera crédito
    if (input.creditoICMS) {
      creditosICMS = R(icmsBrl * 0.90); // 90% de aproveitamento estimado
    }
    
    // IPI: quando industrial/atacadista
    if (input.creditoIPI) {
      creditosIPI = R(ipiBrl * 0.80); // 80% de aproveitamento estimado
    }
  }
  
  const totalCreditos = R(creditosPisCofins + creditosICMS + creditosIPI);
  
  // 21. Custo líquido pós-crédito = custo_total - créditos
  const custoLiquidoPosCredito = R(custoAterrisadoTotal - totalCreditos);
  
  // 22. Preço sugerido = custo_liquido / (1 - margem%)
  const precoSugerido = input.margemDesejada > 0 
    ? R(custoLiquidoPosCredito / (1 - input.margemDesejada / 100))
    : custoLiquidoPosCredito;
  
  // 23. Cálculo do fator de viabilidade
  const fatorViabilidade = fobTotalBrl > 0 ? R(custoLiquidoPosCredito / fobTotalBrl) : 0;
  
  // 24. Análise de viabilidade baseada no fator e tributos
  const percentualTributosSobreCif = R((iiBrl + ipiBrl + pisBrl + cofinsBrl + icmsBrl + fecpBrl) / cifBrl * 100);
  
  let statusViabilidade: 'VIÁVEL' | 'ATENÇÃO' | 'NÃO VIÁVEL' = 'VIÁVEL';
  
  // Classificação baseada no fator e tributos
  if (fatorViabilidade > 2.5 || percentualTributosSobreCif > 60) {
    statusViabilidade = 'NÃO VIÁVEL';
  } else if (fatorViabilidade > 2.0 || percentualTributosSobreCif > 40) {
    statusViabilidade = 'ATENÇÃO';
  }
  
  // 25. Breakdown detalhado para visualização
  const breakdown = {
    fob: fobTotalUsd,
    frete: freteUsd,
    seguro: seguroUsd,
    custosOrigem: custosOrigemUsd,
    afrmm: afrmmUsd + (afrmmDestinoBrl / cambioEfetivo),
    cif: cifUsd,
    ii: iiBrl,
    ipi: ipiBrl,
    pisCofins: pisBrl + cofinsBrl,
    despesasDestino: despesasDestinoBrl,
    icmsFecp: icmsBrl + fecpBrl,
    iofSimulacao: iofSimulacaoBrl,
    creditos: totalCreditos
  };
  
  return {
    fobTotalUsd,
    freteUsd,
    seguroUsd,
    custosOrigemUsd,
    afrmmUsd: afrmmUsd + afrmmDestinoBrl,
    cifUsd,
    cambioEfetivo,
    cifBrl,
    fobTotalBrl,
    iiBrl,
    ipiBrl,
    basePisCofins,
    pisBrl,
    cofinsBrl,
    despesasDestinoBrl,
    baseICMS,
    icmsBrl,
    fecpBrl,
    iofSimulacaoBrl,
    custoAterrisadoTotal,
    custoUnitario,
    creditosPisCofins,
    creditosICMS,
    creditosIPI,
    totalCreditos,
    custoLiquidoPosCredito,
    precoSugerido,
    fatorViabilidade,
    percentualTributosSobreCif,
    statusViabilidade,
    breakdown
  };
}

// Função auxiliar para formatar moeda
export const formatMoney = (value: number, currency: 'BRL' | 'USD' = 'BRL'): string => {
  const symbol = currency === 'BRL' ? 'R$' : 'US$';
  return `${symbol} ${value.toLocaleString('pt-BR', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })}`;
};

// Função auxiliar para formatar percentual
export const formatPercent = (value: number): string => {
  return `${value.toFixed(2)}%`;
};

// Dados de ICMS por UF (incluindo FECP onde aplicável)
export const icmsPorUF: Record<string, { icms: number; fecp: number; temFecp: boolean }> = {
  'AC': { icms: 17, fecp: 0, temFecp: false },
  'AL': { icms: 17, fecp: 0, temFecp: false },
  'AP': { icms: 18, fecp: 0, temFecp: false },
  'AM': { icms: 18, fecp: 0, temFecp: false },
  'BA': { icms: 18, fecp: 0, temFecp: false },
  'CE': { icms: 18, fecp: 2, temFecp: true },
  'DF': { icms: 18, fecp: 0, temFecp: false },
  'ES': { icms: 17, fecp: 0, temFecp: false },
  'GO': { icms: 17, fecp: 0, temFecp: false },
  'MA': { icms: 18, fecp: 0, temFecp: false },
  'MT': { icms: 17, fecp: 0, temFecp: false },
  'MS': { icms: 17, fecp: 0, temFecp: false },
  'MG': { icms: 18, fecp: 0, temFecp: false },
  'PA': { icms: 17, fecp: 0, temFecp: false },
  'PB': { icms: 18, fecp: 0, temFecp: false },
  'PR': { icms: 18, fecp: 0, temFecp: false },
  'PE': { icms: 18, fecp: 2, temFecp: true },
  'PI': { icms: 18, fecp: 0, temFecp: false },
  'RJ': { icms: 18, fecp: 2, temFecp: true },
  'RN': { icms: 18, fecp: 0, temFecp: false },
  'RS': { icms: 18, fecp: 0, temFecp: false },
  'RO': { icms: 17.5, fecp: 0, temFecp: false },
  'RR': { icms: 17, fecp: 0, temFecp: false },
  'SC': { icms: 17, fecp: 0, temFecp: false },
  'SP': { icms: 18, fecp: 0, temFecp: false },
  'SE': { icms: 18, fecp: 0, temFecp: false },
  'TO': { icms: 18, fecp: 0, temFecp: false }
};

// Valores sugeridos para despesas (USD e BRL)
export const despesasSugeridas = {
  origem: {
    thc: 150,
    pickup: 50,
    docFee: 75,
    outras: 25
  },
  destino: {
    desembaraco: 2500,
    siscomex: 115,
    capatazia: 300,
    armazenagem: 150,
    scanner: 200,
    entregaLocal: 400,
    outras: 200
  }
};
