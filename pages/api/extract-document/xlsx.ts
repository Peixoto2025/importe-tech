
import * as XLSX from 'xlsx';

export async function extractFromXLSX(buf:Buffer){
  const wb = XLSX.read(buf,{type:'buffer'});
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<any>(ws,{defval:''});

  const first = rows[0]||{};
  const norm=(s:string)=>String(s||'').toLowerCase();

  const fields:any={};
  const get=(keys:string[])=>{
    for(const k of Object.keys(first)){
      if(keys.includes(norm(k))) return first[k];
    } return undefined;
  };

  fields.title = get(['produto','descrição','description','product']);
  fields.ncm = String(get(['ncm','hs','hs code'])).replace(/\D/g,'').slice(0,8)||undefined;
  fields.quantity = Number(get(['qty','quantidade','quantity']))||undefined;
  fields.unit_price_usd = Number(String(get(['unit price','preço unitário','unit_usd'])).replace(',','.'))||undefined;
  fields.total_usd = Number(String(get(['total','total usd'])).replace(',','.'))||undefined;

  if(!fields.unit_price_usd && fields.total_usd && fields.quantity)
    fields.unit_price_usd = fields.total_usd/fields.quantity;

  return { fields };
}
