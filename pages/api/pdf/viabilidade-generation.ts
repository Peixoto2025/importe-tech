
import { NextApiRequest, NextApiResponse } from 'next';
import { generateViabilidadePDF } from '../../../lib/pdf/generateViabilidadePDF';
import { ViabilidadeInput, ViabilidadeResultado, calcularViabilidade } from '../../../lib/calc/viabilidade';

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

    // Calcular resultado da viabilidade
    const resultado: ViabilidadeResultado = calcularViabilidade(input);

    // Gerar o PDF com os dados fornecidos
    const pdfBuffer = generateViabilidadePDF(input, resultado, clientName, simulationId);

    // Configurar headers para download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="viabilidade-${simulationId || 'simulacao'}-${new Date().toISOString().split('T')[0]}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // Enviar o PDF
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor ao gerar PDF',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
}
