import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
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
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    const { action, message_id, data } = await req.json()

    if (!action || !message_id) {
      return new Response(
        JSON.stringify({ error: 'Action e message_id são obrigatórios' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    let result = null

    switch (action) {
      case 'save_response':
        // Salvar resposta na coleção do usuário
        const { data: collection, error: collectionError } = await supabase
          .from('collections')
          .insert({
            user_id: data.user_id,
            name: data.title || 'Resposta do Chat IA',
            description: data.content,
            type: 'chat_response'
          })
          .select()
          .single()

        if (collectionError) throw collectionError
        result = { collection_id: collection.id, message: 'Resposta salva na coleção' }
        break

      case 'create_order':
        // Criar pedido baseado na resposta
        const { data: order, error: orderError } = await supabase
          .from('orders')
          .insert({
            user_id: data.user_id,
            title: data.title || 'Pedido do Chat IA',
            description: data.content,
            status: 'draft',
            type: 'chat_generated'
          })
          .select()
          .single()

        if (orderError) throw orderError
        result = { order_id: order.id, message: 'Pedido criado com sucesso' }
        break

      case 'add_to_collection':
        // Adicionar itens à coleção existente
        if (data.products && data.products.length > 0) {
          const items = data.products.map(product => ({
            collection_id: data.collection_id,
            product_id: product.id,
            notes: product.notes || 'Adicionado via Chat IA'
          }))

          const { error: itemsError } = await supabase
            .from('collection_items')
            .insert(items)

          if (itemsError) throw itemsError
          result = { 
            items_added: items.length, 
            message: `${items.length} produto(s) adicionado(s) à coleção` 
          }
        }
        break

      case 'extract_products':
        // Extrair produtos mencionados na resposta
        const productMentions = extractProductMentions(data.content)
        result = { products: productMentions, message: 'Produtos extraídos da resposta' }
        break

      default:
        throw new Error(`Ação não reconhecida: ${action}`)
    }

    // Registrar a ação executada
    await supabase
      .from('chat_actions')
      .insert({
        message_id,
        action_type: action,
        action_data: data,
        result: result,
        executed_at: new Date().toISOString()
      })

    return new Response(
      JSON.stringify({ success: true, result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Erro na ação do chat:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

function extractProductMentions(content: string) {
  // Extrair menções de produtos comuns na resposta
  const products = []
  const patterns = [
    /smartphone|celular|telefone/gi,
    /notebook|laptop|computador/gi,
    /fone|headphone|earphone/gi,
    /tv|televisão|monitor/gi,
    /relógio|smartwatch/gi,
    /camiseta|roupa|vestuário/gi,
    /brinquedo|boneco|jogo/gi
  ]

  const productTypes = [
    'Smartphone/Celular',
    'Notebook/Laptop', 
    'Fone de Ouvido',
    'TV/Monitor',
    'Relógio/Smartwatch',
    'Vestuário',
    'Brinquedos'
  ]

  patterns.forEach((pattern, index) => {
    if (pattern.test(content)) {
      products.push({
        type: productTypes[index],
        pattern: pattern.source,
        suggested_ncm: getSuggestedNCM(productTypes[index])
      })
    }
  })

  return products
}

function getSuggestedNCM(productType: string) {
  const ncmMap = {
    'Smartphone/Celular': '8517.12.31',
    'Notebook/Laptop': '8471.30.12',
    'Fone de Ouvido': '8518.30.00',
    'TV/Monitor': '8528.72.10',
    'Relógio/Smartwatch': '9102.12.00',
    'Vestuário': '6109.10.00',
    'Brinquedos': '9503.00.21'
  }
  return ncmMap[productType] || null
}