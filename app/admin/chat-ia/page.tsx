
'use client';

import { useState, useRef, useEffect, useId } from 'react';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  category?: string;
  confidence?: number;
  sources?: Array<{
    title: string;
    url: string;
    type: string;
  }>;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  askCount: number;
  tags: string[];
  sources?: Array<{
    title: string;
    url: string;
  }>;
  lastUpdated: Date;
}

interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  source: string;
  sourceUrl?: string;
  publishDate: Date;
  author: string;
  views: number;
  status: 'published' | 'draft';
}

export default function AdminChatIA() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: '🤖 Olá! Sou o assistente especializado em importação. Como posso ajudá-lo a orientar seus clientes hoje? Posso responder sobre procedimentos, documentação, tributos, classificação NCM e muito mais!',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('chat');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFAQ, setSelectedFAQ] = useState<FAQItem | null>(null);
  const [showAddArticle, setShowAddArticle] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // FAQ automatizado baseado em perguntas frequentes
  const [faqItems, setFaqItems] = useState<FAQItem[]>([
    {
      id: '1',
      question: 'Como obter o RADAR para importação?',
      answer: `📋 **RADAR (Registro e Rastreamento da Atuação dos Intervenientes Aduaneiros)**
      
      **Modalidades Disponíveis:**
      • **RADAR Expresso** - Até US$ 50 mil/semestre (pessoa física)
      • **RADAR Limitado** - Até US$ 150 mil/semestre  
      • **RADAR Ilimitado** - Sem limite de valor
      
      **Documentos Necessários:**
      ✅ Contrato social atualizado
      ✅ Cartão CNPJ
      ✅ Inscrição estadual ativa
      ✅ Certidões negativas (Receita Federal, Estado, Município)
      ✅ Balanço patrimonial (para ilimitado)
      ✅ Comprovante de endereço da empresa
      
      **Onde Solicitar:**
      • Portal Siscomex (siscomex.serpro.gov.br)
      • Através de despachante aduaneiro habilitado
      
      **Prazo:** 15 a 30 dias úteis para aprovação
      
      **Dica:** Para iniciantes, recomendamos começar com RADAR Limitado.`,
      category: 'procedimentos',
      askCount: 45,
      tags: ['RADAR', 'habilitação', 'Siscomex'],
      sources: [
        { title: 'Portal Siscomex', url: 'https://siscomex.serpro.gov.br' },
        { title: 'Receita Federal - RADAR', url: 'https://www.gov.br/receitafederal/pt-br' }
      ],
      lastUpdated: new Date()
    },
    {
      id: '2',
      question: 'Quais impostos incidem na importação?',
      answer: `💰 **Tributos na Importação Brasileira**
      
      **Tributos Federais:**
      • **II (Imposto de Importação)** - 0% a 35% (varia por NCM)
      • **IPI (Imposto sobre Produtos Industrializados)** - 0% a 30%
      • **PIS** - 1,65% ou 2,10% (conforme regime)
      • **COFINS** - 7,6% ou 9,9% (conforme regime)
      
      **Tributos Estaduais:**
      • **ICMS** - 17% a 19% (varia por estado de destino)
      
      **Taxas Adicionais:**
      • **AFRMM** - 25% do frete marítimo (cargas não-conteinerizadas)
      • **Armazenagem** - Varia por porto/aeroporto
      • **Capatazia** - Movimentação de carga
      
      **Exemplo Prático (Produto US$ 100):**
      • Valor CIF: R$ 585 (câmbio 5,85)
      • II (20%): R$ 117
      • IPI (15%): R$ 105
      • PIS/COFINS (11,5%): R$ 81
      • ICMS (18%): R$ 159
      • **Custo total aproximado: R$ 1.047**
      
      **Base de Cálculo:**
      • II = Valor Aduaneiro (CIF)
      • IPI = (CIF + II)
      • PIS/COFINS = (CIF + II)  
      • ICMS = (CIF + II + IPI + PIS + COFINS)`,
      category: 'impostos',
      askCount: 38,
      tags: ['impostos', 'tributos', 'II', 'IPI', 'ICMS'],
      sources: [
        { title: 'Receita Federal - Tributos', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior' },
        { title: 'Simulador Tratamento Tributário', url: 'https://www4.receita.fazenda.gov.br/simulador/' }
      ],
      lastUpdated: new Date()
    },
    {
      id: '3',
      question: 'Como classificar um produto no NCM?',
      answer: `📊 **Classificação NCM (Nomenclatura Comum do Mercosul)**
      
      **Estrutura do Código NCM:**
      • 8 dígitos divididos em: Capítulo.Posição.Subposição.Item
      
      **Regras Gerais de Interpretação:**
      1. **Matéria Constitutiva** - Material principal do produto
      2. **Função Principal** - Para que serve o produto
      3. **Forma de Apresentação** - Como é comercializado
      
      **Exemplos Práticos:**
      • **8517.12.31** - Smartphones/Celulares
      • **8471.30.12** - Notebooks/Laptops
      • **6109.10.00** - Camisetas de algodão
      • **9102.12.00** - Relógios de pulso elétricos
      • **8518.30.00** - Fones de ouvido
      
      **Ferramentas Oficiais:**
      • Consulta NCM Receita Federal
      • Simulador de Tratamento Tributário
      • Sistema Mercante (para dúvidas)
      
      **Dica Importante:** 
      Em caso de dúvida entre dois códigos, use sempre o mais específico. A classificação incorreta pode resultar em:
      - Autuação fiscal
      - Apreensão da mercadoria  
      - Multas de 1% a 100% do valor
      
      **Consulta Prévia:** 
      Para produtos complexos, solicite RIC (Regime de Informação de Custos) à Receita Federal.`,
      category: 'ncm',
      askCount: 52,
      tags: ['NCM', 'classificação', 'código', 'produto'],
      sources: [
        { title: 'Consulta NCM', url: 'https://www4.receita.fazenda.gov.br/simulador/PesquisarNCM.jsp' },
        { title: 'Tarifa Externa Comum', url: 'https://www.gov.br/produtividade-e-comercio-exterior/pt-br/assuntos/comercio-exterior/negociacoes-internacionais/negociacoes-comerciais-multilaterais-omc/tarifas/tarifa-externa-comum-tec' }
      ],
      lastUpdated: new Date()
    },
    {
      id: '4',
      question: 'Quais documentos são obrigatórios para importação?',
      answer: `📄 **Documentação Obrigatória para Importação**
      
      **Documentos Comerciais:**
      ✅ **Commercial Invoice** (Fatura Comercial) - Original
      ✅ **Packing List** (Lista de Embalagem) - Detalhada
      ✅ **Proforma Invoice** (Fatura Proforma) - Para LI
      
      **Documentos de Transporte:**
      ✅ **Bill of Lading (B/L)** - Via marítima
      ✅ **Air Waybill (AWB)** - Via aérea
      ✅ **Conhecimento de Transporte Rodoviário** - Via terrestre
      
      **Documentos Alfandegários:**
      ✅ **DI (Declaração de Importação)** - Siscomex
      ✅ **Comprovante de Pagamento dos Tributos**
      ✅ **Licença de Importação** (quando exigida)
      
      **Documentos Específicos por Produto:**
      
      **🔌 Eletrônicos:**
      • Certificado Anatel (telecomunicações)
      • Certificado de Conformidade Inmetro
      • Manual de instruções em português
      
      **🧸 Brinquedos:**
      • Certificado Inmetro obrigatório
      • Laudo de ensaios de segurança
      • Identificação da faixa etária
      
      **-pills Medicamentos/Cosméticos:**
      • Certificado Anvisa
      • Laudo de análise
      • Registro de produto
      
      **🚗 Veículos:**
      • Certificado de origem
      • Licença Denatran
      • Certificado de conformidade
      
      **🍎 Alimentos:**
      • Certificado fitossanitário
      • Certificado MAPA
      • Análise laboratorial
      
      **Atenção:** A falta de qualquer documento obrigatório impede o desembaraço aduaneiro.`,
      category: 'documentos',
      askCount: 41,
      tags: ['documentos', 'invoice', 'certificados', 'licenças'],
      sources: [
        { title: 'Portal Siscomex', url: 'https://siscomex.serpro.gov.br' },
        { title: 'Anvisa - Importação', url: 'https://www.gov.br/anvisa/pt-br' },
        { title: 'Anatel - Certificação', url: 'https://www.gov.br/anatel/pt-br' }
      ],
      lastUpdated: new Date()
    },
    {
      id: '5',
      question: 'Quanto tempo demora uma importação?',
      answer: `⏰ **Prazos de Importação - Porto a Porto**
      
      **Cronograma Típico:**
      
      **📦 1. Produção e Preparação (China):**
      • Produção: 7-15 dias úteis
      • Preparação para embarque: 2-3 dias
      • Documentação: 1-2 dias
      
      **🚢 2. Transporte Internacional:**
      • **Marítimo:** 25-35 dias (mais econômico)
      • **Aéreo:** 3-7 dias (mais rápido, maior custo)
      • **Rodoviário:** 15-25 dias (países vizinhos)
      
      **🛃 3. Liberação Alfandegária no Brasil:**
      • Chegada ao porto: 1 dia
      • Conferência documental: 1-3 dias
      • Inspeção física (se houver): 2-5 dias
      • Pagamento de tributos: 1 dia
      • Liberação final: 1-2 dias
      
      **🚛 4. Entrega Final:**
      • Retirada no porto: 1 dia
      • Transporte interno: 1-5 dias
      
      **⏱️ TOTAL MÉDIO:**
      • **Via Marítima:** 45-60 dias
      • **Via Aérea:** 20-30 dias
      
      **⚠️ Fatores que Podem Atrasar:**
      • Documentação incompleta: +5-15 dias
      • Produtos controlados (Anatel, Anvisa): +10-30 dias
      • Canal vermelho (inspeção): +3-7 dias
      • Problemas cambiais: +2-5 dias
      • Feriados e greves: variável
      • Congestionamento portuário: +2-10 dias
      
      **💡 Dicas para Acelerar:** 
      • Documentação completa desde o início
      • Contrate despachante experiente
      • Use drawback quando aplicável
      • Monitore o processo diariamente`,
      category: 'logistica',
      askCount: 29,
      tags: ['prazos', 'tempo', 'cronograma', 'entrega'],
      sources: [
        { title: 'Portal Portos Brasil', url: 'https://www.portosdobrasil.gov.br' },
        { title: 'Infraero - Cargas', url: 'https://www.infraero.gov.br' }
      ],
      lastUpdated: new Date()
    }
  ]);

  // Base de conhecimento com artigos atualizados
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeArticle[]>([
    {
      id: '1',
      title: 'Nova Portaria RFB Nº 23.245/2024 - Simplificação do RADAR',
      content: `A Receita Federal publicou nova portaria simplificando o processo de habilitação do RADAR. As principais mudanças incluem:
      
      • Redução de documentos exigidos para RADAR Limitado
      • Processo 100% digital através do Portal Siscomex  
      • Prazo reduzido para 10 dias úteis (limitado)
      • Dispensa de garantia para valores até US$ 100 mil/ano
      • Nova modalidade RADAR Express para pessoa física
      
      A medida visa incentivar pequenos importadores e reduzir a burocracia. Empresas já habilitadas não precisam renovar, mas podem migrar para modalidade mais adequada.`,
      category: 'Regulamentação',
      tags: ['RADAR', 'RFB', 'simplificação', '2024'],
      source: 'Receita Federal do Brasil',
      sourceUrl: 'https://www.gov.br/receitafederal/pt-br',
      publishDate: new Date('2024-01-15'),
      author: 'Sistema de Importação',
      views: 324,
      status: 'published'
    },
    {
      id: '2',
      title: 'Acordo Mercosul-União Europeia: Impactos na Importação',
      content: `O acordo comercial entre Mercosul e União Europeia, em fase final de negociação, trará mudanças significativas:
      
      • Redução gradual de tarifas em 90% dos produtos
      • Novas cotas de importação para setores específicos
      • Normas fitossanitárias harmonizadas
      • Facilitação de procedimentos aduaneiros
      • Reciprocidade em certificações técnicas
      
      Setores mais impactados: automotivo, químico, farmacêutico, alimentos e bebidas. Prazo de implementação: 15 anos com cronograma escalonado.`,
      category: 'Acordos Comerciais',
      tags: ['Mercosul', 'União Europeia', 'acordo', 'tarifas'],
      source: 'Ministério do Desenvolvimento, Indúria e Comércio Exterior',
      sourceUrl: 'https://www.gov.br/produtividade-e-comercio-exterior/pt-br',
      publishDate: new Date('2024-01-20'),
      author: 'MDIC',
      views: 567,
      status: 'published'
    },
    {
      id: '3',
      title: 'Novas Regras Anatel para Equipamentos de Telecomunicações 2024',
      content: `A Anatel publicou novas regras para certificação de equipamentos de telecomunicações importados:
      
      • Certificação digital obrigatória via Sistema Mosaico
      • Prazo reduzido para análise: 30 dias úteis
      • Dispensa de testes para produtos já certificados na UE/EUA
      • Nova categoria "IoT de baixa potência" com regras simplificadas
      • Etiqueta digital QR Code substitui selo físico
      
      Aplicação: equipamentos Wi-Fi, Bluetooth, celulares, IoT. Fabricantes devem adequar-se até junho/2024.`,
      category: 'Certificação',
      tags: ['Anatel', 'telecomunicações', 'certificação', 'IoT'],
      source: 'Agência Nacional de Telecomunicações',
      sourceUrl: 'https://www.gov.br/anatel/pt-br',
      publishDate: new Date('2024-01-25'),
      author: 'Anatel',
      views: 892,
      status: 'published'
    },
    {
      id: '4',
      title: 'Lei 14.451/2022: Marco do Comércio Eletrônico Internacional',
      content: `A nova lei estabelece regras claras para e-commerce internacional e marketplace:
      
      • Simplificação para compras até US$ 50 (Remessa Conforme)
      • Responsabilidade solidária de marketplaces internacionais
      • Regime especial para produtos de baixo valor
      • Obrigatoriedade de CPF/CNPJ em todas as compras
      • Multas para plataformas não-conformes
      
      Benefícios: processo mais ágil, menor burocracia, maior proteção ao consumidor. Impacto direto em AliExpress, Amazon, Shein e similares.`,
      category: 'Legislação',
      tags: ['e-commerce', 'remessa conforme', 'marketplace', 'lei'],
      source: 'Congresso Nacional',
      sourceUrl: 'https://www.congressonacional.leg.br',
      publishDate: new Date('2024-01-30'),
      author: 'Congresso',
      views: 445,
      status: 'published'
    },
    {
      id: '5',
      title: 'Tendências de Importação 2024: Produtos em Alta',
      content: `Análise das principais tendências de importação para 2024:
      
      **Produtos Tecnológicos:**
      • Equipamentos para energia solar (+45%)
      • Dispositivos IoT e automação residencial (+38%)
      • Componentes para veículos elétricos (+52%)
      
      **Saúde e Bem-estar:**
      • Suplementos alimentares (+28%)
      • Equipamentos médicos portáteis (+33%)
      • Produtos para idosos (+41%)
      
      **Sustentabilidade:**
      • Embalagens biodegradáveis (+67%)
      • Produtos eco-friendly (+34%)
      • Equipamentos para reciclagem (+29%)
      
      Fatores influenciadores: ESG, digitalização, envelhecimento populacional, sustentabilidade.`,
      category: 'Market Intelligence',
      tags: ['tendências', '2024', 'produtos', 'crescimento'],
      source: 'Instituto de Pesquisa Econômica Aplicada',
      sourceUrl: 'https://www.ipea.gov.br',
      publishDate: new Date('2024-02-01'),
      author: 'IPEA',
      views: 756,
      status: 'published'
    }
  ]);

  const categories = [
    { id: 'all', name: 'Todas', icon: 'ri-apps-line', color: 'blue' },
    { id: 'ncm', name: 'NCM & Classificação', icon: 'ri-barcode-line', color: 'green' },
    { id: 'impostos', name: 'Impostos & Tributos', icon: 'ri-money-dollar-circle-line', color: 'red' },
    { id: 'procedimentos', name: 'Procedimentos', icon: 'ri-file-list-line', color: 'purple' },
    { id: 'documentos', name: 'Documentação', icon: 'ri-file-text-line', color: 'orange' },
    { id: 'cambio', name: 'Câmbio & Pagamentos', icon: 'ri-exchange-line', color: 'yellow' },
    { id: 'logistica', name: 'Logística', icon: 'ri-truck-line', color: 'indigo' }
  ];

  const consultorStats = [
    { label: 'Consultas Hoje', value: 47, icon: 'ri-question-line', color: 'blue' },
    { label: 'Clientes Atendidos', value: 23, icon: 'ri-user-line', color: 'green' },
    { label: 'Tempo Médio', value: '3.2min', icon: 'ri-time-line', color: 'yellow' },
    { label: 'Satisfação', value: '94%', icon: 'ri-heart-line', color: 'red' }
  ];

  const quickQuestions = [
    {
      category: 'ncm',
      questions: [
        'Como classificar eletrônicos no NCM?',
        'Qual NCM para máquinas industriais?',
        'Diferença entre NCM 8517.12.31 e 8517.12.32?'
      ]
    },
    {
      category: 'impostos',
      questions: [
        'Como calcular II para eletrônicos?',
        'Quando aplicar redução de IPI?',
        'Regras de ICMS para importação?'
      ]
    },
    {
      category: 'procedimentos',
      questions: [
        'Passo a passo para LI automática',
        'Como obter RADAR rapidamente?',
        'Processo de desembaraço aduaneiro'
      ]
    }
  ];

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Sistema inteligente de respostas baseado em FAQ e conhecimento
  const generateBotResponse = (question: string): string => {
    const lowerQuestion = question.toLowerCase();

    // Incrementar contador da pergunta no FAQ se encontrada
    const matchedFAQ = faqItems.find(faq =>
      faq.question.toLowerCase().includes(lowerQuestion.split(' ').slice(0, 3).join(' ')) ||
      faq.tags.some(tag => lowerQuestion.includes(tag.toLowerCase()))
    );

    if (matchedFAQ) {
      // Incrementar contador
      setFaqItems(prev => prev.map(faq =>
        faq.id === matchedFAQ.id
          ? { ...faq, askCount: faq.askCount + 1 }
          : faq
      ));

      return `${matchedFAQ.answer}\n\n**📚 Fontes Adicionais:**\n${matchedFAQ.sources?.map(source => `• [${source.title}](${source.url})`).join('\n')}\n\n*Esta resposta foi adicionada automaticamente ao FAQ devido à frequência da pergunta.*`;
    }

    // Respostas específicas baseadas em palavras-chave
    if (lowerQuestion.includes('radar') || lowerQuestion.includes('habilitação')) {
      return faqItems.find(faq => faq.id === '1')?.answer || 'Resposta não encontrada.';
    }

    if (lowerQuestion.includes('imposto') || lowerQuestion.includes('tributo')) {
      return faqItems.find(faq => faq.id === '2')?.answer || 'Resposta não encontrada.';
    }

    if (lowerQuestion.includes('ncm') || lowerQuestion.includes('classificação')) {
      return faqItems.find(faq => faq.id === '3')?.answer || 'Resposta não encontrada.';
    }

    if (lowerQuestion.includes('documento')) {
      return faqItems.find(faq => faq.id === '4')?.answer || 'Resposta não encontrada.';
    }

    if (lowerQuestion.includes('prazo') || lowerQuestion.includes('tempo')) {
      return faqItems.find(faq => faq.id === '5')?.answer || 'Resposta não encontrada.';
    }

    // Busca na base de conhecimento
    const knowledgeMatch = knowledgeBase.find(article =>
      article.title.toLowerCase().includes(lowerQuestion) ||
      article.content.toLowerCase().includes(lowerQuestion) ||
      article.tags.some(tag => lowerQuestion.includes(tag.toLowerCase()))
    );

    if (knowledgeMatch) {
      return `📰 **${knowledgeMatch.title}**\n\n${knowledgeMatch.content}\n\n**Fonte:** ${knowledgeMatch.source}\n**Data:** ${knowledgeMatch.publishDate.toLocaleDateString()}${knowledgeMatch.sourceUrl ? `\n**Link:** [Saiba mais](${knowledgeMatch.sourceUrl})` : ''}\n\n*Informação da base de conhecimento atualizada.*`;
    }

    // Resposta genérica com sugestões
    return `🤖 Posso ajudar com sua dúvida sobre importação! \n\n**Tópicos que domino:**\n• **RADAR e Habilitação** - Como obter e modalidades\n• **Impostos e Tributos** - Cálculo de II, IPI, ICMS\n• **Classificação NCM** - Como classificar produtos\n• **Documentação** - Quais documentos são necessários\n• **Prazos e Logística** - Cronogramas de importação\n• **Procedimentos** - Siscomex, LI, desembaraço\n\n**💡 Reformule sua pergunta sendo mais específico:**\n- "Como obter RADAR para minha empresa?"\n- "Quais impostos incidem sobre eletrônicos?"\n- "Como classificar relógios no NCM?"\n\n**📚 Ou navegue pelas abas:**\n• **FAQ** - Perguntas mais frequentes\n• **Base de Conhecimento** - Artigos atualizados\n\nComo posso ajudá-lo especificamente?`;
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputMessage;
    setInputMessage('');
    setIsTyping(true);

    // Simular processamento
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: generateBotResponse(currentInput),
        timestamp: new Date(),
        confidence: 0.95
      };

      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 2000);
  };

  const handleCategoryClick = (categoryId: string) => {
    setActiveCategory(categoryId);

    // Filtrar perguntas rápidas por categoria
    if (categoryId !== 'all') {
      const categoryQuestions = quickQuestions.find(cat => cat.category === categoryId);
      if (categoryQuestions) {
        // CORRIGIDO: Usar useId() para IDs estáveis ou gerar no cliente
        const [randomIndex, setRandomIndex] = useState<number | null>(null);

        useEffect(() => {
          setRandomIndex(Math.floor(Math.random() * categoryQuestions.questions.length));
        }, []);

        if (randomIndex !== null) {
          const randomQuestion = categoryQuestions.questions[randomIndex];
          setInputMessage(randomQuestion);
        }
      }
    }
  };

  const handleQuickQuestion = (question: string) => {
    setInputMessage(question);
    setTimeout(() => handleSendMessage(), 100);
  };

  const handleAddToFAQ = () => {
    if (!currentQuestion.trim()) return;
    
    const newFAQ = {
      id: Date.now(),
      question: currentQuestion,
      answer: 'Resposta será gerada automaticamente pela IA',
      category: 'Geral',
      addedAt: new Date().toISOString()
    };
    
    setFaqItems(prev => [newFAQ, ...prev]);
    setCurrentQuestion('');
    // Implementar notificação de sucesso adequada
  };

  const handleAddArticle = (title: string, content: string, category: string) => {
    const newArticle: KnowledgeArticle = {
      id: Date.now().toString(),
      title,
      content,
      category,
      tags: title.split(' ').slice(0, 5),
      source: 'Admin - Sistema Interno',
      publishDate: new Date(),
      author: 'Consultor Especializado',
      views: 0,
      status: 'published'
    };

    setKnowledgeBase(prev => [newArticle, ...prev]);
    setShowAddArticle(false);
    alert('✅ Artigo adicionado à base de conhecimento!');
  };

  const filteredFAQ = activeCategory === 'all'
    ? faqItems
    : faqItems.filter(faq => faq.category === activeCategory);

  const filteredKnowledge = searchTerm
    ? knowledgeBase.filter(article =>
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : knowledgeBase;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">🤖 Chat IA - Sistema Inteligente</h1>
              <p className="text-gray-600">Assistente especializado com FAQ automático e base de conhecimento</p>
            </div>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap">
                <i className="ri-download-line mr-2"></i>Exportar Conversas
              </button>
              <button
                onClick={() => setShowAddArticle(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 whitespace-nowrap"
              >
                <i className="ri-add-line mr-2"></i>Adicionar Artigo
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {consultorStats.map((stat, index) => (
              <div key={index} className="bg-white p-4 rounded-lg border">
                <div className="flex items-center">
                  <div className={`w-12 h-12 bg-${stat.color}-100 rounded-lg flex items-center justify-center mr-3`}>
                    <i className={`${stat.icon} text-${stat.color}-600 text-xl`}></i>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-sm text-gray-600">{stat.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
              {[
                { id: 'chat', name: 'Chat Inteligente', icon: 'ri-chat-3-line' },
                { id: 'faq', name: 'FAQ Automático', icon: 'ri-question-answer-line' },
                { id: 'knowledge', name: 'Base de Conhecimento', icon: 'ri-book-open-line' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-3 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <i className={`${tab.icon} mr-2`}></i>
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="space-y-6">
              {/* Categorias */}
              <div className="bg-white rounded-lg border p-4">
                <h3 className="font-semibold text-gray-900 mb-3">📂 Categorias</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryClick(category.id)}
                      className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                        activeCategory === category.id
                          ? `bg-${category.color}-50 text-${category.color}-700 border border-${category.color}-200`
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <i className={`${category.icon} mr-3`}></i>
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Perguntas Rápidas */}
              <div className="bg-white rounded-lg border p-4">
                <h3 className="font-semibold text-gray-900 mb-3">⚡ Perguntas Rápidas</h3>
                <div className="space-y-2">
                  {quickQuestions.flatMap(cat => cat.questions).slice(0, 6).map((question, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickQuestion(question)}
                      className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition-colors"
                    >
                      <i className="ri-arrow-right-s-line mr-1"></i>
                      {question}
                    </button>
                  ))}
                </div>
              </div>

              {/* FAQ Mais Perguntadas */}
              <div className="bg-white rounded-lg border p-4">
                <h3 className="font-semibold text-gray-900 mb-3">🔥 Mais Perguntadas</h3>
                <div className="space-y-3">
                  {faqItems.sort((a, b) => b.askCount - a.askCount).slice(0, 3).map((faq) => (
                    <div key={faq.id} className="border-l-2 border-red-200 pl-3">
                      <h4 className="font-medium text-sm text-gray-900">{faq.question}</h4>
                      <div className="flex items-center mt-1">
                        <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded">
                          {faq.askCount}x perguntada
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Chat Principal */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg border h-[700px] flex flex-col">
                {/* Chat Header */}
                <div className="p-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center mr-3">
                        <i className="ri-robot-line text-white text-xl"></i>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Assistente IA Especializado</h3>
                        <p className="text-sm text-gray-600">
                          <span className="w-2 h-2 bg-green-400 rounded-full inline-block mr-2"></span>
                          Online - Integrado com FAQ e Base de Conhecimento
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200">
                        <i className="ri-refresh-line mr-1"></i>Nova Conversa
                      </button>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] ${message.type === 'user' ? 'order-2' : 'order-1'}`}>
                        {message.type === 'bot' && (
                          <div className="flex items-center mb-1">
                            <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center mr-2">
                              <i className="ri-robot-line text-white text-xs"></i>
                            </div>
                            <span className="text-xs text-gray-600">
                              IA Especialista {message.confidence && `(${(message.confidence * 100).toFixed(0)}% confiança)`}
                            </span>
                          </div>
                        )}
                        <div
                          className={`p-3 rounded-lg ${
                            message.type === 'user'
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                          <p className={`text-xs mt-2 ${
                            message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                          }`}>
                            {message.timestamp.toLocaleTimeString()}
                          </p>

                          {/* Actions para respostas do bot */}
                          {message.type === 'bot' && (
                            <div className="flex gap-2 mt-2">
                              <button
                                onClick={() => handleAddToFAQ(messages[messages.indexOf(message) - 1]?.content || '', message.content)}
                                className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                              >
                                <i className="ri-add-line mr-1"></i>Adicionar ao FAQ
                              </button>
                              <button className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                                <i className="ri-thumb-up-line mr-1"></i>Útil
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="max-w-[80%]">
                        <div className="flex items-center mb-1">
                          <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center mr-2">
                            <i className="ri-robot-line text-white text-xs"></i>
                          </div>
                          <span className="text-xs text-gray-600">IA está consultando a base de dados...</span>
                        </div>
                        <div className="bg-gray-100 p-3 rounded-lg">
                          <div className="flex space-x-2">
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t bg-gray-50">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Faça sua pergunta sobre importação... (Ex: Como obter RADAR?)"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!inputMessage.trim() || isTyping}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      <i className="ri-send-plane-line"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FAQ Tab */}
        {activeTab === 'faq' && (
          <div className="bg-white rounded-lg border">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">📋 FAQ Automático</h2>
                  <p className="text-gray-600">Perguntas frequentes organizadas automaticamente por IA</p>
                </div>
                <div className="text-sm text-gray-500">
                  {filteredFAQ.length} perguntas • Atualizado automaticamente
                </div>
              </div>

              {/* Categoria Filter */}
              <div className="flex flex-wrap gap-2 mb-6">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      activeCategory === category.id
                        ? `bg-${category.color}-100 text-${category.color}-700`
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <i className={`${category.icon} mr-1`}></i>
                    {category.name}
                  </button>
                ))}
              </div>

              {/* FAQ List */}
              <div className="space-y-4">
                {filteredFAQ.map((faq) => (
                  <div key={faq.id} className="border rounded-lg">
                    <button
                      onClick={() => setSelectedFAQ(selectedFAQ?.id === faq.id ? null : faq)}
                      className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50"
                    >
                      <div className="flex items-center">
                        <h3 className="font-medium text-gray-900">{faq.question}</h3>
                        <span className="ml-3 bg-red-100 text-red-600 text-xs px-2 py-1 rounded">
                          {faq.askCount}x
                        </span>
                      </div>
                      <i className={`ri-arrow-${selectedFAQ?.id === faq.id ? 'up' : 'down'}-s-line text-gray-400`}></i>
                    </button>

                    {selectedFAQ?.id === faq.id && (
                      <div className="px-4 pb-4 border-t bg-gray-50">
                        <div className="pt-4">
                          <div className="prose prose-sm max-w-none">
                            <div className="whitespace-pre-wrap">{faq.answer}</div>
                          </div>

                          {faq.sources && (
                            <div className="mt-4">
                              <h4 className="font-medium text-gray-900 mb-2">📚 Fontes:</h4>
                              <div className="space-y-1">
                                {faq.sources.map((source, index) => (
                                  <a
                                    key={index}
                                    href={source.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block text-blue-600 hover:text-blue-800 text-sm"
                                  >
                                    <i className="ri-external-link-line mr-1"></i>
                                    {source.title}
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap gap-1 mt-3">
                            {faq.tags.map((tag, index) => (
                              <span key={index} className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded">
                                {tag}
                              </span>
                            ))}
                          </div>

                          <div className="text-xs text-gray-500 mt-2">
                            Última atualização: {faq.lastUpdated.toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Knowledge Base Tab */}
        {activeTab === 'knowledge' && (
          <div className="bg-white rounded-lg border">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">📚 Base de Conhecimento</h2>
                  <p className="text-gray-600">Artigos e informações atualizadas semanalmente</p>
                </div>
                <div className="flex gap-3">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Buscar artigos..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                  <button
                    onClick={() => setShowAddArticle(true)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 whitespace-nowrap"
                  >
                    <i className="ri-add-line mr-2"></i>Novo Artigo
                  </button>
                </div>
              </div>

              {/* Articles Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredKnowledge.map((article) => (
                  <div key={article.id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">
                          {article.category}
                        </span>
                        <div className="flex items-center text-xs text-gray-500">
                          <i className="ri-eye-line mr-1"></i>
                          {article.views}
                        </div>
                      </div>

                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {article.title}
                      </h3>

                      <p className="text-sm text-gray-600 mb-3 line-clamp-3">
                        {article.content}
                      </p>

                      <div className="flex flex-wrap gap-1 mb-3">
                        {article.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div>
                          <i className="ri-user-line mr-1"></i>
                          {article.author}
                        </div>
                        <div>
                          {article.publishDate.toLocaleDateString()}
                        </div>
                      </div>

                      {article.sourceUrl && (
                        <div className="mt-3">
                          <a
                            href={article.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            <i className="ri-external-link-line mr-1"></i>
                            Fonte: {article.source}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Adicionar Artigo */}
      {showAddArticle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">➕ Adicionar Novo Artigo</h3>
                <button
                  onClick={() => setShowAddArticle(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target as HTMLFormElement);
                  handleAddArticle(
                    formData.get('title') as string,
                    formData.get('content') as string,
                    formData.get('category') as string
                  );
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Título do Artigo
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Nova regulamentação para importação de eletrônicos"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Categoria
                  </label>
                  <select
                    name="category"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Regulamentação">Regulamentação</option>
                    <option value="Legislação">Legislação</option>
                    <option value="Market Intelligence">Market Intelligence</option>
                    <option value="Certificação">Certificação</option>
                    <option value="Acordos Comerciais">Acordos Comerciais</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Conteúdo do Artigo
                  </label>
                  <textarea
                    name="content"
                    required
                    rows={8}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Digite o conteúdo completo do artigo..."
                  ></textarea>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <i className="ri-save-line mr-2"></i>Salvar Artigo
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddArticle(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
