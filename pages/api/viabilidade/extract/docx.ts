
import * as mammoth from 'mammoth';

export async function extractFromDOCX(buffer: Buffer): Promise<string> {
  try {
    const options = {
      convertImage: mammoth.images.ignoreAll // Ignora imagens para velocidade
    };
    
    const result = await mammoth.extractRawText({ buffer }, options);
    return result.value || '';
  } catch (error) {
    console.error('Erro ao extrair DOCX:', error);
    return '';
  }
}
