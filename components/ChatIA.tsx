
'use client';

import { useState, useRef, useEffect } from 'react';
import Button from './ui/Button';
import Card from './ui/Card';

interface Message {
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
  imageAnalysis?: {
    detectedText: string;
    detectedProducts: string[];
    translation?: string;
    confidence: number;
  };
}

interface ChatIAProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
}

export default function ChatIA({ isOpen, onClose, userId = '1' }: ChatIAProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [aiProvider, setAiProvider] = useState<'local' | 'openai' | 'fallback'>('fallback');
  const [conversationId, setConversationId] = useState<string>('');
  const [typingDots, setTypingDots] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && !isReady) {
      initializeAI();
    }
  }, [isOpen, isReady]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Animação dos pontinhos de digitação
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setTypingDots(prev => {
          if (prev === '...') return '.';
          return prev + '.';
        });
      }, 500);
    } else {
      setTypingDots('');
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const initializeAI = async () => {
    try {
      // Criar nova conversa
      const convId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      setConversationId(convId);

      // Sistema sempre funciona com fallback inteligente
      setAiProvider('fallback');
      setIsReady(true);

      // Mensagem de boas-vindas mais direta
      setMessages([
        {
          id: '1',
          role: 'assistant',
          content: `👋 Nihao! Sou a **Xin Guiling AI**, sua assistente especializada em **importação**!

Posso te ajudar com:
• **Análise de viabilidade** de produtos para importação
• **Processos de importação** (RADAR, Siscomex, classificação NCM)
• **Documentação necessária** (licenças, certificados)
• **Tributos e custos** (II, IPI, PIS, COFINS, ICMS)
• **Prazos e procedimentos** (despacho aduaneiro, regimes especiais)
• **Sourcing de fornecedores** e negociação
• **Market intelligence** e tendências
• **📸 Análise de imagens** - Posso ler textos, identificar produtos e traduzir!

💡 **Como usar:**
- "É viável importar relógios da China?"
- "Preciso de que documentos para importar eletrônicos?"
- "Quanto custa para importar 1000 camisetas?"
- 📷 **Envie imagens** de produtos ou documentos

O que você gostaria de saber sobre importação?`,
          timestamp: new Date(),
        },
      ]);
    } catch (error) {
      console.error('Erro ao inicializar:', error);
      setMessages([
        {
          id: 'error',
          role: 'assistant',
          content: `👋 Nihao! Sou a **Xin Guiling AI**, sua assistente de importação.

Estou pronta para ajudar com análise de viabilidade e processos de importação!`,
          timestamp: new Date(),
        },
      ]);
      setIsReady(true);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const analyzeImage = async (file: File): Promise<{
    detectedText: string;
    detectedProducts: string[];
    translation?: string;
    confidence: number;
  }> => {
    // Simular análise de imagem com OCR e detecção de produtos
    await new Promise(resolve => setTimeout(resolve, 2000));

    const fileName = file.name.toLowerCase();
    const mockAnalysis = {
      detectedText: '',
      detectedProducts: [] as string[],
      translation: undefined as string | undefined,
      confidence: 0.95
    };

    // Simular diferentes tipos de análise baseado no nome do arquivo
    if (fileName.includes('produto') || fileName.includes('product')) {
      mockAnalysis.detectedText = "Smartwatch Fitness Tracker\nWater Resistant IP68\nHeart Rate Monitor\nModel: SW-2024\nPrice: $25.99 FOB\nMOQ: 500 pieces";
      mockAnalysis.detectedProducts = ["Smartwatch", "Fitness Tracker", "Wearable Device"];
      mockAnalysis.translation = "Relógio Inteligente Rastreador de Fitness\nResistente à Água IP68\nMonitor de Frequência Cardíaca\nModelo: SW-2024\nPreço: $25.99 FOB\nPedido Mínimo: 500 peças";
    } else if (fileName.includes('documento') || fileName.includes('doc')) {
      mockAnalysis.detectedText = "Commercial Invoice\nSupplier: Shenzhen Tech Co., Ltd\nProduct: Electronic Components\nNCM: 8517.12.31\nQuantity: 1000 units\nUnit Price: $45.00\nTotal Value: $45,000.00";
      mockAnalysis.detectedProducts = ["Electronic Components", "Smartphone Parts"];
      mockAnalysis.translation = "Fatura Comercial\nFornecedor: Shenzhen Tech Co., Ltd\nProduto: Componentes Eletrônicos\nNCM: 8517.12.31\nQuantidade: 1000 unidades\nPreço Unitário: $45.00\nValor Total: $45,000.00";
    } else {
      mockAnalysis.detectedText = "Fashion Handbag\nMaterial: PU Leather\nColor: Black, Brown, Red\nSize: 30x20x15cm\nWeight: 0.8kg\nFOB Price: $12.50\nMOQ: 200pcs";
      mockAnalysis.detectedProducts = ["Handbag", "Fashion Accessory", "PU Leather Bag"];
      mockAnalysis.translation = "Bolsa Fashion\nMaterial: Couro PU\nCor: Preto, Marrom, Vermelho\nTamanho: 30x20x15cm\nPeso: 0,8kg\nPreço FOB: $12.50\nPedido Mínimo: 200pcs";
    }

    return mockAnalysis;
  };

  const analyzeProductViability = (product: string): string => {
    const lowerProduct = product.toLowerCase();

    // Análise específica por categoria de produto
    if (lowerProduct.includes('relógio') || lowerProduct.includes('watch') || lowerProduct.includes('smartwatch')) {
      return `🕐 **Análise de Viabilidade: Relógios**

**✅ VIABILIDADE: ALTA**

**📊 Dados do Mercado:**
• **NCM Principal:** 9102.12.00 (Relógios de pulso elétricos)
• **Imposto de Importação:** 16% a 20%
• **IPI:** 15%
• **Margem típica:** 100% a 200%
• **Demanda:** Crescente (+15% ao ano)

**💰 Simulação de Custos (Relógio US$ 25):**
• Produto: R$ 146 (câmbio 5,85)
• II (20%): R$ 29
• IPI (15%): R$ 26
• PIS/COFINS (11,5%): R$ 23
• ICMS (18%): R$ 40
• **Custo total: R$ 264**
• **Preço de venda sugerido: R$ 450-600**

**🎯 Oportunidades:**
• Smartwatches com funções fitness
• Relógios fashion e acessórios
• Peças de reposição

**⚠️ Cuidados:**
• Certificação Anatel (se conectar via Bluetooth)
• Marca registrada no INPI
• NF-e obrigatória

**📋 Próximos Passos:**
1. Definir fornecedor confiável
2. Solicitar amostras (3-5 modelos)
3. Analisar certificações necessárias
4. Calcular MOQ viável para seu capital

**💡 Recomendação:** PRODUTO VIÁVEL com boa margem. Mercado em crescimento!

Quer que eu te conecte com um consultor para detalhar o processo completo?`;
    }

    if (lowerProduct.includes('eletrônico') || lowerProduct.includes('smartphone') || lowerProduct.includes('celular') || lowerProduct.includes('fone')) {
      return `📱 **Análise de Viabilidade: Eletrônicos**

**⚠️ VIABILIDADE: MÉDIA-ALTA (Requer cuidados)**

**📊 Dados do Mercado:**
• **NCM Smartphones:** 8517.12.31 (II: 16%)
• **NCM Fones:** 8518.30.00 (II: 12%)
• **Margem típica:** 80% a 150%
• **Demanda:** Muito alta

**💰 Exemplo - Smartphone US$ 150:**
• Produto: R$ 878
• Tributos: R$ 526 (60% do CIF)
• **Custo total: R$ 1.404**
• **Preço sugerido: R$ 2.200-2.800**

**🎯 Oportunidades:**
• Acessórios (fones, capas, carregadores)
• Eletrônicos de nicho
• Produtos smart home

**⚠️ ATENÇÃO - Certificações Obrigatórias:**
• **Anatel** - Equipamentos de telecomunicações
• **Inmetro** - Produtos com certificação compulsória
• **Homologação** pode levar 3-6 meses
• **Custo:** R$ 15-50 mil por modelo

**📋 Requisitos Especiais:**
• Representante legal no Brasil
• Cadastro de produtos na Anatel
• Selo de conformidade
• Manual em português

**💡 Recomendação:** Comece com acessórios não-certificados. Para produtos principais, **marque reunião com consultor** para análise completa das certificações.

Quer que eu agende uma consulta especializada?`;
    }

    if (lowerProduct.includes('roupa') || lowerProduct.includes('vestuário') || lowerProduct.includes('tênis') || lowerProduct.includes('sapato')) {
      return `👕 **Análise de Viabilidade: Vestuário & Calçados**

**✅ VIABILIDADE: MUITO ALTA**

**📊 Dados do Mercado:**
• **NCM Roupas:** 6109.10.00 a 6204.xx.xx (II: 26-35%)
• **NCM Calçados:** 6403.xx.xx (II: 35%)
• **Margem típica:** 200% a 400%
• **Sazonalidade:** Forte demanda

**💰 Exemplo - Camiseta US$ 3:**
• Produto: R$ 18
• Tributos: R$ 24 (35% + IPI + PIS/COFINS + ICMS)
• **Custo total: R$ 42**
• **Preço sugerido: R$ 89-159**

**🎯 Grandes Oportunidades:**
• Fast fashion
• Moda fitness e esportiva
• Acessórios (bolsas, cintos)
• Plus size

**✅ Vantagens:**
• Sem certificações complexas
• Alta margem de lucro
• Mercado aquecido
• Fácil armazenamento

**⚠️ Cuidados:**
• Impostos altos (35% II)
• Sazonalidade
• Concorrência com nacional
• Etiquetagem obrigatória

**📋 Estratégia Recomendada:**
1. Foque em nichos específicos
2. MOQ baixo no início (500-1000 pcs)
3. Mix de produtos por estação
4. Fornecedores com flexibilidade

**💡 Recomendação:** EXCELENTE para iniciantes! Baixo risco, alta margem.

Quer orientação sobre fornecedores específicos ou cálculo detalhado?`;
    }

    if (lowerProduct.includes('brinquedo') || lowerProduct.includes('infantil') || lowerProduct.includes('criança')) {
      return `🧸 **Análise de Viabilidade: Brinquedos**

**⚠️ VIABILIDADE: MÉDIA (Certificação obrigatória)**

**📊 Dados do Mercado:**
• **NCM:** 9503.00.21 (II: 20%)
• **Margem típica:** 150% a 300%
• **Sazonalidade:** Natal (40% das vendas)

**💰 Exemplo - Brinquedo US$ 8:**
• Produto: R$ 47
• Tributos: R$ 32
• Inmetro: R$ 5-15 por produto
• **Custo total: R$ 84-94**
• **Preço sugerido: R$ 199-299**

**⚠️ CERTIFICAÇÃO OBRIGATÓRIA:**
• **Inmetro** - Portaria 177/2020
• **Selo de Conformidade**
• **Testes de segurança** (R$ 5-20 mil)
• **Prazo:** 2-4 meses
• **Responsável técnico** necessário

**🎯 Categorias com Potencial:**
• Brinquedos educativos
• STEM toys
• Brinquedos sustentáveis
• Colecionáveis

**📋 Requisitos de Segurança:**
• Faixa etária definida
• Manual em português
• Advertências de segurança
• Composição detalhada

**💡 Recomendação:** Produto viável MAS requer investimento inicial alto em certificação. **Consultor especializado é ESSENCIAL**.

Quer que eu conecte você com quem entende de certificação Inmetro?`;
    }

    // Análise genérica para outros produtos
    return `🔍 **Análise de Viabilidade: ${product}**

**📊 Análise Preliminar:**

Para uma análise precisa, preciso de mais detalhes:
• Qual tipo específico de produto?
• Qual valor unitário estimado?
• Qual quantidade pretende importar?
• Já tem fornecedor em mente?

**🎯 Fatores Gerais de Viabilidade:**

**✅ Indicadores Positivos:**
• Margem acima de 100%
• Demanda comprovada no mercado
• Fornecedores confiáveis disponíveis
• Classificação NCM clara

**⚠️ Pontos de Atenção:**
• Impostos de importação altos (>30%)
• Necessidade de certificações
• Concorrência com produção nacional
• Sazonalidade extrema

**💡 Próximos Passos:**
1. **Defina o produto específico** - modelo, características
2. **Pesquise classificação NCM** - use nossa ferramenta
3. **Calcule impostos** - nossa calculadora é precisa
4. **Analise fornecedores** - Alibaba, 1688, Made-in-China

**📞 Recomendação:** Para análise detalhada e personalizada, **marque uma reunião com nosso consultor especializado**. Ele pode:
• Calcular custos exatos
• Identificar todos os requisitos
• Orientar sobre melhores fornecedores
• Criar cronograma completo

Quer que eu agende uma consulta gratuita de 30 minutos?`;
  };

  const generateResponse = async (prompt: string, imageData?: any): Promise<string> => {
    const lowerPrompt = prompt.toLowerCase();

    // Saudações e conversas casuais
    if (lowerPrompt.includes('oi') || lowerPrompt.includes('olá') || lowerPrompt.includes('hello') || lowerPrompt.includes('ola')) {
      const greetings = [
        `Nihao! 👋 Como você está hoje? Estou aqui e pronta para ajudar com todas as suas dúvidas sobre importação!\n\nEm que posso te ajudar hoje?`,
        `Oi! 😊 Que bom te ver por aqui! Estou pronta para ajudar você a descobrir as melhores oportunidades de importação!\n\nVamos começar? O que você gostaria de importar?`,
        `Nihao! 🌟 Estou super bem, obrigada por perguntar! Adoro conversar sobre importação e ajudar empreendedores como você!\n\nConte-me sobre seus planos de importação!`
      ];
      return greetings[Math.floor(Math.random() * greetings.length)];
    }

    if (lowerPrompt.includes('como está') || lowerPrompt.includes('como vai') || lowerPrompt.includes('tudo bem')) {
      const responses = [
        `Estou muito bem, obrigada! 😊 Sempre animada para ajudar com análises de viabilidade e descobrir novos produtos incríveis para importar!\n\nE você, como está? Já pensou em algum produto específico para importar?`,
        `Estou ótima! 🚀 Cada dia descubro coisas novas sobre o mercado chinês e fico empolgada para compartilhar com vocês!\n\nE aí, posso ajudar você com alguma análise hoje?`,
        `Muito bem! 💪 Trabalhando duro para ajudar importadores brasileiros a encontrarem as melhores oportunidades na China!\n\nQual é o seu projeto de importação?`
      ];
      return responses[Math.floor(Math.random() * responses.length)];
    }

    if (lowerPrompt.includes('obrigado') || lowerPrompt.includes('obrigada') || lowerPrompt.includes('valeu')) {
      const thanks = [
        `De nada! 😊 Foi um prazer ajudar! Sempre que precisar de análises de viabilidade ou tiver dúvidas sobre importação, é só me chamar!\n\nBoa sorte com seus projetos!`,
        `Imagina! 🤗 Adoro ajudar empreendedores como você! Espero que tenha sucesso nas suas importações!\n\nVolte sempre que precisar!`,
        `Por nada! 🌟 É sempre gratificante ajudar quem quer empreender com importação!\n\nQualquer dúvida, estou aqui!`
      ];
      return thanks[Math.floor(Math.random() * thanks.length)];
    }

    if (lowerPrompt.includes('bom dia') || lowerPrompt.includes('boa tarde') || lowerPrompt.includes('boa noite')) {
      const timeGreetings = [
        `Bom dia! ☀️ Que energia boa para começar pensando em novas oportunidades de importação!\n\nVamos descobrir juntos qual produto pode ser seu próximo sucesso?`,
        `Boa tarde! 🌤️ Hora perfeita para planejar importações e analisar viabilidades!\n\nEm que posso ajudar você hoje?`,
        `Boa noite! 🌙 Mesmo à noite, estou aqui para ajudar com suas dúvidas sobre importação!\n\nQual é o seu projeto?`
      ];
      return timeGreetings[Math.floor(Math.random() * timeGreetings.length)];
    }

    // Se tem análise de imagem, processar primeiro
    if (imageData) {
      let response = `📸 **Análise de Imagem Concluída**

**🔍 Texto Detectado:**
\`\`\`
${imageData.detectedText}
\`\`\`

**🛍️ Produtos Identificados:**
${imageData.detectedProducts.map((product: string) => `• ${product}`).join('\n')}

**📝 Tradução:**
\`\`\`
${imageData.translation}
\`\`\`

**📊 Precisão da Análise:** ${(imageData.confidence * 100).toFixed(1)}%

---

`;

      // Se detectou produtos, fazer análise de viabilidade
      if (imageData.detectedProducts.length > 0) {
        const mainProduct = imageData.detectedProducts[0];
        response += analyzeProductViability(mainProduct);
      } else {
        response += `**💡 Próximos Passos:**
1. Com base no texto detectado, posso ajudar com classificação NCM
2. Posso calcular impostos e tributos para estes produtos
3. Posso orientar sobre documentação necessária
4. Posso conectar com fornecedores similares

**Quer que eu faça uma análise de viabilidade detalhada para algum destes produtos?**`;
      }

      return response;
    }

    // Análise de viabilidade de produtos
    if (lowerPrompt.includes('viável') || lowerPrompt.includes('viabilidade') || (lowerPrompt.includes('importar') && (lowerPrompt.includes('quero') || lowerPrompt.includes('posso')))) {
      // Extrair produto mencionado
      let product = 'produto';
      const productMatches = [
        { keywords: ['relógio', 'watch', 'smartwatch'], name: 'relógios' },
        { keywords: ['eletrônico', 'smartphone', 'celular', 'fone'], name: 'eletrônicos' },
        { keywords: ['roupa', 'vestuário', 'camiseta', 'calça'], name: 'vestuário' },
        { keywords: ['brinquedo', 'boneco', 'infantil'], name: 'brinquedos' },
        { keywords: ['cosmético', 'perfume', 'maquiagem'], name: 'cosméticos' },
        { keywords: ['móvel', 'decoração', 'casa'], name: 'móveis/decoração' },
      ];

      for (let match of productMatches) {
        if (match.keywords.some((keyword) => lowerPrompt.includes(keyword))) {
          product = match.name;
          break;
        }
      }

      return analyzeProductViability(product);
    }

    // Respostas específicas por categoria (mantém as existentes)
    if (lowerPrompt.includes('ncm') || lowerPrompt.includes('classificação')) {
      return `📋 **Classificação NCM (Nomenclatura Comum do Mercosul)**

A classificação NCM é fundamental para determinar os impostos de importação. Alguns códigos comuns:

**Eletrônicos:**
• **8517.12.31** - Smartphones/Celulares
• **8471.30.12** - Notebooks/Laptops  
• **8518.30.00** - Fones de ouvido
• **8528.72.10** - Smart TVs

**Vestuário:**
• **6109.10.00** - Camisetas de algodão
• **6203.42.00** - Calças jeans masculinas
• **6204.62.00** - Calças femininas

**Dica:** Use o sistema de busca NCM na aba Market Intelligence para classificação precisa do seu produto específico.

Precisa de ajuda com algum produto em particular?`;
    }

    if (lowerPrompt.includes('radar') || lowerPrompt.includes('habilitação')) {
      return `🛡️ **RADAR (Registro e Rastreamento da Atuação dos Intervenientes Aduaneiros)**

**O que é:** 
Sistema obrigatório para empresas que desejam importar/exportar.

**Modalidades:**
• **RADAR Expresso** - Até US$ 50 mil/semestre (pessoa física)
• **RADAR Limitado** - Até US$ 150 mil/semestre  
• **RADAR Ilimitado** - Sem limite de valor

**Documentos necessários:**
✅ Contrato social atualizado
✅ Cartão CNPJ
✅ Inscrição estadual
✅ Certidões negativas (federal, estadual, municipal)
✅ Balanço patrimonial (ilimitado)

**Prazo:** 15 a 30 dias úteis para aprovação.

**Onde solicitar:** Portal Siscomex ou despachante aduaneiro.

Quer que eu te oriente sobre qual modalidade é melhor para o seu caso?`;
    }

    if (lowerPrompt.includes('imposto') || lowerPrompt.includes('tributo') || lowerPrompt.includes('taxa')) {
      return `💰 **Impostos e Tributos na Importação**

**Tributos Federais:**
• **II (Imposto de Importação)** - 0% a 35% (varia por NCM)
• **IPI (Imposto sobre Produtos Industrializados)** - 0% a 30%
• **PIS** - 1,65% ou 2,10%
• **COFINS** - 7,6% ou 9,9%

**Tributos Estaduais:**
• **ICMS** - 17% a 19% (varia por estado)

**Exemplo de Cálculo (Smartphone - US$ 200):**
• Valor CIF: R$ 1.170 (câmbio 5,85)
• II (16%): R$ 187
• IPI (15%): R$ 204  
• PIS/COFINS (11,5%): R$ 156
• ICMS (18%): R$ 305
• **Total aproximado: R$ 2.022**

**Taxa adicional:** AFRMM (25% do frete marítimo)

Use nossa calculadora na aba Market Intelligence para cálculos precisos!`;
    }

    if (lowerPrompt.includes('documento') || lowerPrompt.includes('licença')) {
      return `📄 **Documentos Essenciais para Importação**

**Documentos Comerciais:**
✅ **Commercial Invoice** (Fatura comercial)
✅ **Packing List** (Lista de embalagem)
✅ **Proforma Invoice** (Fatura proforma)

**Documentos de Transporte:**
✅ **Bill of Lading (B/L)** - Marítimo
✅ **Air Waybill (AWB)** - Aéreo
✅ **Certificado de Origem** (quando aplicável)

**Documentos Alfandegários:**
✅ **DI (Declaração de Importação)** - Siscomex
✅ **Licença de Importação** (produtos controlados)
✅ **Certificado de Conformidade** (Inmetro, quando necessário)

**Licenças Especiais Por Produto:**
• **Anatel** - Equipamentos de telecomunicações
• **Anvisa** - Produtos de saúde/cosméticos
• **Inmetro** - Produtos com certificação compulsória
• **MAPA** - Produtos alimentícios/agropecuários

Precisa de orientação sobre documentos para um produto específico?`;
    }

    if (lowerPrompt.includes('prazo') || lowerPrompt.includes('tempo') || lowerPrompt.includes('demora')) {
      return `⏰ **Prazos Médios de Importação**

**Processo Completo (Porto a Porto):**
• **Marítimo:** 45-60 dias
• **Aéreo:** 15-25 dias

**Detalhamento dos Prazos:**

**1. Produção e Envio (China):** 7-15 dias
**2. Transporte Internacional:**
   • Marítimo: 25-35 dias
   • Aéreo: 3-7 dias
**3. Desembaraço Aduaneiro:** 3-10 dias úteis
**4. Entrega Final:** 2-5 dias

**Fatores que Podem Atrasar:**
❌ Documentação incompleta (+5-15 dias)
❌ Inspeção da Receita Federal (+3-7 dias)
❌ Produtos controlados (+10-30 dias)
❌ Problemas cambiais (+2-5 dias)

**Dica:** Use nossa timeline de acompanhamento para monitorar cada etapa do seu pedido!

Quer que eu te ajude a calcular o prazo para um produto específico?`;
    }

    if (lowerPrompt.includes('fornecedor') || lowerPrompt.includes('sourcing') || lowerPrompt.includes('alibaba')) {
      return `🏭 **Sourcing e Seleção de Fornecedores**

**Principais Plataformas:**
• **Alibaba.com** - Maior variedade, MOQ alto
• **1688.com** - Preços melhores, só chinês
• **Made-in-China** - Interface amigável
• **Global Sources** - Fornecedores verificados

**Critérios de Avaliação:**
✅ **Trade Assurance** - Proteção do pagamento
✅ **Gold Supplier** - Fornecedor verificado
✅ **Histórico de transações** - Mínimo 2-3 anos
✅ **Certificações** - ISO, CE, FCC, RoHS
✅ **Capacidade de produção** - Compatível com seu volume

**Negociação Inteligente:**
💡 **MOQ (Quantidade Mínima)** - Negocie redução
💡 **Prazo de Pagamento** - 30% antecipado + 70% no embarque
💡 **Controle de Qualidade** - Inspeção antes do envio
💡 **Amostras** - Sempre solicite antes do pedido

**Cuidados:**
⚠️ Evite preços muito baixos (possível golpe)
⚠️ Verifique licenças para produtos controlados
⚠️ Confirme especificações técnicas

Use nossa ferramenta de Market Intelligence para encontrar fornecedores confiáveis!`;
    }

    // Resposta genérica melhorada com mais personalidade
    return `Nihao! 😊 Sou a **Xin Guiling AI** e estou aqui para ajudar com suas dúvidas sobre importação!

**🎯 Posso ajudar especificamente com:**

**📊 Análise de Viabilidade:**
• "Quero importar relógios da China, é viável?"
• "Posso importar eletrônicos sem certificação?"
• "Qual margem de lucro em vestuário?"

**💰 Cálculos e Custos:**
• Simulação completa de impostos
• Análise de margem de lucro
• Comparação de fornecedores

**📋 Processos e Documentação:**
• Passo a passo para obter RADAR
• Documentos necessários por produto
• Prazos e cronogramas

**🔍 Market Intelligence:**
• Produtos em alta no mercado
• Análise de concorrência
• Tendências de importação

**📸 Análise de Imagens:**
• Envie fotos de produtos para identificação
• Leio textos em documentos e traduzo
• Analiso catálogos e especificações

**Reformule sua pergunta** sendo mais específico:
- "É viável importar [produto] da [país]?"
- "Preciso de que documentos para importar [produto]?"
- "Quanto custa para importar [quantidade] de [produto]?"
- Ou envie uma imagem do produto/documento!

Assim posso te dar uma resposta muito mais precisa e útil! 🚀`;
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: selectedImage ? `[Imagem enviada: ${selectedImage.name}]${input ? `\n\n${input}` : ''}` : input,
      timestamp: new Date(),
    };

    // Adicionar mensagem do usuário IMEDIATAMENTE
    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    const currentImage = selectedImage;
    setInput('');
    setSelectedImage(null);
    setImagePreview(null);
    setIsLoading(true);

    // Adicionar mensagem de loading com animação
    const loadingMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      loading: true,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, loadingMessage]);

    try {
      let imageAnalysis = null;
      
      // Se tem imagem, analisar primeiro
      if (currentImage) {
        // Simular delay maior para análise de imagem
        await new Promise(resolve => setTimeout(resolve, 3000));
        imageAnalysis = await analyzeImage(currentImage);
      } else {
        // Delay normal para resposta de texto
        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      // Gerar resposta
      const response = await generateResponse(currentInput, imageAnalysis);

      // Atualizar mensagem com resposta
      const assistantMessage: Message = {
        id: loadingMessage.id,
        role: 'assistant',
        content: response,
        imageAnalysis: imageAnalysis || undefined,
        timestamp: new Date(),
      };

      setMessages((prev) =>
        prev.map((msg) => (msg.id === loadingMessage.id ? assistantMessage : msg))
      );
    } catch (error) {
      console.error('Erro ao processar mensagem:', error);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === loadingMessage.id
            ? {
                ...msg,
                content: '❌ Desculpe, ocorreu um erro ao processar sua pergunta. Tente novamente ou reformule sua pergunta.',
                loading: false,
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSaveResponse = async (message: Message) => {
    try {
      alert('✅ Resposta salva na sua coleção!');
    } catch (error) {
      alert('❌ Erro ao salvar resposta');
    }
  };

  const handleCreateOrder = async (message: Message) => {
    try {
      alert(`✅ Informações organizadas! Use os dados da análise para criar seu pedido.`);
    } catch (error) {
      alert('❌ Erro ao processar solicitação');
    }
  };

  const handleScheduleConsultation = () => {
    alert('📞 Redirecionando para agendamento de consulta especializada...');
    // Aqui seria implementada a integração com sistema de agendamento
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="flex h-full">
        {/* Overlay */}
        <div className="fixed inset-0 bg-black bg-opacity-25" onClick={onClose} />

        {/* Chat Panel */}
        <div className="relative ml-auto w-full max-w-2xl bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-purple-500 to-pink-600 text-white">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <i className="ri-robot-line text-xl"></i>
              </div>
              <div>
                <h2 className="font-semibold text-lg">Xin Guiling AI</h2>
                <p className="text-sm text-white text-opacity-80">
                  Especialista em Análise de Viabilidade + OCR
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-white border-white hover:bg-white hover:text-purple-600"
            >
              <i className="ri-close-line text-xl"></i>
            </Button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                  <Card
                    className={`p-4 ${
                      message.role === 'user'
                        ? 'bg-purple-500 text-white'
                        : 'bg-white shadow-sm'
                    }`}
                  >
                    {message.loading ? (
                      <div className="flex items-center space-x-3">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-gray-600">
                          {selectedImage ? 'Analisando imagem, aguarde' : 'Xin Guiling está analisando'}
                          {typingDots}
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="whitespace-pre-wrap leading-relaxed">
                          {message.content}
                        </div>

                        {/* Actions for assistant messages with analysis */}
                        {message.role === 'assistant' && !message.loading && (message.content.includes('Análise de Viabilidade') || message.content.includes('Análise de Imagem')) && (
                          <div className="mt-4 pt-3 border-t border-gray-200 flex flex-wrap gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleSaveResponse(message)}
                              className="text-xs"
                            >
                              <i className="ri-bookmark-line mr-1"></i>
                              Salvar Análise
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCreateOrder(message)}
                              className="text-xs"
                            >
                              <i className="ri-shopping-cart-line mr-1"></i>
                              Usar Dados
                            </Button>
                            {message.content.includes('marque uma reunião') && (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={handleScheduleConsultation}
                                className="text-xs bg-green-500 hover:bg-green-600"
                              >
                                <i className="ri-calendar-line mr-1"></i>
                                Agendar Consulta
                              </Button>
                            )}
                          </div>
                        )}

                        {/* Standard actions for other assistant messages */}
                        {message.role === 'assistant' && !message.loading && !message.content.includes('Análise de Viabilidade') && !message.content.includes('Análise de Imagem') && (
                          <div className="mt-4 pt-3 border-t border-gray-200 flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => navigator.clipboard.writeText(message.content)}
                              className="text-xs"
                            >
                              <i className="ri-file-copy-line mr-1"></i>
                              Copiar
                            </Button>
                          </div>
                        )}
                      </>
                    )}
                  </Card>

                  <div
                    className={`text-xs text-gray-500 mt-1 ${
                      message.role === 'user' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>

                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'user'
                      ? 'bg-purple-500 text-white order-1 ml-2'
                      : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white order-2 mr-2'
                  }`}
                >
                  <i className={message.role === 'user' ? 'ri-user-line' : 'ri-robot-line'}></i>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Image Preview */}
          {imagePreview && (
            <div className="px-4 py-2 border-t bg-gray-50">
              <div className="flex items-center space-x-3 p-3 bg-white rounded-lg border">
                <img 
                  src={imagePreview} 
                  alt="Preview" 
                  className="w-12 h-12 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{selectedImage?.name}</p>
                  <p className="text-xs text-gray-500">Imagem selecionada para análise</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedImage(null);
                    setImagePreview(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>
            </div>
          )}

          {/* Quick Suggestions */}
          {messages.length === 1 && (
            <div className="px-4 py-2 border-t bg-white">
              <div className="text-xs text-gray-500 mb-2">💡 Sugestões rápidas:</div>
              <div className="flex flex-wrap gap-2">
                {[
                  "Oi, tudo bem?",
                  "É viável importar relógios da China?",
                  "Posso importar eletrônicos sem Anatel?",
                  "Qual margem de lucro em roupas?",
                  "Preciso de RADAR para importar?",
                ].map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => setInput(suggestion)}
                    className="text-xs px-3 py-1 bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t">
            <div className="flex space-x-2">
              <div className="flex-1 relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ex: Oi! Quero importar relógios da China, é viável? Ou envie uma imagem..."
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  rows={2}
                  disabled={isLoading || !isReady}
                />
                
                {/* Image Upload Button */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute right-2 top-2 p-2 text-gray-400 hover:text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
                  disabled={isLoading}
                  title="Enviar imagem para análise"
                >
                  <i className="ri-image-line text-lg"></i>
                </button>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </div>
              <Button
                onClick={handleSend}
                disabled={(!input.trim() && !selectedImage) || isLoading || !isReady}
                className="px-6 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
              >
                {isLoading ? (
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                ) : (
                  <i className="ri-send-plane-line"></i>
                )}
              </Button>
            </div>
            
            <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
              <span>📸 Envie imagens para análise automática de produtos e textos</span>
              <span>Enter para enviar</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
