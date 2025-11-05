import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

interface CreateUserAdminParams {
  email: string;
  password: string;
  full_name: string;
  role: 'admin' | 'client';
}

export async function createUserAdmin({ email, password, full_name, role }: CreateUserAdminParams) {
  try {
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        full_name
      },
      email_confirm: true
    });

    if (authError) {
      throw new Error(`Erro ao criar usuário: ${authError.message}`);
    }

    if (!authData.user) {
      throw new Error('Usuário não foi criado');
    }

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .update({ role })
      .eq('id', authData.user.id);

    if (profileError) {
      console.warn('Erro ao atualizar role do perfil:', profileError.message);
    }

    return {
      success: true,
      user: authData.user,
      message: 'Usuário criado com sucesso'
    };

  } catch (error) {
    console.error('Erro no createUserAdmin:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      message: 'Falha ao criar usuário'
    };
  }
}

export { supabaseAdmin };