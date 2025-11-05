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

    // GET /suppliers - List all suppliers for user
    if (method === 'GET' && path === 'suppliers') {
      const { data: suppliers, error } = await supabaseClient
        .from('suppliers')
        .select(`
          *,
          supplier_contacts (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      return new Response(
        JSON.stringify({ suppliers }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // POST /suppliers - Create new supplier
    if (method === 'POST' && path === 'suppliers') {
      const body = await req.json()
      const { contacts, ...supplierData } = body

      // Insert supplier
      const { data: supplier, error: supplierError } = await supabaseClient
        .from('suppliers')
        .insert([{
          ...supplierData,
          user_id: user.id
        }])
        .select()
        .single()

      if (supplierError) throw supplierError

      // Insert contacts if provided
      if (contacts && contacts.length > 0) {
        const contactsData = contacts.map((contact: any) => ({
          ...contact,
          supplier_id: supplier.id
        }))

        const { error: contactsError } = await supabaseClient
          .from('supplier_contacts')
          .insert(contactsData)

        if (contactsError) throw contactsError
      }

      return new Response(
        JSON.stringify({ supplier }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // PUT /suppliers/:id - Update supplier
    if (method === 'PUT' && path !== 'suppliers') {
      const supplierId = path
      const body = await req.json()
      const { contacts, ...supplierData } = body

      // Update supplier
      const { data: supplier, error: supplierError } = await supabaseClient
        .from('suppliers')
        .update({
          ...supplierData,
          updated_at: new Date().toISOString()
        })
        .eq('id', supplierId)
        .eq('user_id', user.id)
        .select()
        .single()

      if (supplierError) throw supplierError

      // Update contacts if provided
      if (contacts) {
        // Delete existing contacts
        await supabaseClient
          .from('supplier_contacts')
          .delete()
          .eq('supplier_id', supplierId)

        // Insert new contacts
        if (contacts.length > 0) {
          const contactsData = contacts.map((contact: any) => ({
            ...contact,
            supplier_id: supplierId
          }))

          const { error: contactsError } = await supabaseClient
            .from('supplier_contacts')
            .insert(contactsData)

          if (contactsError) throw contactsError
        }
      }

      return new Response(
        JSON.stringify({ supplier }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // DELETE /suppliers/:id - Delete supplier
    if (method === 'DELETE' && path !== 'suppliers') {
      const supplierId = path

      const { error } = await supabaseClient
        .from('suppliers')
        .delete()
        .eq('id', supplierId)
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