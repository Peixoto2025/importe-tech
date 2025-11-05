import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Dados do super admin
    const superAdminData = {
      email: 'superadmin@comextech.com.br',
      password: 'SuperAdmin@2024!',
      full_name: 'Super Administrador',
      role: 'admin'
    }

    console.log('Criando super admin:', superAdminData.email)

    // 1. Criar usuário no Supabase Auth
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: superAdminData.email,
      password: superAdminData.password,
      email_confirm: true,
      user_metadata: {
        full_name: superAdminData.full_name,
        role: superAdminData.role
      }
    })

    if (authError) {
      console.error('Erro ao criar usuário Auth:', authError)
      throw authError
    }

    console.log('Usuário Auth criado:', authUser.user?.id)

    // 2. Criar perfil usando apenas colunas existentes
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        id: authUser.user!.id,
        email: superAdminData.email,
        full_name: superAdminData.full_name,
        role: 'admin',
        org_id: crypto.randomUUID(),
        is_test: false,
        created_at: new Date().toISOString(),
        tenant_id: crypto.randomUUID()
      })

    if (profileError) {
      console.error('Erro ao criar perfil:', profileError)
      throw profileError
    }

    console.log('Perfil criado com sucesso')

    // 3. Configurar preferências de admin (se tabela existir)
    try {
      const { error: prefsError } = await supabaseAdmin
        .from('user_preferences')
        .upsert({
          user_id: authUser.user!.id,
          theme: 'light',
          language: 'pt-BR',
          notifications_enabled: true,
          email_notifications: true,
          admin_access: true,
          full_access: true,
          created_at: new Date().toISOString()
        })

      if (prefsError) {
        console.log('Aviso ao configurar preferências:', prefsError.message)
      }
    } catch (e) {
      console.log('Tabela user_preferences não encontrada, continuando...')
    }

    // 4. Criar plano premium para o super admin (se tabela existir)
    try {
      const { error: planError } = await supabaseAdmin
        .from('customer_plan')
        .upsert({
          user_id: authUser.user!.id,
          plan_id: 'enterprise',
          status: 'active',
          started_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString()
        })

      if (planError) {
        console.log('Aviso ao criar plano:', planError.message)
      }
    } catch (e) {
      console.log('Tabela customer_plan não encontrada, continuando...')
    }

    console.log('Super admin criado com sucesso!')

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Super admin criado com sucesso!',
        credentials: {
          email: superAdminData.email,
          password: superAdminData.password,
          role: 'admin',
          access_level: 'full'
        },
        user_id: authUser.user!.id,
        profile_created: true,
        login_instructions: 'Acesse /auth/login com as credenciais fornecidas'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )

  } catch (error) {
    console.error('Erro ao criar super admin:', error)
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        details: 'Falha ao criar super admin',
        help: 'Verifique os logs do Supabase para mais detalhes'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})