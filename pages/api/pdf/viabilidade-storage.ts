
import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';
import { ViabilidadeInput, ViabilidadeResultado, calcularViabilidade } from '../../../lib/calc/viabilidade';
import { generateViabilidadePDF } from '../../../lib/pdf/generateViabilidadePDF';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { input, clientName, simulationId, saveToStorage = true } = req.body as {
      input: ViabilidadeInput;
      clientName: string;
      simulationId: string;
      saveToStorage?: boolean;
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

    if (saveToStorage) {
      // Salvar no Supabase Storage
      const fileName = `viabilidade-${simulationId}-${Date.now()}.pdf`;
      const filePath = `reports/viabilidade/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, pdfBuffer, {
          contentType: 'application/pdf',
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw new Error(`Erro ao salvar no storage: ${uploadError.message}`);
      }

      // Gerar URL assinada (válida por 7 dias)
      const { data: signedUrlData, error: signedUrlError } = await supabase.storage
        .from('documents')
        .createSignedUrl(filePath, 604800); // 7 dias

      if (signedUrlError) {
        throw new Error(`Erro ao gerar URL assinada: ${signedUrlError.message}`);
      }

      // Retornar informações do arquivo salvo
      return res.status(200).json({
        success: true,
        file: {
          path: filePath,
          name: fileName,
          size: pdfBuffer.length,
          url: signedUrlData.signedUrl,
          expiresAt: new Date(Date.now() + 604800 * 1000).toISOString()
        },
        result: {
          custoTotal: resultado.custoAterrisadoTotal,
          precoSugerido: resultado.precoSugerido,
          status: resultado.statusViabilidade,
          percentualTributos: resultado.percentualTributosSobreCif
        }
      });

    } else {
      // Retornar PDF diretamente
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="viabilidade-${simulationId}.pdf"`);
      res.setHeader('Content-Length', pdfBuffer.length);
      res.send(pdfBuffer);
    }

  } catch (error) {
    console.error('Erro ao processar PDF:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor ao processar PDF',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
}
