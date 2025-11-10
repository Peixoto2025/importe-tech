import { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase-server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PATCH') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    // Verificar autenticação
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token de autorização necessário' });
    }

    const token = authHeader.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return res.status(401).json({ error: 'Token inválido' });
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'ID da notificação é obrigatório' });
    }

    // Marcar como lida
    const { data, error } = await supabase
      .from('user_notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('notification_id', id)
      .eq('user_id', user.id)
      .eq('read_at', null) // Só atualizar se ainda não foi lida
      .select()
      .single();

    if (error) {
      console.error('Erro ao marcar como lida:', error);
      return res.status(500).json({ error: 'Erro ao marcar como lida' });
    }

    if (!data) {
      return res.status(404).json({ error: 'Notificação não encontrada ou já foi lida' });
    }

    return res.status(200).json({ 
      message: 'Notificação marcada como lida',
      read_at: data.read_at
    });
  } catch (error) {
    console.error('Erro ao processar marcação como lida:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}