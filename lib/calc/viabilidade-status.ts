export type ViabInput = {
  fobUSD: number; fxEfetivo: number;
  custoAterrissadoBRL: number; precoVendaBRL: number;
  cifBRL: number; tributosBRL: number;
  margemAlvoPct?: number; fatorMin?: number; fatorMax?: number;
};

export type ViabOut = {
  status: "VIÁVEL"|"ATENÇÃO"|"NÃO VIÁVEL";
  fatorVenda: number; fatorCusto: number; margemRealPct: number;
  tributosSobreCIFPct: number;
  precoRecomendadoBRL: number; margemSugeridaPct: number;
  razoes: string[]; sugestoes: string[];
};

const R = (n:number)=> Math.round(n*100)/100;

export function classificarViabilidade(x: ViabInput): ViabOut {
  const alvo = x.margemAlvoPct ?? 20;
  const fMin = x.fatorMin ?? 2.0;
  const fMax = x.fatorMax ?? 3.0;

  const FOB_BRL = (x.fobUSD||0) * (x.fxEfetivo||0);
  const fatorVenda = FOB_BRL>0 ? (x.precoVendaBRL||0)/FOB_BRL : 0;
  const fatorCusto = FOB_BRL>0 ? (x.custoAterrissadoBRL||0)/FOB_BRL : 0;
  const margemRealPct = (x.precoVendaBRL>0)
    ? ((x.precoVendaBRL - x.custoAterrissadoBRL)/x.precoVendaBRL)*100 : 0;
  const tributosSobreCIFPct = (x.cifBRL>0) ? (x.tributosBRL/x.cifBRL)*100 : 0;

  const precoMinFator = FOB_BRL * fMin;
  const precoParaMargem = (x.custoAterrissadoBRL)/(1 - (alvo/100));
  const precoRecomendado = Math.max(precoParaMargem, precoMinFator);
  const margemSugeridaPct = (precoRecomendado>0)
    ? ((precoRecomendado - x.custoAterrissadoBRL)/precoRecomendado)*100 : 0;

  let status:"VIÁVEL"|"ATENÇÃO"|"NÃO VIÁVEL" = "VIÁVEL";
  const razoes:string[] = []; const sugestoes:string[] = [];

  const margemOk = margemRealPct >= alvo;
  const fatorOk = (fatorVenda >= fMin && fatorVenda <= fMax);

  if (margemOk && fatorOk) {
    status = "VIÁVEL";
  } else {
    const perto = (
      (margemRealPct >= (alvo-5) && margemRealPct < alvo) ||
      (fatorVenda >= (fMin-0.2) && fatorVenda < fMin) ||
      (tributosSobreCIFPct >= 50 && tributosSobreCIFPct <= 65)
    );
      status = perto ? "ATENÇÃO" : "NÃO VIÁVEL";
  }

  // Razões
  if (!margemOk) razoes.push(`Margem ${R(margemRealPct)}% < alvo ${alvo}%`);
  if (!fatorOk)  razoes.push(`Fator venda ${R(fatorVenda)} fora de ${fMin}–${fMax}`);
  if (tributosSobreCIFPct>65) razoes.push(`Tributos ${R(tributosSobreCIFPct)}% do CIF (alto)`);

  // Sugestões
  if (margemRealPct < alvo) {
    sugestoes.push("Aumentar preço de venda ou reduzir custos (FOB/frete/seguro).");
  }
  if (fatorVenda < fMin) {
    sugestoes.push("Elevar preço (posicionamento) e/ou aumentar quantidade para diluir frete.");
  }
  if (tributosSobreCIFPct > 65) {
    sugestoes.push("Rever NCM/benefícios (ex-tarifário, drawback/RECOF) e estado de desembaraço.");
  }
  if (precoRecomendado > FOB_BRL*fMax) {
    sugestoes.push("Preço recomendado excede fator 3: renegocie FOB/frete ou avalie FCL/rota.");
  }

  return {
    status,
    fatorVenda: R(fatorVenda),
    fatorCusto: R(fatorCusto),
    margemRealPct: R(margemRealPct),
    tributosSobreCIFPct: R(tributosSobreCIFPct),
    precoRecomendadoBRL: R(precoRecomendado),
    margemSugeridaPct: R(margemSugeridaPct),
    razoes, sugestoes
  };
}