
import { NextApiRequest, NextApiResponse } from 'next';
import { ViabilidadeInput, ViabilidadeResultado, calcularViabilidade } from '../../../lib/calc/viabilidade';
import { generateViabilidadePDF } from '../../../lib/pdf/generateViabilidadePDF';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { input, clientName, simulationId } = req.body as {
      input: ViabilidadeInput;
      clientName: string;
      simulationId: string;
    };

    // Validação básica
    if (!input || !clientName || !simulationId) {
      return res.status(400).json({ 
        error: 'Dados incompletos. Necessário: input, clientName, simulationId' 
      });
    }

    // Validar quantidade > 0 para evitar divisão por zero
    if (input.quantidade <= 0) {
      return res.status(400).json({ 
        error: 'Quantidade deve ser maior que zero' 
      });
    }

    // Calcular resultado da viabilidade
    const resultado: ViabilidadeResultado = calcularViabilidade(input);

    // Gerar PDF usando jsPDF
    const pdfBuffer = generateViabilidadePDF(input, resultado, clientName, simulationId);

    // Configurar headers para download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="viabilidade-${simulationId}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // Enviar PDF
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor ao gerar PDF',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
}
