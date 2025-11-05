import { NextApiRequest, NextApiResponse } from 'next';
import { createUserAdmin } from '@/lib/admin-auth';
import { supabase } from '@/lib/supabase-client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return res.status(401).json({ error: 'Não autorizado' });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'admin') {
      return res.status(403).json({ error: 'Acesso negado - apenas admins' });
    }

    const { email, password, full_name, role } = req.body;

    if (!email || !password || !full_name || !role) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios: email, password, full_name, role' 
      });
    }

    const result = await createUserAdmin({ email, password, full_name, role });
    
    if (result.success) {
      return res.status(200).json({ 
        success: true, 
        message: result.message,
        user_id: result.user?.id 
      });
    } else {
      return res.status(400).json({ 
        error: result.error,
        message: result.message 
      });
    }

  } catch (error) {
    console.error('Erro na API create-user:', error);
    return res.status(500).json({ 
      error: 'Erro interno do servidor' 
    });
  }
}