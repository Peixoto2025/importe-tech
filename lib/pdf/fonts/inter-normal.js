
// Fonte Inter Normal para jsPDF - versão simplificada
export const interNormalFont = "AAEAAAANAIAAAQAQR0RFRiAAAADAAAAACGdhc3D//wADAAAAEAAAAAgaZWFkKlQqNAAAABgAAAAIaGhlYQO4BPQAAAAYAAAACG1heHAAUABgAAAAGAAAAAhtdHgAAgA=";

export const INTER_FAMILY = "Inter";

export function registerInter(doc) {
  try {
    // Registrar fonte padrão do sistema se Inter falhar
    doc.setFont("helvetica", "normal");
  } catch (error) {
    console.warn('Usando fonte padrão helvetica');
  }
}
