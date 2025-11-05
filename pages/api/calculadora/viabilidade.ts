
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // CORS headers para aceitar requisições de qualquer origem
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Handle preflight OPTIONS request
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    switch (req.method) {
      case 'GET':
        return handleGet(req, res);
      case 'POST':
        return handlePost(req, res);
      case 'PUT':
        return handlePut(req, res);
      case 'DELETE':
        return handleDelete(req, res);
      default:
        return res.status(405).json({ 
          error: 'Método não permitido',
          allowedMethods: ['GET', 'POST', 'PUT', 'DELETE']
        });
    }
  } catch (error) {
    console.error('Erro na API de viabilidade:', error);
    return res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: 'Falha ao processar a requisição'
    });
  }
}

// GET: Buscar simulações de viabilidade
async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  const { id, user_id, limit = 10, offset = 0 } = req.query;

  // Se tem ID específico, buscar uma simulação
  if (id) {
    return res.status(200).json({
      success: true,
      data: {
        id: id,
        title: `Simulação ${id}`,
        ncm: '85171200',
        status: 'completed',
        total_cost: 12500.75,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    });
  }

  // Buscar lista de simulações
  const simulacoes = Array.from({ length: Number(limit) }, (_, index) => ({
    id: (Number(offset) + index + 1).toString(),
    title: `Simulação de Viabilidade ${Number(offset) + index + 1}`,
    ncm: ['85171200', '84714100', '90318020'][index % 3],
    status: ['completed', 'processing', 'pending'][index % 3],
    total_cost: Math.random() * 50000 + 5000,
    created_at: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString()
  }));

  return res.status(200).json({
    success: true,
    data: simulacoes,
    pagination: {
      total: 100,
      limit: Number(limit),
      offset: Number(offset),
      hasMore: Number(offset) + Number(limit) < 100
    }
  });
}

// POST: Criar nova simulação de viabilidade
async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  const {
    title,
    ncm,
    unit_price,
    quantity,
    peso_kg,
    volume_m3,
    currency = 'USD',
    origem_pais,
    destino_uf,
    regime_tributario
  } = req.body;

  // Validação básica
  if (!title || !ncm || !unit_price || !quantity) {
    return res.status(400).json({
      error: 'Dados obrigatórios ausentes',
      required: ['title', 'ncm', 'unit_price', 'quantity']
    });
  }

  // Simular cálculo de viabilidade
  const foxValue = Number(unit_price) * Number(quantity);
  const impostos = foxValue * 0.35; // 35% de impostos aproximado
  const frete = Number(peso_kg || 1) * 15; // $15 por kg
  const totalCost = foxValue + impostos + frete;

  const novaSimulacao = {
    id: Math.random().toString(36).substr(2, 9),
    title,
    ncm,
    unit_price: Number(unit_price),
    quantity: Number(quantity),
    peso_kg: Number(peso_kg || 0),
    volume_m3: Number(volume_m3 || 0),
    currency,
    origem_pais: origem_pais || 'CN',
    destino_uf: destino_uf || 'SP',
    regime_tributario: regime_tributario || 'normal',
    fox_value: foxValue,
    impostos,
    frete,
    total_cost: totalCost,
    margem_lucro: totalCost * 0.3,
    preco_sugerido: totalCost * 1.3,
    status: 'completed',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  return res.status(201).json({
    success: true,
    data: novaSimulacao,
    message: 'Simulação criada com sucesso'
  });
}

// PUT: Atualizar simulação existente
async function handlePut(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const updateData = req.body;

  if (!id) {
    return res.status(400).json({
      error: 'ID da simulação é obrigatório'
    });
  }

  const simulacaoAtualizada = {
    id,
    ...updateData,
    updated_at: new Date().toISOString()
  };

  return res.status(200).json({
    success: true,
    data: simulacaoAtualizada,
    message: 'Simulação atualizada com sucesso'
  });
}

// DELETE: Excluir simulação
async function handleDelete(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({
      error: 'ID da simulação é obrigatório'
    });
  }

  return res.status(200).json({
    success: true,
    message: `Simulação ${id} excluída com sucesso`
  });
}

// Configuração para upload de arquivos
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};
