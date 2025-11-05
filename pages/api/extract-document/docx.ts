
import * as mammoth from 'mammoth';

export async function extractFromDOCX(buf:Buffer):Promise<string>{
  const { value } = await mammoth.extractRawText({ buffer: buf });
  return value||'';
}
