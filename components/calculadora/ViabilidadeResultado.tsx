'use client';

const BRL = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const USD = (v: number) => `US$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const P = (v: number) => `${(v * 100).toFixed(2)}%`;

export default function ViabilidadeResultado({ res }: { res: any }) {
  return (
    <div>
      <h2 className="text-base font-semibold mb-3">Resultado</h2>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span>CIF (USD)</span>
          <b>{USD(res.cifUSD)}</b>
        </div>
        <div className="flex justify-between">
          <span>CIF (BRL)</span>
          <b>{BRL(res.cifBRL)}</b>
        </div>
      </div>
      
      <div className="mt-4 border-t pt-3 space-y-2 text-sm">
        <div className="flex justify-between">
          <span>II</span>
          <b>{BRL(res.ii)}</b>
        </div>
        <div className="flex justify-between">
          <span>IPI</span>
          <b>{BRL(res.ipi)}</b>
        </div>
        <div className="flex justify-between">
          <span>PIS</span>
          <b>{BRL(res.pis)}</b>
        </div>
        <div className="flex justify-between">
          <span>COFINS</span>
          <b>{BRL(res.cofins)}</b>
        </div>
        <div className="flex justify-between">
          <span>Base ICMS</span>
          <b>{BRL(res.baseICMS)}</b>
        </div>
        <div className="flex justify-between">
          <span>ICMS</span>
          <b>{BRL(res.icms)}</b>
        </div>
        <div className="flex justify-between">
          <span>IOF (simulação)</span>
          <b>{BRL(res.iof)}</b>
        </div>
      </div>
      
      <div className="mt-4 border-t pt-3 space-y-2">
        <div className="flex justify-between">
          <span>Custo aterrissado</span>
          <b>{BRL(res.custoAterrissado)}</b>
        </div>
        <div className="flex justify-between">
          <span>Custo unitário</span>
          <b>{BRL(res.custoUnitario)}</b>
        </div>
      </div>
      
      <div className="mt-3 text-xs text-slate-500">
        Alíquotas: II {P(res.aliquotas.ii)} • IPI {P(res.aliquotas.ipi)} • PIS {P(res.aliquotas.pis)} • COFINS {P(res.aliquotas.cofins)} • ICMS {P(res.aliquotas.icms)}
        {res.ncmDescricao && <div>({res.ncmDescricao})</div>}
      </div>
    </div>
  );
}