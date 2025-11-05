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

    const { 
      action, 
      emailData, 
      whatsappData, 
      templateData,
      recipientId,
      messageId,
      rfqId 
    } = await req.json()

    switch (action) {
      case 'send_email':
        const emailResult = await sendEmail(emailData)
        
        // Salvar log da comunicação
        await supabaseClient
          .from('communication_logs')
          .insert({
            user_id: user.id,
            type: 'email',
            recipient_id: recipientId,
            subject: emailData.subject,
            content: emailData.content,
            status: emailResult.success ? 'sent' : 'failed',
            external_id: emailResult.messageId
          })

        return new Response(JSON.stringify({ 
          success: emailResult.success, 
          message: emailResult.message,
          messageId: emailResult.messageId
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'send_whatsapp':
        const whatsappResult = await sendWhatsApp(whatsappData)
        
        await supabaseClient
          .from('communication_logs')
          .insert({
            user_id: user.id,
            type: 'whatsapp',
            recipient_id: recipientId,
            content: whatsappData.message,
            status: whatsappResult.success ? 'sent' : 'failed',
            external_id: whatsappResult.messageId
          })

        return new Response(JSON.stringify({ 
          success: whatsappResult.success, 
          message: whatsappResult.message,
          messageId: whatsappResult.messageId
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'send_rfq_bulk':
        const bulkResults = await sendBulkRFQ(supabaseClient, user.id, rfqId, templateData)
        
        return new Response(JSON.stringify({ 
          success: true,
          results: bulkResults,
          message: `${bulkResults.sent} RFQs enviadas com sucesso, ${bulkResults.failed} falharam`
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'get_communication_history':
        const { data: history, error: historyError } = await supabaseClient
          .from('communication_logs')
          .select(`
            *,
            suppliers!recipient_id(company_name, contact_email, contact_phone)
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(50)
        
        if (historyError) throw historyError

        return new Response(JSON.stringify({ 
          success: true, 
          history: history || []
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'get_email_templates':
        const templates = getEmailTemplates()
        
        return new Response(JSON.stringify({ 
          success: true, 
          templates 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'track_email_status':
        const status = await trackEmailStatus(messageId)
        
        // Atualizar status no banco
        await supabaseClient
          .from('communication_logs')
          .update({ status: status.status, updated_at: new Date().toISOString() })
          .eq('external_id', messageId)
          .eq('user_id', user.id)

        return new Response(JSON.stringify({ 
          success: true, 
          status: status
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      case 'schedule_follow_up':
        const { error: scheduleError } = await supabaseClient
          .from('scheduled_communications')
          .insert({
            user_id: user.id,
            recipient_id: recipientId,
            type: templateData.type,
            scheduled_for: templateData.scheduledFor,
            template_data: templateData.content,
            status: 'pending'
          })
        
        if (scheduleError) throw scheduleError

        return new Response(JSON.stringify({ 
          success: true, 
          message: 'Follow-up agendado com sucesso'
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

async function sendEmail(emailData: any) {
  try {
    // Simulação de envio de email - integrar com serviço real (SendGrid, AWS SES, etc.)
    const response = await fetch('https://api.emailservice.com/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('EMAIL_API_KEY')}`
      },
      body: JSON.stringify({
        to: emailData.to,
        subject: emailData.subject,
        html: emailData.content,
        from: emailData.from || 'noreply@seuplataforma.com'
      })
    })

    if (response.ok) {
      const result = await response.json()
      return {
        success: true,
        message: 'Email enviado com sucesso',
        messageId: result.messageId || generateMessageId()
      }
    } else {
      throw new Error('Falha no envio do email')
    }
  } catch (error) {
    return {
      success: false,
      message: `Erro ao enviar email: ${error.message}`,
      messageId: null
    }
  }
}

async function sendWhatsApp(whatsappData: any) {
  try {
    // Simulação de envio WhatsApp - integrar com WhatsApp Business API
    const response = await fetch('https://graph.facebook.com/v18.0/YOUR_PHONE_NUMBER_ID/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('WHATSAPP_ACCESS_TOKEN')}`
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: whatsappData.to,
        type: 'text',
        text: { body: whatsappData.message }
      })
    })

    if (response.ok) {
      const result = await response.json()
      return {
        success: true,
        message: 'WhatsApp enviado com sucesso',
        messageId: result.messages[0].id
      }
    } else {
      throw new Error('Falha no envio do WhatsApp')
    }
  } catch (error) {
    return {
      success: false,
      message: `Erro ao enviar WhatsApp: ${error.message}`,
      messageId: null
    }
  }
}

async function sendBulkRFQ(supabaseClient: any, userId: string, rfqId: string, templateData: any) {
  try {
    // Buscar fornecedores selecionados para o RFQ
    const { data: rfqSuppliers, error } = await supabaseClient
      .from('rfq_suppliers')
      .select(`
        supplier_id,
        suppliers!inner(company_name, contact_email, contact_phone)
      `)
      .eq('rfq_id', rfqId)

    if (error) throw error

    let sent = 0
    let failed = 0

    for (const rfqSupplier of rfqSuppliers) {
      try {
        const emailContent = generateRFQEmail(templateData, rfqSupplier.suppliers)
        
        const emailResult = await sendEmail({
          to: rfqSupplier.suppliers.contact_email,
          subject: `RFQ - ${templateData.title}`,
          content: emailContent
        })

        if (emailResult.success) {
          sent++
          
          // Atualizar status no banco
          await supabaseClient
            .from('rfq_suppliers')
            .update({ 
              status: 'sent',
              sent_at: new Date().toISOString()
            })
            .eq('rfq_id', rfqId)
            .eq('supplier_id', rfqSupplier.supplier_id)
        } else {
          failed++
        }
      } catch (error) {
        failed++
        console.error(`Erro ao enviar para ${rfqSupplier.suppliers.company_name}:`, error)
      }
    }

    return { sent, failed, total: rfqSuppliers.length }
  } catch (error) {
    throw new Error(`Erro no envio em massa: ${error.message}`)
  }
}

function generateRFQEmail(templateData: any, supplier: any): string {
  return `
    <html>
      <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px;">
          <h2 style="color: #2563eb;">Solicitação de Cotação - RFQ</h2>
          
          <p>Prezado(a) <strong>${supplier.company_name}</strong>,</p>
          
          <p>Esperamos que estejam bem. Gostaríamos de solicitar uma cotação para os seguintes itens:</p>
          
          <div style="background: white; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h3>Detalhes da Solicitação:</h3>
            <p><strong>Título:</strong> ${templateData.title}</p>
            <p><strong>Descrição:</strong> ${templateData.description}</p>
            <p><strong>Quantidade:</strong> ${templateData.quantity}</p>
            <p><strong>Prazo de Entrega:</strong> ${templateData.deadline}</p>
          </div>
          
          <p>Por favor, nos enviem:</p>
          <ul>
            <li>Preço unitário e total</li>
            <li>Prazo de entrega</li>
            <li>Condições de pagamento</li>
            <li>Certificados e especificações técnicas</li>
            <li>Prazo de validade da proposta</li>
          </ul>
          
          <p>Agradecemos pela atenção e aguardamos retorno.</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p>Atenciosamente,<br>
            <strong>Equipe de Procurement</strong></p>
          </div>
        </div>
      </body>
    </html>
  `
}

function getEmailTemplates() {
  return [
    {
      id: 'rfq_request',
      name: 'Solicitação de RFQ',
      subject: 'RFQ - {{product_name}}',
      template: 'Prezado fornecedor, gostaríamos de solicitar uma cotação para {{product_name}}...'
    },
    {
      id: 'follow_up',
      name: 'Follow-up RFQ',
      subject: 'Follow-up - RFQ {{rfq_number}}',
      template: 'Prezado {{supplier_name}}, gostaria de acompanhar o status da nossa solicitação...'
    },
    {
      id: 'negotiation',
      name: 'Negociação de Preços',
      subject: 'Negociação - {{product_name}}',
      template: 'Prezado fornecedor, recebemos sua proposta e gostaríamos de discutir...'
    }
  ]
}

async function trackEmailStatus(messageId: string) {
  try {
    // Integração com serviço de rastreamento de email
    const response = await fetch(`https://api.emailservice.com/track/${messageId}`, {
      headers: {
        'Authorization': `Bearer ${Deno.env.get('EMAIL_API_KEY')}`
      }
    })

    if (response.ok) {
      const result = await response.json()
      return {
        status: result.status,
        delivered: result.delivered,
        opened: result.opened,
        clicked: result.clicked
      }
    }
  } catch (error) {
    console.error('Erro ao rastrear email:', error)
  }

  return { status: 'unknown' }
}

function generateMessageId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}