export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Array<{
    title: string;
    url: string;
    source: string;
  }>;
  timestamp: Date;
  loading?: boolean;
}

export interface ChatAction {
  id: string;
  type: 'save_response' | 'create_order' | 'add_to_collection' | 'extract_products';
  label: string;
  icon: string;
  description: string;
}

export const CHAT_ACTIONS: ChatAction[] = [
  {
    id: 'save_response',
    type: 'save_response',
    label: 'Salvar Resposta',
    icon: 'ri-bookmark-line',
    description: 'Salvar esta resposta na sua coleção pessoal'
  },
  {
    id: 'create_order',
    type: 'create_order', 
    label: 'Criar Pedido',
    icon: 'ri-shopping-cart-line',
    description: 'Criar um pedido baseado nos produtos mencionados'
  },
  {
    id: 'add_to_collection',
    type: 'add_to_collection',
    label: 'Adicionar à Coleção',
    icon: 'ri-folder-add-line',
    description: 'Adicionar produtos citados a uma coleção existente'
  }
];

export class ChatService {
  private static readonly SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  private static readonly SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  static async createConversation(userId: string, title?: string) {
    try {
      const response = await fetch(`${this.SUPABASE_URL}/rest/v1/chat_conversations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.SUPABASE_KEY}`,
          'apikey': this.SUPABASE_KEY!
        },
        body: JSON.stringify({
          user_id: userId,
          title: title || `Conversa ${new Date().toLocaleString()}`
        })
      });

      if (!response.ok) throw new Error('Erro ao criar conversa');
      
      const data = await response.json();
      return data[0];
    } catch (error) {
      console.error('Erro ao criar conversa:', error);
      return null;
    }
  }

  static async saveMessage(conversationId: string, role: string, content: string, sources?: any[], metadata?: any) {
    try {
      const response = await fetch(`${this.SUPABASE_URL}/rest/v1/chat_messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.SUPABASE_KEY}`,
          'apikey': this.SUPABASE_KEY!
        },
        body: JSON.stringify({
          conversation_id: conversationId,
          role,
          content,
          sources: sources || null,
          metadata: metadata || null
        })
      });

      if (!response.ok) throw new Error('Erro ao salvar mensagem');
      
      const data = await response.json();
      return data[0];
    } catch (error) {
      console.error('Erro ao salvar mensagem:', error);
      return null;
    }
  }

  static async getConversationHistory(conversationId: string) {
    try {
      const response = await fetch(`${this.SUPABASE_URL}/rest/v1/chat_messages?conversation_id=eq.${conversationId}&order=created_at.asc`, {
        headers: {
          'Authorization': `Bearer ${this.SUPABASE_KEY}`,
          'apikey': this.SUPABASE_KEY!
        }
      });

      if (!response.ok) throw new Error('Erro ao buscar histórico');
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar histórico:', error);
      return [];
    }
  }

  static async executeAction(action: string, messageId: string, data: any) {
    try {
      const response = await fetch(`${this.SUPABASE_URL}/functions/v1/chat-actions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.SUPABASE_KEY}`
        },
        body: JSON.stringify({
          action,
          message_id: messageId,
          data
        })
      });

      if (!response.ok) throw new Error('Erro na ação');
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao executar ação:', error);
      throw error;
    }
  }

  static async searchKnowledge(query: string, embedding: number[], conversationId: string) {
    try {
      const response = await fetch(`${this.SUPABASE_URL}/functions/v1/chat-rag-search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.SUPABASE_KEY}`
        },
        body: JSON.stringify({
          query,
          embedding,
          conversation_id: conversationId
        })
      });

      if (!response.ok) throw new Error('Erro na busca RAG');
      
      return await response.json();
    } catch (error) {
      console.error('Erro na busca de conhecimento:', error);
      return { context: [], sources: [], chunks_count: 0 };
    }
  }
}

export const IMPORT_PROMPTS = [
  "Como funciona o processo de importação no Brasil?",
  "Quais documentos preciso para importar?", 
  "Como calcular os impostos de importação?",
  "O que é RADAR e como obter?",
  "Como classificar produtos no NCM?",
  "Quais são os prazos médios de importação?",
  "O que são regimes aduaneiros especiais?",
  "Como funciona o despacho aduaneiro?",
  "Preciso de licença para importar eletrônicos?",
  "Como funciona o Siscomex?"
];

export const extractProductMentions = (content: string) => {
  const products = [];
  const patterns = [
    { regex: /smartphone|celular|telefone móvel/gi, type: 'Smartphone/Celular', ncm: '8517.12.31' },
    { regex: /notebook|laptop|computador portátil/gi, type: 'Notebook/Laptop', ncm: '8471.30.12' },
    { regex: /fone|headphone|earphone|fones de ouvido/gi, type: 'Fone de Ouvido', ncm: '8518.30.00' },
    { regex: /tv|televisão|televisor|smart tv/gi, type: 'TV/Monitor', ncm: '8528.72.10' },
    { regex: /relógio|smartwatch|watch/gi, type: 'Relógio/Smartwatch', ncm: '9102.12.00' },
    { regex: /camiseta|t-shirt|blusa|roupa/gi, type: 'Vestuário', ncm: '6109.10.00' },
    { regex: /brinquedo|boneco|jogo infantil/gi, type: 'Brinquedos', ncm: '9503.00.21' },
    { regex: /mala|bagagem|mochila/gi, type: 'Bagagem', ncm: '4202.12.00' },
    { regex: /perfume|cosmético|maquiagem/gi, type: 'Cosméticos', ncm: '3304.10.00' }
  ];

  patterns.forEach(pattern => {
    if (pattern.regex.test(content)) {
      products.push({
        type: pattern.type,
        ncm: pattern.ncm,
        confidence: 0.8,
        mentions: (content.match(pattern.regex) || []).length
      });
    }
  });

  return products;
};

export const formatChatResponse = (content: string) => {
  // Formatar markdown básico para exibição
  return content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>');
};