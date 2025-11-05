import { serve } from "https://deno.land/std/http/server.ts"

const fmt = (d: Date) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}-${d.getFullYear()}`

serve(async (_req) => {
  const end = new Date()
  const start = new Date()
  start.setDate(end.getDate() - 10)
  
  const base = "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/"
  const url = base + `CotacaoDolarPeriodo(dataInicial=@i,dataFinalCotacao=@f)?@i='${fmt(start)}'&@f='${fmt(end)}'&$orderby=dataHoraCotacao%20desc&$filter=tipoBoletim%20eq%20'Fechamento'&$top=1&$format=json`
  
  try {
    const r = await fetch(url, { cache: "no-store" })
    const j = await r.json()
    const v = j?.value?.[0]
    
    return new Response(JSON.stringify({
      buy: v?.cotacaoCompra ?? null,
      sell: v?.cotacaoVenda ?? null,
      ts: v?.dataHoraCotacao ?? null,
      boletim: v?.tipoBoletim ?? null,
      fonte: "PTAX/BCB"
    }), {
      headers: {
        "content-type": "application/json",
        "access-control-allow-origin": "*"
      }
    })
  } catch (e) {
    return new Response(JSON.stringify({
      error: String(e)
    }), {
      status: 500,
      headers: {
        "content-type": "application/json",
        "access-control-allow-origin": "*"
      }
    })
  }
})