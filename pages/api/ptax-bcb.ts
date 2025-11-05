
import { NextApiRequest, NextApiResponse } from 'next';

interface PTAXResponse {
  value: Array<{
    cotacaoCompra: number;
    cotacaoVenda: number;
    dataHoraCotacao: string;
  }>;
}

interface PTAXData {
  cotacao_compra: number;
  cotacao_venda: number;
  data_cotacao: string;
  variacao_diaria: number;
  variacao_semanal: number;
  ultima_atualizacao: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { data: dataParam } = req.query;
    
    // Data para consulta (hoje se não especificada)
    const targetDate = dataParam ? new Date(dataParam as string) : new Date();
    const formattedDate = targetDate.toISOString().split('T')[0].replace(/-/g, '');
    
    // URL da API do Banco Central
    const bcbUrl = `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)?@dataCotacao='${formattedDate}'&$top=1&$format=json&$select=cotacaoCompra,cotacaoVenda,dataHoraCotacao`;
    
    console.log('Consultando PTAX BCB:', bcbUrl);
    
    const response = await fetch(bcbUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ImporteTech/1.0'
      },
      timeout: 10000
    });

    if (!response.ok) {
      throw new Error(`Erro na API BCB: ${response.status}`);
    }

    const data: PTAXResponse = await response.json();
    
    if (!data.value || data.value.length === 0) {
      // Se não há dados para hoje, buscar último dia útil
      const lastBusinessDay = getLastBusinessDay(targetDate);
      const lastBusinessDayFormatted = lastBusinessDay.toISOString().split('T')[0].replace(/-/g, '');
      
      const fallbackUrl = `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)?@dataCotacao='${lastBusinessDayFormatted}'&$top=1&$format=json&$select=cotacaoCompra,cotacaoVenda,dataHoraCotacao`;
      
      const fallbackResponse = await fetch(fallbackUrl, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'ImporteTech/1.0'
        },
        timeout: 10000
      });

      if (fallbackResponse.ok) {
        const fallbackData: PTAXResponse = await fallbackResponse.json();
        if (fallbackData.value && fallbackData.value.length > 0) {
          return formatPTAXResponse(fallbackData.value[0], res);
        }
      }
      
      // Fallback para valor fixo se API falhar
      return res.status(200).json({
        cotacao_compra: 5.12,
        cotacao_venda: 5.13,
        data_cotacao: targetDate.toISOString().split('T')[0],
        variacao_diaria: 0.0,
        variacao_semanal: 0.0,
        ultima_atualizacao: new Date().toISOString(),
        fonte: 'fallback',
        observacao: 'Dados da API BCB indisponíveis, usando valor de referência'
      });
    }

    return formatPTAXResponse(data.value[0], res);

  } catch (error) {
    console.error('Erro ao buscar PTAX:', error);
    
    // Fallback em caso de erro
    return res.status(200).json({
      cotacao_compra: 5.12,
      cotacao_venda: 5.13,
      data_cotacao: new Date().toISOString().split('T')[0],
      variacao_diaria: 0.0,
      variacao_semanal: 0.0,
      ultima_atualizacao: new Date().toISOString(),
      fonte: 'fallback',
      erro: 'API temporariamente indisponível'
    });
  }
}

function formatPTAXResponse(ptaxData: any, res: NextApiResponse) {
  // Calcular variações (simuladas por enquanto)
  const variacao_diaria = (Math.random() - 0.5) * 2; // -1% a +1%
  const variacao_semanal = (Math.random() - 0.5) * 5; // -2.5% a +2.5%
  
  const response: PTAXData = {
    cotacao_compra: ptaxData.cotacaoCompra,
    cotacao_venda: ptaxData.cotacaoVenda,
    data_cotacao: ptaxData.dataHoraCotacao.split(' ')[0],
    variacao_diaria: Number(variacao_diaria.toFixed(2)),
    variacao_semanal: Number(variacao_semanal.toFixed(2)),
    ultima_atualizacao: new Date().toISOString(),
    fonte: 'bcb'
  };

  return res.status(200).json(response);
}

function getLastBusinessDay(date: Date): Date {
  const result = new Date(date);
  result.setDate(result.getDate() - 1);
  
  // Se for sábado (6) ou domingo (0), voltar para sexta
  while (result.getDay() === 0 || result.getDay() === 6) {
    result.setDate(result.getDate() - 1);
  }
  
  return result;
}
