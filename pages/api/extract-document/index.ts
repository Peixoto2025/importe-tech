
import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';
import { extractFromText } from './text';
import { extractFromPDF } from './pdf';
import { extractFromDOCX } from './docx';
import { extractFromXLSX } from './xlsx';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const startTime = Date.now();
  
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

    console.log(`📄 Processando: ${file.originalFilename} (${file.size} bytes)`);

    // Ler arquivo
    const buf = fs.readFileSync(file.filepath);
    const contentType = (file.mimetype || '').toLowerCase();
    const fileName = file.originalFilename || '';
    let text = '';
    let data: any = {};

    // Processamento por tipo
    try {
      if (contentType.includes('pdf') || fileName.toLowerCase().endsWith('.pdf')) {
        console.log('🔍 Extraindo PDF...');
        text = await extractFromPDF(buf);
      } else if (contentType.includes('word') || fileName.toLowerCase().endsWith('.docx')) {
        console.log('📝 Extraindo DOCX...');
        text = await extractFromDOCX(buf);
      } else if (contentType.includes('excel') || fileName.match(/\.(xlsx|xls)$/i)) {
        console.log('📊 Extraindo XLSX...');
        data = await extractFromXLSX(buf);
      } else if (contentType.includes('text') || fileName.toLowerCase().endsWith('.txt')) {
        console.log('📄 Extraindo TXT...');
        text = buf.toString('utf-8');
      } else {
        throw new Error('Formato não suportado');
      }
    } catch (extractError: any) {
      console.error('❌ Erro na extração:', extractError.message);
      return res.status(422).json({
        error: `Erro ao ler arquivo: ${extractError.message}`
      });
    } finally {
      // Limpar arquivo temporário
      try {
        fs.unlinkSync(file.filepath);
      } catch (e) {
        console.warn('Não foi possível limpar arquivo temporário');
      }
    }

    // Extrair campos
    const extractedFields = data.fields || extractFromText(text);
    
    // Validação de campos obrigatórios
    const requiredFields = ['title', 'quantity', 'unit_price_usd', 'ncm'];
    const missing = requiredFields.filter(field => 
      !extractedFields[field] || extractedFields[field] === '' || extractedFields[field] === null
    );

    // Cálculo de confiança
    const totalFields = 10;
    const filledFields = Object.entries(extractedFields).filter(([key, value]) => 
      value !== null && value !== undefined && value !== ''
    ).length;
    
    const confidence = Math.min(100, Math.round((filledFields / totalFields) * 100));

    const processingTime = Date.now() - startTime;
    console.log(`✅ Processamento concluído em ${processingTime}ms`);

    return res.status(200).json({
      ok: true,
      fields: extractedFields,
      missing,
      confidence,
      processingTime,
      fileInfo: {
        name: fileName,
        size: file.size,
        type: contentType
      }
    });

  } catch (error: any) {
    const processingTime = Date.now() - startTime;
    console.error(`❌ Erro geral (${processingTime}ms):`, error);
    
    return res.status(500).json({
      ok: false,
      error: `Processamento falhou: ${error.message || 'Erro desconhecido'}`,
      processingTime
    });
  }
}
