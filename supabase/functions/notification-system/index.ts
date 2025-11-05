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
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) throw new Error('Não autorizado')

    const { action, notificationData, preferences, notificationId, filters } = await req.json()

    switch (action) {
      case 'create_notification':
        const { error: createError } = await supabaseClient
          .from('notifications')
          .insert({
            user_id: user.id,
            title: notificationData.title,
            message: notificationData.message,
            type: notificationData.type || 'info',
            data: notificationData.data || {}
          })
        
        if (createError) throw createError

        // Enviar notificação em tempo real se necessário
        if (notificationData.realTime) {
          await sendRealTimeNotification(supabaseClient, user.id, notificationData)
        }

        return new Response(JSON.stringify({ 
          success: true, 
          message: 'Notificação criada com sucesso' 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'get_notifications':
        let query = supabaseClient
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (filters?.unread_only) {
          query = query.eq('is_read', false)
        }

        if (filters?.type) {
          query = query.eq('type', filters.type)
        }

        if (filters?.limit) {
          query = query.limit(filters.limit)
        }

        const { data: notifications, error: fetchError } = await query
        if (fetchError) throw fetchError

        return new Response(JSON.stringify({ 
          success: true, 
          notifications: notifications || [] 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'mark_as_read':
        const { error: readError } = await supabaseClient
          .from('notifications')
          .update({ is_read: true, updated_at: new Date().toISOString() })
          .eq('id', notificationId)
          .eq('user_id', user.id)
        
        if (readError) throw readError

        return new Response(JSON.stringify({ 
          success: true, 
          message: 'Notificação marcada como lida' 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'mark_all_read':
        const { error: readAllError } = await supabaseClient
          .from('notifications')
          .update({ is_read: true, updated_at: new Date().toISOString() })
          .eq('user_id', user.id)
          .eq('is_read', false)
        
        if (readAllError) throw readAllError

        return new Response(JSON.stringify({ 
          success: true, 
          message: 'Todas as notificações marcadas como lidas' 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'update_preferences':
        const { error: prefError } = await supabaseClient
          .from('user_preferences')
          .upsert({
            user_id: user.id,
            ...preferences,
            updated_at: new Date().toISOString()
          })
        
        if (prefError) throw prefError

        return new Response(JSON.stringify({ 
          success: true, 
          message: 'Preferências atualizadas com sucesso' 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'get_preferences':
        const { data: userPrefs, error: prefsError } = await supabaseClient
          .from('user_preferences')
          .select('*')
          .eq('user_id', user.id)
          .single()
        
        if (prefsError && prefsError.code !== 'PGRST116') throw prefsError

        return new Response(JSON.stringify({ 
          success: true, 
          preferences: userPrefs || getDefaultPreferences()
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'delete_notification':
        const { error: deleteError } = await supabaseClient
          .from('notifications')
          .delete()
          .eq('id', notificationId)
          .eq('user_id', user.id)
        
        if (deleteError) throw deleteError

        return new Response(JSON.stringify({ 
          success: true, 
          message: 'Notificação excluída com sucesso' 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'get_statistics':
        const { data: stats, error: statsError } = await supabaseClient
          .rpc('get_notification_stats', { p_user_id: user.id })
        
        if (statsError) throw statsError

        return new Response(JSON.stringify({ 
          success: true, 
          statistics: stats || {}
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      default:
        throw new Error('Ação não reconhecida')
    }
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})

async function sendRealTimeNotification(supabaseClient: any, userId: string, notificationData: any) {
  try {
    const channel = supabaseClient
      .channel(`notifications:${userId}`)
      .send({
        type: 'broadcast',
        event: 'new_notification',
        payload: notificationData
      })
    
    return true
  } catch (error) {
    console.error('Erro ao enviar notificação em tempo real:', error)
    return false
  }
}

function getDefaultPreferences() {
  return {
    email_notifications: true,
    push_notifications: true,
    sms_notifications: false,
    notification_frequency: 'immediate',
    preferred_language: 'pt',
    timezone: 'America/Sao_Paulo'
  }
}