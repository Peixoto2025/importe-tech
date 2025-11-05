import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RFQResponse {
  rfqId: string
  supplierId: string
  items: {
    itemId: string
    unitPrice: number
    totalPrice: number
    deliveryTime: string
    notes?: string
  }[]
  paymentTerms: string
  validityDays: number
  notes?: string
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { action, data } = await req.json()
    const authHeader = req.headers.get('Authorization')!
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    switch (action) {
      case 'send_rfq_to_suppliers':
        return await sendRFQToSuppliers(data, supabaseClient)
      
      case 'receive_response':
        return await receiveResponse(data, supabaseClient)
      
      case 'compare_proposals':
        return await compareProposals(data, supabaseClient)
      
      case 'approve_proposal':
        return await approveProposal(data, supabaseClient)
      
      case 'track_responses':
        return await trackResponses(data, supabaseClient)
      
      default:
        throw new Error('Ação não reconhecida')
    }

  } catch (error) {
    console.error('Erro no RFQ Processor:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})

async function sendRFQToSuppliers(data: any, supabaseClient: any) {
  const { rfqId, supplierIds } = data
  
  // Buscar dados da RFQ
  const { data: rfq } = await supabaseClient
    .from('rfqs')
    .select('*')
    .eq('id', rfqId)
    .single()
  
  if (!rfq) {
    throw new Error('RFQ não encontrada')
  }
  
  const results = []
  
  for (const supplierId of supplierIds) {
    try {
      // Chamar Communication Hub para enviar email
      const emailResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/communication-hub`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`
        },
        body: JSON.stringify({
          action: 'send_rfq_email',
          data: { rfqId, supplierId }
        })
      })
      
      if (emailResponse.ok) {
        // Atualizar status da RFQ para 'sent'
        await supabaseClient
          .from('rfqs')
          .update({ 
            status: 'sent',
            sent_at: new Date().toISOString()
          })
          .eq('id', rfqId)
        
        results.push({ supplierId, status: 'sent', success: true })
      } else {
        results.push({ supplierId, status: 'failed', success: false })
      }
      
    } catch (error) {
      results.push({ 
        supplierId, 
        status: 'error', 
        success: false,
        error: error.message 
      })
    }
  }
  
  return new Response(
    JSON.stringify({ 
      success: true, 
      message: `RFQ enviada para ${results.filter(r => r.success).length} fornecedores`,
      results 
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function receiveResponse(responseData: RFQResponse, supabaseClient: any) {
  const { rfqId, supplierId, items, paymentTerms, validityDays, notes } = responseData
  
  // Inserir resposta principal
  const { data: response, error } = await supabaseClient
    .from('rfq_responses')
    .insert({
      rfq_id: rfqId,
      supplier_id: supplierId,
      payment_terms: paymentTerms,
      validity_days: validityDays,
      notes: notes,
      status: 'received',
      received_at: new Date().toISOString()
    })
    .select()
    .single()
  
  if (error) throw error
  
  // Inserir itens da resposta
  const responseItems = items.map(item => ({
    response_id: response.id,
    rfq_item_id: item.itemId,
    unit_price: item.unitPrice,
    total_price: item.totalPrice,
    delivery_time: item.deliveryTime,
    notes: item.notes
  }))
  
  await supabaseClient
    .from('rfq_response_items')
    .insert(responseItems)
  
  // Atualizar status do relacionamento RFQ-Supplier
  await supabaseClient
    .from('rfq_suppliers')
    .update({ 
      status: 'responded',
      responded_at: new Date().toISOString()
    })
    .eq('rfq_id', rfqId)
    .eq('supplier_id', supplierId)
  
  // Criar notificação
  await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/communication-hub`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`
    },
    body: JSON.stringify({
      action: 'create_notification',
      data: {
        userId: response.user_id,
        title: 'Nova Resposta de RFQ',
        message: `Fornecedor respondeu à cotação #${rfqId}`,
        type: 'rfq_response',
        rfqId: rfqId
      }
    })
  })
  
  return new Response(
    JSON.stringify({ 
      success: true, 
      message: 'Resposta registrada com sucesso',
      responseId: response.id
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function compareProposals(data: any, supabaseClient: any) {
  const { rfqId } = data
  
  // Buscar todas as respostas da RFQ
  const { data: responses } = await supabaseClient
    .from('rfq_responses')
    .select(`
      *,
      suppliers (company, email, phone),
      rfq_response_items (
        *,
        rfq_items (description, quantity, unit)
      )
    `)
    .eq('rfq_id', rfqId)
    .eq('status', 'received')
  
  if (!responses || responses.length === 0) {
    throw new Error('Nenhuma resposta encontrada para comparação')
  }
  
  // Análise comparativa
  const comparison = {
    totalResponses: responses.length,
    suppliers: responses.map(response => ({
      id: response.supplier_id,
      company: response.suppliers.company,
      totalValue: response.rfq_response_items.reduce((sum: number, item: any) => sum + item.total_price, 0),
      averageDeliveryTime: calculateAverageDelivery(response.rfq_response_items),
      paymentTerms: response.payment_terms,
      validityDays: response.validity_days,
      itemCount: response.rfq_response_items.length
    })),
    bestPrice: null as any,
    bestDelivery: null as any
  }
  
  // Encontrar melhor preço
  comparison.bestPrice = comparison.suppliers.reduce((best, current) => 
    current.totalValue < best.totalValue ? current : best
  )
  
  // Encontrar melhor prazo
  comparison.bestDelivery = comparison.suppliers.reduce((best, current) => 
    current.averageDeliveryTime < best.averageDeliveryTime ? current : best
  )
  
  return new Response(
    JSON.stringify({ 
      success: true, 
      comparison 
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function approveProposal(data: any, supabaseClient: any) {
  const { responseId, rfqId, userId } = data
  
  // Atualizar status da resposta
  await supabaseClient
    .from('rfq_responses')
    .update({ 
      status: 'approved',
      approved_at: new Date().toISOString(),
      approved_by: userId
    })
    .eq('id', responseId)
  
  // Atualizar status da RFQ
  await supabaseClient
    .from('rfqs')
    .update({ 
      status: 'approved',
      approved_at: new Date().toISOString()
    })
    .eq('id', rfqId)
  
  // Buscar dados para notificação
  const { data: response } = await supabaseClient
    .from('rfq_responses')
    .select(`
      *,
      suppliers (company, email)
    `)
    .eq('id', responseId)
    .single()
  
  // Enviar notificação de aprovação
  await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/communication-hub`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`
    },
    body: JSON.stringify({
      action: 'send_email',
      data: {
        to: response.suppliers.email,
        subject: `Proposta Aprovada - RFQ #${rfqId}`,
        body: `
          <h2>Parabéns! Sua proposta foi aprovada</h2>
          <p>Prezado ${response.suppliers.company},</p>
          <p>Temos o prazer de informar que sua proposta para a RFQ #${rfqId} foi aprovada.</p>
          <p>Em breve entraremos em contato para os próximos passos.</p>
        `,
        rfqId: rfqId
      }
    })
  })
  
  return new Response(
    JSON.stringify({ 
      success: true, 
      message: 'Proposta aprovada com sucesso'
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function trackResponses(data: any, supabaseClient: any) {
  const { rfqId } = data
  
  const { data: tracking } = await supabaseClient
    .from('rfq_suppliers')
    .select(`
      *,
      suppliers (company, email),
      rfq_responses (status, received_at)
    `)
    .eq('rfq_id', rfqId)
  
  const summary = {
    total: tracking.length,
    sent: tracking.filter((t: any) => t.status === 'sent').length,
    responded: tracking.filter((t: any) => t.status === 'responded').length,
    pending: tracking.filter((t: any) => t.status === 'sent' && !t.rfq_responses?.length).length,
    suppliers: tracking.map((t: any) => ({
      company: t.suppliers.company,
      email: t.suppliers.email,
      status: t.rfq_responses?.length ? 'responded' : t.status,
      sentAt: t.sent_at,
      respondedAt: t.rfq_responses?.[0]?.received_at
    }))
  }
  
  return new Response(
    JSON.stringify({ 
      success: true, 
      tracking: summary
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

function calculateAverageDelivery(items: any[]): number {
  const deliveryTimes = items.map(item => {
    const match = item.delivery_time.match(/\d+/)
    return match ? parseInt(match[0]) : 30
  })
  
  return deliveryTimes.reduce((sum, time) => sum + time, 0) / deliveryTimes.length
}