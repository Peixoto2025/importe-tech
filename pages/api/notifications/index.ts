import { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase-server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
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

    switch (req.method) {
      case 'GET':
        return await getNotifications(req, res, user.id);
      case 'POST':
        return await createNotification(req, res, user.id);
      default:
        return res.status(405).json({ error: 'Método não permitido' });
    }
  } catch (error) {
    console.error('Erro na API de notificações:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

async function getNotifications(req: NextApiRequest, res: NextApiResponse, userId: string) {
  try {
    const { cursor, limit = 20 } = req.query;

    let query = supabase
      .from('user_notifications')
      .select(`
        id,
        read_at,
        created_at,
        notifications (
          id,
          type,
          title,
          body,
          metadata,
          created_at
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(Number(limit));

    if (cursor) {
      query = query.lt('created_at', cursor);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao buscar notificações:', error);
      return res.status(500).json({ error: 'Erro ao buscar notificações' });
    }

    // Formatar resposta
    const notifications = data?.map(item => ({
      id: item.notifications.id,
      type: item.notifications.type,
      title: item.notifications.title,
      body: item.notifications.body,
      metadata: item.notifications.metadata,
      read_at: item.read_at,
      created_at: item.notifications.created_at,
      user_notification_id: item.id
    })) || [];

    return res.status(200).json(notifications);
  } catch (error) {
    console.error('Erro ao processar notificações:', error);
    return res.status(500).json({ error: 'Erro ao processar notificações' });
  }
}

async function createNotification(req: NextApiRequest, res: NextApiResponse, userId: string) {
  try {
    const { users, type, title, body, metadata = {} } = req.body;

    if (!users || !Array.isArray(users) || users.length === 0) {
      return res.status(400).json({ error: 'Lista de usuários é obrigatória' });
    }

    if (!type || !title || !body) {
      return res.status(400).json({ error: 'Tipo, título e corpo são obrigatórios' });
    }

    // Verificar se o usuário tem permissão para criar notificações
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single();

    if (!profile || !['admin', 'superadmin'].includes(profile.role)) {
      return res.status(403).json({ error: 'Permissão negada' });
    }

    // Criar notificação principal
    const { data: notification, error: notificationError } = await supabase
      .from('notifications')
      .insert({
        type,
        title,
        body,
        metadata,
        created_by: userId
      })
      .select()
      .single();

    if (notificationError) {
      console.error('Erro ao criar notificação:', notificationError);
      return res.status(500).json({ error: 'Erro ao criar notificação' });
    }

    // Fan-out para usuários alvo
    const userNotifications = users.map(targetUserId => ({
      notification_id: notification.id,
      user_id: targetUserId
    }));

    const { error: fanOutError } = await supabase
      .from('user_notifications')
      .insert(userNotifications);

    if (fanOutError) {
      console.error('Erro no fan-out:', fanOutError);
      return res.status(500).json({ error: 'Erro ao distribuir notificação' });
    }

    return res.status(201).json({
      id: notification.id,
      message: `Notificação criada e enviada para ${users.length} usuário(s)`
    });
  } catch (error) {
    console.error('Erro ao criar notificação:', error);
    return res.status(500).json({ error: 'Erro ao criar notificação' });
  }
}