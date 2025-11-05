
export const runtime = 'nodejs';
export const maxDuration = 15; // Limite de 15 segundos

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { extractFromText } from './text';
import { extractFromPDF } from './pdf';
import { extractFromDOCX } from './docx';
import { extractFromXLSX } from './xlsx';

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Validação rápida de tamanho
    const contentLength = req.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 10 * 1024 * 1024) {
      return NextResponse.json({ 
        error: 'Arquivo muito grande. Limite de 10MB.' 
      }, { status: 413 });
    }

    const fd = await req.formData();
    const file = fd.get('file') as File | null;
    
    if (!file) {
      return NextResponse.json({ 
        error: 'Arquivo não encontrado' 
      }, { status: 400 });
    }

    console.log(`📄 Processando: ${file.name} (${file.size} bytes)`);

    // Conversão rápida para buffer
    const buf = Buffer.from(await file.arrayBuffer());
    const contentType = (file.type || '').toLowerCase();
    let text = '';
    let data: any = {};

    // Processamento otimizado por tipo
    try {
      if (contentType.includes('pdf') || file.name.toLowerCase().endsWith('.pdf')) {
        console.log('🔍 Extraindo PDF...');
        text = await extractFromPDF(buf);
      } else if (contentType.includes('word') || file.name.toLowerCase().endsWith('.docx')) {
        console.log('📝 Extraindo DOCX...');
        text = await extractFromDOCX(buf);
      } else if (contentType.includes('excel') || file.name.match(/\.(xlsx|xls)$/i)) {
        console.log('📊 Extraindo XLSX...');
        data = await extractFromXLSX(buf);
      } else if (contentType.includes('text') || file.name.toLowerCase().endsWith('.txt')) {
        console.log('📄 Extraindo TXT...');
        text = buf.toString('utf-8');
      } else {
        throw new Error('Formato não suportado');
      }
    } catch (extractError: any) {
      console.error('❌ Erro na extração:', extractError.message);
      return NextResponse.json({
        error: `Erro ao ler arquivo: ${extractError.message}`
      }, { status: 422 });
    }

    // Extrair campos de forma otimizada
    const fields = data.fields || extractFromText(text);
    
    // Validação rápida de campos obrigatórios
    const requiredFields = ['title', 'quantity', 'unit_price_usd', 'ncm'];
    const missing = requiredFields.filter(field => 
      !fields[field] || fields[field] === '' || fields[field] === null
    );

    // Cálculo otimizado de confiança
    const totalFields = 10; // Campos esperados
    const filledFields = Object.entries(fields).filter(([key, value]) => 
      value !== null && value !== undefined && value !== ''
    ).length;
    
    const confidence = Math.min(100, Math.round((filledFields / totalFields) * 100));

    const processingTime = Date.now() - startTime;
    console.log(`✅ Processamento concluído em ${processingTime}ms`);

    return NextResponse.json({
      ok: true,
      fields,
      missing,
      confidence,
      processingTime,
      fileInfo: {
        name: file.name,
        size: file.size,
        type: contentType
      }
    });

  } catch (error: any) {
    const processingTime = Date.now() - startTime;
    console.error(`❌ Erro geral (${processingTime}ms):`, error);
    
    return NextResponse.json({
      ok: false,
      error: `Processamento falhou: ${error.message || 'Erro desconhecido'}`,
      processingTime
    }, { status: 500 });
  }
}
