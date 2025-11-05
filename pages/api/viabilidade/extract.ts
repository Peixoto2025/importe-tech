import { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';

// Função para extrair dados de texto simples
function extractFromText(text: string) {
  const fields: any = {};
  
  // NCM/HS Code patterns
  const ncmPatterns = [
    /(?:NCM|HS\s*CODE|CÓDIGO)\s*:?\s*(\d{8})/i,
    /(\d{4}\.\d{2}\.\d{2})/,
    /(\d{8})/
  ];
  
  for (const pattern of ncmPatterns) {
    const match = text.match(pattern);
    if (match) {
      fields.ncm = match[1].replace(/\D/g, '').substring(0, 8);
      break;
    }
  }
  
  // Preço patterns
  const pricePatterns = [
    /(?:PRICE|PREÇO|VALOR)\s*:?\s*(?:USD?\s*)?(\d+(?:\.\d{2})?)/i,
    /\$\s*(\d+(?:\.\d{2})?)/,
    /USD\s*(\d+(?:\.\d{2})?)/i
  ];
  
  for (const pattern of pricePatterns) {
    const match = text.match(pattern);
    if (match) {
      fields.unit_price_usd = parseFloat(match[1]);
      break;
    }
  }
  
  // Quantidade patterns
  const qtyPatterns = [
    /(?:QTY|QUANTITY|QUANTIDADE)\s*:?\s*(\d+)/i,
    /(\d+)\s*(?:PCS|UNITS|UNIDADES)/i
  ];
  
  for (const pattern of qtyPatterns) {
    const match = text.match(pattern);
    if (match) {
      fields.quantity = parseInt(match[1]);
      break;
    }
  }
  
  // Título/Produto patterns
  const titlePatterns = [
    /(?:PRODUCT|PRODUTO|DESCRIPTION|DESCRIÇÃO)\s*:?\s*([^\n]+)/i,
    /ITEM\s*:\s*([^\n]+)/i
  ];
  
  for (const pattern of titlePatterns) {
    const match = text.match(pattern);
    if (match) {
      fields.title = match[1].trim();
      break;
    }
  }
  
  // Peso patterns
  const weightPatterns = [
    /(?:WEIGHT|PESO)\s*:?\s*(\d+(?:\.\d+)?)\s*KG/i,
    /(\d+(?:\.\d+)?)\s*KG/i
  ];
  
  for (const pattern of weightPatterns) {
    const match = text.match(pattern);
    if (match) {
      fields.pesoKG = parseFloat(match[1]);
      break;
    }
  }
  
  // Volume patterns
  const volumePatterns = [
    /(?:VOLUME|CBM)\s*:?\s*(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*M3/i
  ];
  
  for (const pattern of volumePatterns) {
    const match = text.match(pattern);
    if (match) {
      fields.volM3 = parseFloat(match[1]);
      break;
    }
  }
  
  return fields;
}

// Configuração para aceitar uploads
export const config = {
  api: {
    bodyParser: false,
    sizeLimit: '10mb',
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ 
      ok: false, 
      error: 'Método não permitido. Use POST.' 
    });
  }

  try {
    console.log('📄 Iniciando extração de dados...');

    // Parse do arquivo usando formidable
    const form = formidable({
      maxFileSize: 10 * 1024 * 1024, // 10MB
      keepExtensions: true,
    });

    const [fields, files] = await form.parse(req);
    const file = Array.isArray(files.file) ? files.file[0] : files.file;

    if (!file) {
      return res.status(400).json({
        ok: false,
        error: 'Arquivo não encontrado'
      });
    }

    console.log('📁 Arquivo recebido:', file.originalFilename, 'Tipo:', file.mimetype);

    // Ler o arquivo
    const buffer = fs.readFileSync(file.filepath);
    let text = '';

    // Processar baseado no tipo
    const fileName = (file.originalFilename || '').toLowerCase();
    const mimeType = (file.mimetype || '').toLowerCase();

    if (mimeType.includes('text') || fileName.endsWith('.txt')) {
      text = buffer.toString('utf-8');
    } else if (mimeType.includes('pdf') || fileName.endsWith('.pdf')) {
      // Para PDF, vamos extrair texto básico
      text = buffer.toString('utf-8', 0, Math.min(buffer.length, 5000));
    } else {
      // Para outros tipos, tentar extrair como texto
      text = buffer.toString('utf-8', 0, Math.min(buffer.length, 5000));
    }

    console.log('📄 Texto extraído:', text.length, 'caracteres');

    // Extrair campos do texto
    const extractedFields = extractFromText(text);

    // Campos obrigatórios
    const requiredFields = ['title', 'quantity', 'unit_price_usd', 'ncm'];
    const missing = requiredFields.filter(field => 
      !extractedFields[field] || extractedFields[field] === '' || extractedFields[field] === 0
    );

    // Calcular confiança
    const foundFields = Object.values(extractedFields).filter(value => 
      value != null && value !== '' && value !== 0
    ).length;
    
    const confidence = Math.min(100, Math.round((foundFields / 6) * 100));

    const result = {
      ok: true,
      fields: {
        title: extractedFields.title || '',
        ncm: extractedFields.ncm || '',
        quantity: extractedFields.quantity || 0,
        unit_price_usd: extractedFields.unit_price_usd || 0,
        pesoKG: extractedFields.pesoKG || 0,
        volM3: extractedFields.volM3 || 0
      },
      missing,
      confidence,
      rawTextLength: text.length
    };

    console.log('✅ Extração concluída:', {
      fields: Object.keys(result.fields).length,
      missing: missing.length,
      confidence
    });

    // Limpar arquivo temporário
    fs.unlinkSync(file.filepath);

    return res.status(200).json(result);

  } catch (error: any) {
    console.error('❌ Erro na extração:', error);
    return res.status(500).json({
      ok: false,
      error: 'Erro interno do servidor: ' + (error.message || 'Erro desconhecido')
    });
  }
}