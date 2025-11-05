
import pdf from 'pdf-parse';

export async function extractFromPDF(buffer: Buffer): Promise<string> {
  try {
    const options = {
      max: 10, // Máximo 10 páginas para velocidade
      version: 'v1.10.100'
    };
    
    const result = await pdf(buffer, options);
    return result.text || '';
  } catch (error) {
    console.error('Erro ao extrair PDF:', error);
    return '';
  }
}
