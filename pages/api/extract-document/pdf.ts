
import pdf from 'pdf-parse';

export async function extractFromPDF(buf:Buffer):Promise<string>{
  const res = await pdf(buf);
  return res.text || '';
}
