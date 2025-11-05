
import { NextApiRequest, NextApiResponse } from 'next';

interface TrackingInfo {
  codigo: string;
  status: string;
  localizacao_atual: string;
  destino: string;
  previsao_entrega: string;
  progresso: number;
  historico: Array<{
    data: string;
    hora: string;
    local: string;
    evento: string;
    observacao?: string;
  }>;
  transportadora: string;
  tipo_servico: string;
  peso?: number;
  dimensoes?: string;
  valor_declarado?: number;
}

interface ShippingRate {
  origem: string;
  destino: string;
  modalidade: 'aereo' | 'maritimo' | 'rodoviario';
  preco_por_kg: number;
  preco_por_cbm?: number;
  tempo_transito: string;
  transportadora: string;
  servico: string;
  validade: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { action, codigo, origem, destino, peso, modalidade } = req.query;

  try {
    switch (action) {
      case 'track':
        return handleTracking(req, res);
      case 'rates':
        return handleShippingRates(req, res);
      case 'estimate':
        return handleShippingEstimate(req, res);
      default:
        return res.status(400).json({ error: 'Ação não especificada' });
    }
  } catch (error) {
    console.error('Erro na API de logística:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

async function handleTracking(req: NextApiRequest, res: NextApiResponse) {
  const { codigo } = req.query;

  if (!codigo) {
    return res.status(400).json({ error: 'Código de rastreamento obrigatório' });
  }

  // Simular dados de rastreamento realistas
  const trackingData: TrackingInfo = generateTrackingData(codigo as string);

  // Aqui você integraria com APIs reais como:
  // - Correios (rastreamento.correios.com.br)
  // - Fedex API
  // - DHL API
  // - UPS API
  // - Transportadoras locais

  return res.status(200).json({
    success: true,
    data: trackingData
  });
}

async function handleShippingRates(req: NextApiRequest, res: NextApiResponse) {
  const { origem, destino, peso, modalidade } = req.query;

  if (!origem || !destino) {
    return res.status(400).json({ error: 'Origem e destino obrigatórios' });
  }

  // Simular cotações de frete
  const rates: ShippingRate[] = generateShippingRates(
    origem as string,
    destino as string,
    Number(peso) || 100,
    modalidade as string
  );

  return res.status(200).json({
    success: true,
    data: rates
  });
}

async function handleShippingEstimate(req: NextApiRequest, res: NextApiResponse) {
  const { origem, destino, peso, cbm, modalidade } = req.query;

  const estimate = {
    origem: origem as string,
    destino: destino as string,
    peso: Number(peso) || 0,
    volume: Number(cbm) || 0,
    modalidade: modalidade as string || 'maritimo',
    estimativas: [
      {
        transportadora: 'Maersk Line',
        servico: 'FCL 20\'',
        preco: 2850,
        tempo: '25-30 dias',
        observacoes: 'Inclui THC origem e destino'
      },
      {
        transportadora: 'MSC',
        servico: 'LCL',
        preco: 185,
        tempo: '28-35 dias',
        observacoes: 'Preço por CBM, mínimo 1 CBM'
      },
      {
        transportadora: 'LATAM Cargo',
        servico: 'Aéreo Express',
        preco: 8.50,
        tempo: '3-5 dias',
        observacoes: 'Preço por kg, mínimo 100kg'
      }
    ]
  };

  return res.status(200).json({
    success: true,
    data: estimate
  });
}

function generateTrackingData(codigo: string): TrackingInfo {
  const statuses = [
    'Em trânsito',
    'No porto de origem',
    'Embarcado',
    'No porto de destino',
    'Liberado pela alfândega',
    'Saiu para entrega',
    'Entregue'
  ];

  const locations = [
    'Shanghai, China',
    'Porto de Santos, SP',
    'Alfândega - Guarulhos, SP',
    'Centro de Distribuição - São Paulo, SP',
    'Em rota de entrega'
  ];

  const currentStatusIndex = Math.floor(Math.random() * statuses.length);
  const currentLocationIndex = Math.floor(Math.random() * locations.length);

  return {
    codigo,
    status: statuses[currentStatusIndex],
    localizacao_atual: locations[currentLocationIndex],
    destino: 'São Paulo, SP - Brasil',
    previsao_entrega: new Date(Date.now() + Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    progresso: Math.floor(Math.random() * 100),
    historico: [
      {
        data: '2024-01-15',
        hora: '14:30',
        local: 'Shanghai, China',
        evento: 'Mercadoria coletada',
        observacao: 'Retirada no fornecedor realizada'
      },
      {
        data: '2024-01-16',
        hora: '09:15',
        local: 'Porto de Shanghai, China',
        evento: 'Chegada no porto',
        observacao: 'Aguardando embarque'
      },
      {
        data: '2024-01-18',
        hora: '16:45',
        local: 'Navio MSC Lucinda',
        evento: 'Embarcado',
        observacao: 'Container MSKU7834561 embarcado'
      },
      {
        data: '2024-01-20',
        hora: '11:20',
        local: 'Em trânsito - Oceano Pacífico',
        evento: 'Em trânsito marítimo',
        observacao: 'Navegação normal'
      }
    ],
    transportadora: 'MSC',
    tipo_servico: 'LCL - Marítimo',
    peso: 450,
    dimensoes: '120x80x60 cm',
    valor_declarado: 12500
  };
}

function generateShippingRates(origem: string, destino: string, peso: number, modalidade?: string): ShippingRate[] {
  const rates: ShippingRate[] = [];

  if (!modalidade || modalidade === 'maritimo') {
    rates.push(
      {
        origem,
        destino,
        modalidade: 'maritimo',
        preco_por_kg: 2.85,
        preco_por_cbm: 185,
        tempo_transito: '25-30 dias',
        transportadora: 'Maersk Line',
        servico: 'LCL Standard',
        validade: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      },
      {
        origem,
        destino,
        modalidade: 'maritimo',
        preco_por_kg: 2.95,
        preco_por_cbm: 195,
        tempo_transito: '28-35 dias',
        transportadora: 'MSC',
        servico: 'LCL Economy',
        validade: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }
    );
  }

  if (!modalidade || modalidade === 'aereo') {
    rates.push(
      {
        origem,
        destino,
        modalidade: 'aereo',
        preco_por_kg: 8.50,
        tempo_transito: '3-5 dias',
        transportadora: 'LATAM Cargo',
        servico: 'Express',
        validade: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      },
      {
        origem,
        destino,
        modalidade: 'aereo',
        preco_por_kg: 7.80,
        tempo_transito: '5-7 dias',
        transportadora: 'Azul Cargo',
        servico: 'Standard',
        validade: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }
    );
  }

  if (!modalidade || modalidade === 'rodoviario') {
    rates.push(
      {
        origem,
        destino,
        modalidade: 'rodoviario',
        preco_por_kg: 1.25,
        tempo_transito: '5-8 dias',
        transportadora: 'Braspress',
        servico: 'Rodoviário Nacional',
        validade: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }
    );
  }

  return rates;
}
