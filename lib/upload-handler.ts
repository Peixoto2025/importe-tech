
export async function uploadAndExtract(file: File) {
  const fd = new FormData();
  fd.append('file', file);
  
  // Usar a API correta que existe
  const r = await fetch('/api/extract-document', { 
    method: 'POST', 
    body: fd 
  });
  
  if (!r.ok) {
    throw new Error(`HTTP ${r.status}: ${r.statusText}`);
  }
  
  const j = await r.json(); 
  
  if (!j.ok) {
    throw new Error(j.error || 'Falha na extração');
  }
  
  return j;
}
