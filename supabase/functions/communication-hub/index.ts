import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EmailTemplate {
  subject: string
  body: string
}

interface WhatsAppMessage {
  to: string
  message: string
  type: 'text' | 'document' | 'image'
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
      case 'send_email':
        return await sendEmail(data, supabaseClient)
      
      case 'send_whatsapp':
        return await sendWhatsApp(data)
      
      case 'create_notification':
        return await createNotification(data, supabaseClient)
      
      case 'send_rfq_email':
        return await sendRFQEmail(data, supabaseClient)
      
      default:
        throw new Error('Ação não reconhecida')
    }

  } catch (error) {
    console.error('Erro no Communication Hub:', error)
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

async function sendEmail(data: any, supabaseClient: any) {
  const { to, subject, body, rfqId } = data
  
  // Simulação de envio de email (integrar com Resend ou SendGrid)
  const emailPayload = {
    from: 'noreply@suasystem.com',
    to: to,
    subject: subject,
    html: body
  }
  
  // Log do email enviado
  await supabaseClient
    .from('email_logs')
    .insert({
      recipient: to,
      subject: subject,
      body: body,
      rfq_id: rfqId,
      status: 'sent',
      sent_at: new Date().toISOString()
    })
  
  return new Response(
    JSON.stringify({ 
      success: true, 
      message: 'Email enviado com sucesso',
      emailId: `email_${Date.now()}`
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function sendWhatsApp(data: WhatsAppMessage) {
  const { to, message, type } = data
  
  // Integração com WhatsApp Business API
  // const whatsappToken = Deno.env.get('WHATSAPP_TOKEN')
  
  const whatsappPayload = {
    messaging_product: "whatsapp",
    to: to,
    type: type,
    text: {
      body: message
    }
  }
  
  // Simulação de envio (implementar com API real)
  console.log('Enviando WhatsApp:', whatsappPayload)
  
  return new Response(
    JSON.stringify({ 
      success: true, 
      message: 'WhatsApp enviado com sucesso',
      messageId: `wa_${Date.now()}`
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function createNotification(data: any, supabaseClient: any) {
  const { userId, title, message, type, rfqId } = data
  
  await supabaseClient
    .from('notifications')
    .insert({
      user_id: userId,
      title: title,
      message: message,
      type: type,
      rfq_id: rfqId,
      read: false,
      created_at: new Date().toISOString()
    })
  
  return new Response(
    JSON.stringify({ 
      success: true, 
      message: 'Notificação criada com sucesso'
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function sendRFQEmail(data: any, supabaseClient: any) {
  const { rfqId, supplierId } = data
  
  // Buscar dados da RFQ
  const { data: rfq } = await supabaseClient
    .from('rfqs')
    .select(`
      *,
      rfq_items (*)
    `)
    .eq('id', rfqId)
    .single()
  
  // Buscar dados do fornecedor
  const { data: supplier } = await supabaseClient
    .from('suppliers')
    .select('*')
    .eq('id', supplierId)
    .single()
  
  if (!rfq || !supplier) {
    throw new Error('RFQ ou fornecedor não encontrado')
  }
  
  // Template do email
  const emailTemplate = generateRFQEmailTemplate(rfq, supplier)
  
  // Enviar email
  const emailResponse = await sendEmail({
    to: supplier.email,
    subject: emailTemplate.subject,
    body: emailTemplate.body,
    rfqId: rfqId
  }, supabaseClient)
  
  // Registrar envio na tabela de relacionamento
  await supabaseClient
    .from('rfq_suppliers')
    .insert({
      rfq_id: rfqId,
      supplier_id: supplierId,
      status: 'sent',
      sent_at: new Date().toISOString()
    })
  
  return emailResponse
}

function generateRFQEmailTemplate(rfq: any, supplier: any): EmailTemplate {
  const itemsList = rfq.rfq_items
    .map((item: any) => `
      <tr>
        <td>${item.description}</td>
        <td>${item.quantity}</td>
        <td>${item.unit}</td>
        <td>${item.specifications || 'N/A'}</td>
      </tr>
    `).join('')
  
  const subject = `Solicitação de Cotação #${rfq.rfq_number} - ${rfq.title}`
  
  const body = `
    <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2563eb;">Solicitação de Cotação</h2>
          
          <p>Prezado(a) <strong>${supplier.company}</strong>,</p>
          
          <p>Esperamos que esteja bem. Gostaríamos de solicitar uma cotação para os seguintes itens:</p>
          
          <div style="background: #f8f9fa; padding: 15px; margin: 20px 0; border-radius: 8px;">
            <h3>Detalhes da Cotação</h3>
            <p><strong>Número:</strong> ${rfq.rfq_number}</p>
            <p><strong>Título:</strong> ${rfq.title}</p>
            <p><strong>Prazo de Resposta:</strong> ${new Date(rfq.deadline).toLocaleDateString('pt-BR')}</p>
            <p><strong>Observações:</strong> ${rfq.notes || 'Nenhuma'}</p>
          </div>
          
          <h3>Itens Solicitados</h3>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <thead>
              <tr style="background: #e5e7eb;">
                <th style="border: 1px solid #d1d5db; padding: 12px; text-align: left;">Descrição</th>
                <th style="border: 1px solid #d1d5db; padding: 12px; text-align: left;">Quantidade</th>
                <th style="border: 1px solid #d1d5db; padding: 12px; text-align: left;">Unidade</th>
                <th style="border: 1px solid #d1d5db; padding: 12px; text-align: left;">Especificações</th>
              </tr>
            </thead>
            <tbody>
              ${itemsList}
            </tbody>
          </table>
          
          <div style="background: #fef3c7; padding: 15px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #f59e0b;">
            <h4 style="margin: 0 0 10px 0;">Instruções para Resposta</h4>
            <p style="margin: 0;">Por favor, envie sua cotação incluindo:</p>
            <ul style="margin: 10px 0;">
              <li>Preços unitários e totais</li>
              <li>Prazo de entrega</li>
              <li>Condições de pagamento</li>
              <li>Validade da proposta</li>
              <li>Certificações aplicáveis</li>
            </ul>
          </div>
          
          <p>Agradecemos sua atenção e aguardamos sua resposta até <strong>${new Date(rfq.deadline).toLocaleDateString('pt-BR')}</strong>.</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p>Atenciosamente,</p>
            <p><strong>Equipe de Procurement</strong><br>
            Sistema de Fornecedores</p>
          </div>
        </div>
      </body>
    </html>
  `
  
  return { subject, body }
}