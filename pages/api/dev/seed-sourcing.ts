import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Criar uma solicitação de sourcing de teste
    const { data, error } = await supabase
      .from('sourcing_requests')
      .insert({
        title: 'Teste Realtime - Sourcing Request',
        description: 'Solicitação criada para testar o sistema Realtime',
        category: 'Eletrônicos',
        budget_min: 1000,
        budget_max: 5000,
        currency: 'USD',
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        priority: 'high',
        status: 'open',
        requirements: {
          quantity: 100,
          specifications: 'Produto de teste para validar Realtime'
        }
      })
      .select()
      .single();

    if (error) {
      console.error('Erro ao criar sourcing request:', error);
      return res.status(500).json({ error: error.message });
    }

    // Criar notificação para testar Realtime
    const { data: notification, error: notificationError } = await supabase
      .from('notifications')
      .insert({
        type: 'sourcing_request',
        title: 'Nova Solicitação de Sourcing',
        message: `Nova solicitação criada: ${data.title}`,
        data: { sourcing_request_id: data.id },
        target_users: null // Para todos os usuários
      })
      .select()
      .single();

    if (notificationError) {
      console.error('Erro ao criar notificação:', notificationError);
    }

    res.status(200).json({ 
      success: true, 
      sourcing_request: data,
      notification: notification,
      message: 'Sourcing request criado com sucesso. Verifique o admin para ver o Realtime funcionando.'
    });

  } catch (error) {
    console.error('Erro no seed:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}