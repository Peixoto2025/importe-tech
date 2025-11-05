
export const config = {
  api: {
    bodyParser: false,
  },
  maxDuration: 10,
};

import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import { extractFromText } from './text';
import { extractFromPDF } from './pdf';
import { extractFromDOCX } from './docx';
import { extractFromXLSX } from './xlsx';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const form = formidable({
      maxFileSize: 10 * 1024 * 1024, // 10MB
      keepExtensions: true,
    });

    const [fields, files] = await form.parse(req);
    const file = Array.isArray(files.file) ? files.file[0] : files.file;
    
    if (!file) {
      return res.status(400).json({ error: 'Arquivo não encontrado' });
    }

    const fs = require('fs');
    const buffer = fs.readFileSync(file.filepath);
    const fileName = file.originalFilename || '';
    const mimeType = file.mimetype || '';

    let extractedData: any = {};
    let text = '';

    // Processamento otimizado por tipo
    if (mimeType.includes('pdf') || fileName.endsWith('.pdf')) {
      text = await extractFromPDF(buffer);
      extractedData = extractFromText(text);
    } 
    else if (mimeType.includes('word') || fileName.endsWith('.docx')) {
      text = await extractFromDOCX(buffer);
      extractedData = extractFromText(text);
    }
    else if (mimeType.includes('sheet') || fileName.match(/\.(xlsx|xls)$/i)) {
      const result = await extractFromXLSX(buffer);
      extractedData = result.fields || {};
    }
    else if (mimeType.includes('text') || fileName.endsWith('.txt')) {
      text = buffer.toString('utf-8');
      extractedData = extractFromText(text);
    }
    else {
      return res.status(400).json({ error: 'Tipo de arquivo não suportado' });
    }

    // Limpeza dos dados extraídos
    const cleanData: any = {};
    if (extractedData.title) cleanData.title = String(extractedData.title).trim();
    if (extractedData.ncm) cleanData.ncm = String(extractedData.ncm).replace(/\D/g, '').slice(0, 8);
    if (extractedData.quantity) cleanData.quantity = Number(extractedData.quantity);
    if (extractedData.unit_price_usd) cleanData.unit_price_usd = Number(extractedData.unit_price_usd);
    if (extractedData.total_usd) cleanData.total_usd = Number(extractedData.total_usd);
    if (extractedData.pesoKG) cleanData.pesoKG = Number(extractedData.pesoKG);
    if (extractedData.volM3) cleanData.volM3 = Number(extractedData.volM3);

    // Cálculo automático se faltam dados
    if (cleanData.total_usd && cleanData.quantity && !cleanData.unit_price_usd) {
      cleanData.unit_price_usd = cleanData.total_usd / cleanData.quantity;
    }

    // Campos obrigatórios
    const requiredFields = ['title', 'quantity', 'unit_price_usd', 'ncm'];
    const missingFields = requiredFields.filter(field => !cleanData[field]);
    
    // Cálculo de confiança
    const totalFields = 8; // title, ncm, quantity, unit_price_usd, total_usd, pesoKG, volM3, outros
    const filledFields = Object.keys(cleanData).length;
    const confidence = Math.min(100, Math.round((filledFields / totalFields) * 100));

    return res.status(200).json({
      ok: true,
      fields: cleanData,
      missing: missingFields,
      confidence: confidence,
      rawTextLength: text.length || 0
    });

  } catch (error: any) {
    console.error('Erro na extração:', error);
    return res.status(500).json({ 
      ok: false, 
      error: `Erro ao processar arquivo: ${error.message}` 
    });
  }
}
