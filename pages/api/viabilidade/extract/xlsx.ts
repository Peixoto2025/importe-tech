
import * as XLSX from 'xlsx';

export async function extractFromXLSX(buffer: Buffer) {
  try {
    const workbook = XLSX.read(buffer, { 
      type: 'buffer',
      cellDates: false,
      cellNF: false,
      cellStyles: false // Ignora estilos para velocidade
    });
    
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

    if (data.length === 0) {
      return { fields: {} };
    }

    const fields: any = {};
    const firstRow = data[0] as any;
    
    // Função para normalizar nomes de colunas
    const normalize = (str: string) => String(str || '').toLowerCase().trim();
    
    // Função para buscar valor por possíveis nomes de coluna
    const findValue = (possibleNames: string[]) => {
      for (const key of Object.keys(firstRow)) {
        if (possibleNames.some(name => normalize(key).includes(name))) {
          return firstRow[key];
        }
      }
      return undefined;
    };

    // Extração de campos
    fields.title = findValue(['produto', 'descrição', 'description', 'product', 'item']);
    
    const ncmValue = findValue(['ncm', 'hs', 'codigo', 'code']);
    if (ncmValue) {
      fields.ncm = String(ncmValue).replace(/\D/g, '').slice(0, 8);
    }
    
    const qtyValue = findValue(['qty', 'quantidade', 'quantity', 'qtd']);
    if (qtyValue) {
      fields.quantity = Number(qtyValue);
    }
    
    const priceValue = findValue(['unit price', 'preço unitário', 'valor unitário', 'unit_price', 'price']);
    if (priceValue) {
      fields.unit_price_usd = Number(String(priceValue).replace(/[,$]/g, ''));
    }
    
    const totalValue = findValue(['total', 'valor total', 'amount']);
    if (totalValue) {
      fields.total_usd = Number(String(totalValue).replace(/[,$]/g, ''));
    }
    
    const weightValue = findValue(['peso', 'weight', 'kg']);
    if (weightValue) {
      fields.pesoKG = Number(String(weightValue).replace(/[,$]/g, ''));
    }
    
    const volumeValue = findValue(['volume', 'cbm', 'm3', 'metros']);
    if (volumeValue) {
      fields.volM3 = Number(String(volumeValue).replace(/[,$]/g, ''));
    }

    // Cálculo automático se necessário
    if (fields.total_usd && fields.quantity && !fields.unit_price_usd) {
      fields.unit_price_usd = fields.total_usd / fields.quantity;
    }

    return { fields };
  } catch (error) {
    console.error('Erro ao extrair XLSX:', error);
    return { fields: {} };
  }
}
