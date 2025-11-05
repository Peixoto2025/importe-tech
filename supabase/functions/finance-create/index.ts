import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const body = await req.json()
    // {org_id, client_id, order_id, subtotal, taxes, total, due_date, created_by}
    
    const { data: invoice, error } = await supabaseClient
      .from('finance_invoice')
      .insert([{
        org_id: body.org_id,
        client_id: body.client_id,
        order_id: body.order_id,
        subtotal: body.subtotal,
        taxes: body.taxes,
        total: body.total,
        created_by: body.created_by,
        status: 'approved'
      }])
      .select()
      .single()

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Criar conta a receber se tiver data de vencimento
    if (body.due_date) {
      const { error: arError } = await supabaseClient
        .from('finance_ar')
        .insert([{
          invoice_id: invoice.id,
          due_date: body.due_date,
          amount: body.total
        }])
      
      if (arError) {
        return new Response(
          JSON.stringify({ error: arError.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    return new Response(
      JSON.stringify({ ok: true, invoice }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: String(error) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})