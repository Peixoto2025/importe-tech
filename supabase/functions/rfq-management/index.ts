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
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const { method } = req
    const url = new URL(req.url)
    const path = url.pathname.split('/').pop()

    // Get user from JWT
    const {
      data: { user },
    } = await supabaseClient.auth.getUser()

    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // GET /rfqs - List all RFQs for user
    if (method === 'GET' && path === 'rfqs') {
      const { data: rfqs, error } = await supabaseClient
        .from('rfqs')
        .select(`
          *,
          rfq_items (*),
          rfq_suppliers (
            *,
            suppliers (name, company, country)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      return new Response(
        JSON.stringify({ rfqs }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // POST /rfqs - Create new RFQ
    if (method === 'POST' && path === 'rfqs') {
      const body = await req.json()
      const { items, suppliers, ...rfqData } = body

      // Insert RFQ
      const { data: rfq, error: rfqError } = await supabaseClient
        .from('rfqs')
        .insert([{
          ...rfqData,
          user_id: user.id,
          total_suppliers: suppliers ? suppliers.length : 0
        }])
        .select()
        .single()

      if (rfqError) throw rfqError

      // Insert items
      if (items && items.length > 0) {
        const itemsData = items.map((item: any) => ({
          ...item,
          rfq_id: rfq.id
        }))

        const { error: itemsError } = await supabaseClient
          .from('rfq_items')
          .insert(itemsData)

        if (itemsError) throw itemsError
      }

      // Insert supplier relationships
      if (suppliers && suppliers.length > 0) {
        const suppliersData = suppliers.map((supplierId: string) => ({
          rfq_id: rfq.id,
          supplier_id: supplierId
        }))

        const { error: suppliersError } = await supabaseClient
          .from('rfq_suppliers')
          .insert(suppliersData)

        if (suppliersError) throw suppliersError
      }

      return new Response(
        JSON.stringify({ rfq }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // PUT /rfqs/:id - Update RFQ
    if (method === 'PUT' && path !== 'rfqs') {
      const rfqId = path
      const body = await req.json()
      const { items, suppliers, ...rfqData } = body

      // Update RFQ
      const { data: rfq, error: rfqError } = await supabaseClient
        .from('rfqs')
        .update({
          ...rfqData,
          updated_at: new Date().toISOString()
        })
        .eq('id', rfqId)
        .eq('user_id', user.id)
        .select()
        .single()

      if (rfqError) throw rfqError

      // Update items if provided
      if (items) {
        // Delete existing items
        await supabaseClient
          .from('rfq_items')
          .delete()
          .eq('rfq_id', rfqId)

        // Insert new items
        if (items.length > 0) {
          const itemsData = items.map((item: any) => ({
            ...item,
            rfq_id: rfqId
          }))

          const { error: itemsError } = await supabaseClient
            .from('rfq_items')
            .insert(itemsData)

          if (itemsError) throw itemsError
        }
      }

      return new Response(
        JSON.stringify({ rfq }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // DELETE /rfqs/:id - Delete RFQ
    if (method === 'DELETE' && path !== 'rfqs') {
      const rfqId = path

      const { error } = await supabaseClient
        .from('rfqs')
        .delete()
        .eq('id', rfqId)
        .eq('user_id', user.id)

      if (error) throw error

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ error: 'Not found' }),
      { 
        status: 404, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})