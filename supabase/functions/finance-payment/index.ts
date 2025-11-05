import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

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
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const authHeader = req.headers.get('Authorization')!
    const token = authHeader.replace('Bearer ', '')
    const { data: { user } } = await supabaseClient.auth.getUser(token)

    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const body = await req.json()
    
    // Criar pagamento
    const { error } = await supabaseClient.from('finance_payment').insert([{
      invoice_id: body.invoice_id || null,
      ar_id: body.ar_id || null,
      amount: body.amount,
      method: body.method,
      currency: body.currency || 'BRL',
      fx_rate: body.fx_rate || null,
      ref: body.ref || null
    }])

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Atualizar conta a receber se especificada
    if (body.ar_id) {
      const { data } = await supabaseClient
        .from('finance_ar')
        .select('paid_amount, amount')
        .eq('id', body.ar_id)
        .single()

      if (data) {
        const paid = (Number(data.paid_amount || 0) + Number(body.amount || 0))
        const status = paid >= Number(data.amount) ? 'paid' : 'partial'
        
        await supabaseClient
          .from('finance_ar')
          .update({ paid_amount: paid, status })
          .eq('id', body.ar_id)
      }
    }

    return new Response(
      JSON.stringify({ ok: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: String(error) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})