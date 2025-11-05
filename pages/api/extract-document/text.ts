
const num=(s?:string)=> s? Number(String(s).replace(/[^\d.,-]/g,'').replace('.','').replace(',','.')):undefined;

export function extractFromText(t:string){
  if(!t) return {};
  const take=(re:RegExp)=>{const m=t.match(re);return m?.[1]?.trim();};

  const ncmRaw = take(/\bNCM[:\s]*([\d\.]{4,10})/i) || take(/\bHS[-\s]*Code[:\s]*([\d\.]{4,10})/i);
  const qtyRaw = take(/\b(Qty|Quantidade)[:\s]*([\d\.,]+)/i) || take(/(\d[\d\.,]*)\s*(pcs|un|units)/i);
  const unitRaw= take(/\b(Unit(?:\s*Price)?|Preço\s*Unit.)[:\s]*([US\$R\$\s\d\.,]+)/i);
  const totalRaw= take(/\bTotal[:\s]*([US\$R\$\s\d\.,]+)/i);
  const weight  = take(/\b(Peso|Weight)[:\s]*([\d\.,]+)\s*(kg|KG)/i);
  const volume  = take(/\b(Volume|CBM)[:\s]*([\d\.,]+)\s*(m3|cbm)/i);
  const title   = take(/\b(Product|Descrição)[:\s]*([^\n\r]+)/i) || take(/Item[:\s]*([^\n\r]+)/i);
  const incoterm= take(/\b(FOB|CIF|EXW|FCA|DAP|DDP)\b/i);

  const fields:any = {
    title: title,
    ncm: ncmRaw?.replace(/\D/g,'').slice(0,8),
    quantity: num(qtyRaw?.split(' ')?.[0]),
    unit_price_usd: num(unitRaw),
    total_usd: num(totalRaw),
    pesoKG: num(weight?.split(' ')?.[0]),
    volM3: num(volume?.split(' ')?.[0]),
    incoterm: incoterm?.toUpperCase()
  };

  // fallback unit_price via total/qtd
  if(!fields.unit_price_usd && fields.total_usd && fields.quantity)
    fields.unit_price_usd = Number(fields.total_usd)/Number(fields.quantity);

  return fields;
}
