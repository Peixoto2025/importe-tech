
export function extractFromText(text: string) {
  if (!text) return {};

  const lines = text.split('\n').map(l => l.trim()).filter(l => l);
  const fields: any = {};

  // Padrões otimizados para busca rápida
  const patterns = {
    ncm: /(?:NCM|HS\s*CODE?|CÓDIGO)\s*:?\s*(\d{4}\.?\d{2}\.?\d{2})/i,
    quantity: /(?:QTY|QUANTIDADE|QUANTITY)\s*:?\s*([\d,]+)/i,
    unitPrice: /(?:UNIT\s*PRICE|PREÇO\s*UNITÁRIO|VALOR\s*UNIT)\s*:?\s*(?:US?\$\s*)?([\d,]+\.?\d*)/i,
    total: /(?:TOTAL|AMOUNT)\s*:?\s*(?:US?\$\s*)?([\d,]+\.?\d*)/i,
    weight: /(?:PESO|WEIGHT)\s*:?\s*([\d,]+\.?\d*)\s*(?:KG|kg)/i,
    volume: /(?:VOLUME|CBM|M3)\s*:?\s*([\d,]+\.?\d*)/i
  };

  // Busca por descrição/produto nas primeiras linhas
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const line = lines[i];
    if (line.length > 10 && line.length < 100 && 
        !line.match(/invoice|proforma|date|invoice/i) &&
        !fields.title) {
      fields.title = line;
      break;
    }
  }

  // Busca por padrões no texto completo
  const fullText = text.replace(/\s+/g, ' ');
  
  const ncmMatch = fullText.match(patterns.ncm);
  if (ncmMatch) fields.ncm = ncmMatch[1].replace(/\D/g, '');

  const qtyMatch = fullText.match(patterns.quantity);
  if (qtyMatch) fields.quantity = parseFloat(qtyMatch[1].replace(/,/g, ''));

  const priceMatch = fullText.match(patterns.unitPrice);
  if (priceMatch) fields.unit_price_usd = parseFloat(priceMatch[1].replace(/,/g, ''));

  const totalMatch = fullText.match(patterns.total);
  if (totalMatch) fields.total_usd = parseFloat(totalMatch[1].replace(/,/g, ''));

  const weightMatch = fullText.match(patterns.weight);
  if (weightMatch) fields.pesoKG = parseFloat(weightMatch[1].replace(/,/g, ''));

  const volumeMatch = fullText.match(patterns.volume);
  if (volumeMatch) fields.volM3 = parseFloat(volumeMatch[1].replace(/,/g, ''));

  // Cálculo automático se necessário
  if (fields.total_usd && fields.quantity && !fields.unit_price_usd) {
    fields.unit_price_usd = fields.total_usd / fields.quantity;
  }

  return fields;
}
