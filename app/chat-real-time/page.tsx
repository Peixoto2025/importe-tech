'use client'
import ConversationList from '@/components/chat/ConversationList'

export default function ChatRealTimePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-16">
      <div className="max-w-6xl mx-auto px-6">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <i className="ri-customer-service-2-line text-3xl text-white"></i>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Entre em Contato</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Nossa equipe está pronta para ajudar você com todas as suas necessidades de importação
          </p>
        </div>

        {/* Contact Cards - Two Column Layout for WhatsApp and Email */}
        <div className="mb-16">
          {/* WhatsApp and Email Side by Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* WhatsApp Card */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-100">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="ri-whatsapp-line text-2xl text-white"></i>
                </div>
                <h3 className="text-2xl font-semibold text-gray-800 mb-2">WhatsApp</h3>
                <p className="text-gray-600 mb-6">Chat direto com nossa equipe de suporte</p>
                <a 
                  href="https://wa.me/8613481694048" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors duration-200 font-medium whitespace-nowrap"
                >
                  <i className="ri-whatsapp-line text-lg"></i>
                  <span>+86 134 8169 4048</span>
                </a>
              </div>
            </div>

            {/* Email Card */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-100">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="ri-mail-line text-2xl text-white"></i>
                </div>
                <h3 className="text-2xl font-semibold text-gray-800 mb-2">E-mail</h3>
                <p className="text-gray-600 mb-6">Envie sua dúvida por e-mail</p>
                <a 
                  href="mailto:suporte@importe.tech" 
                  className="inline-flex items-center space-x-2 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors duration-200 font-medium whitespace-nowrap"
                >
                  <i className="ri-mail-line text-lg"></i>
                  <span>suporte@importe.tech</span>
                </a>
              </div>
            </div>
          </div>

          {/* Horário de Atendimento - Single Column */}
          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-100">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-time-line text-2xl text-white"></i>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">Horário de Atendimento</h3>
            </div>
            <div className="max-w-md mx-auto space-y-3 text-gray-600">
              <div className="flex justify-between items-center">
                <span className="font-medium">Segunda a Sexta:</span>
                <span>08:00 - 18:00 (Horário de Brasília)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">Sábado:</span>
                <span>08:00 - 12:00 (Horário de Brasília)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">Domingo:</span>
                <span className="text-red-500">Fechado</span>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Perguntas Frequentes</h2>
          
          <div className="space-y-8">
            {/* Usabilidade do Sistema */}
            <div className="border-b border-gray-200 pb-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <i className="ri-computer-line text-blue-500 mr-3"></i>
                Usabilidade do Sistema
              </h3>
              
              <div className="space-y-4">
                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como funciona o processo de importação na plataforma?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    O processo é simples: 1) Faça uma nova solicitação, 2) Nossa IA analisa seus requisitos, 3) Conectamos você com fornecedores qualificados, 4) Acompanhe todo o processo em tempo real através do dashboard.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como usar a calculadora de viabilidade?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Acesse "Calculadora de Viabilidade", insira o NCM do produto, preço, peso e dados do fornecedor. O sistema calculará automaticamente todos os impostos, taxas e custos totais da importação. Você pode salvar e comparar diferentes cenários.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como acompanhar minhas solicitações?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    No dashboard principal, você vê todas as solicitações ativas. Clique em qualquer item para ver detalhes, conversar com fornecedores, acompanhar cotações e o status do processo. Receba notificações em tempo real sobre atualizações.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    O que é o sistema de sourcing?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    É nossa ferramenta para encontrar fornecedores. Você descreve o produto desejado, nossa IA busca fornecedores qualificados globalmente, e você recebe propostas detalhadas para comparar preços, qualidade e prazos.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como funciona o chat com consultores?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Clique no ícone de chat para conversar em tempo real com especialistas em importação. Eles podem ajudar com dúvidas técnicas, orientações sobre documentação e estratégias de importação personalizadas.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como gerenciar documentos na plataforma?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Na seção "Documentos", você pode fazer upload de proformas, faturas, certificados e licenças. O sistema organiza tudo automaticamente por processo e permite compartilhar com despachantes e parceiros.
                  </div>
                </details>
              </div>
            </div>

            {/* Sobre Importação */}
            <div className="border-b border-gray-200 pb-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <i className="ri-ship-line text-green-500 mr-3"></i>
                Sobre Importação
              </h3>
              
              <div className="space-y-4">
                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Quanto tempo demora uma importação?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    O prazo varia conforme o produto e origem. Geralmente: Cotação (2-5 dias), Produção (15-45 dias), Transporte marítimo (25-35 dias), Desembaraço (5-10 dias). Total aproximado: 50-95 dias.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Qual o valor mínimo para importar?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Recomendamos valores acima de US$ 5.000 para que os custos fixos de importação (frete, taxas, impostos) sejam diluídos adequadamente e tornem o processo viável financeiramente.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Preciso de licença para importar?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Sim, você precisa ter CNPJ ativo e estar habilitado no RADAR (Receita Federal). Alguns produtos exigem licenças específicas (ANVISA, INMETRO, etc.). Nossa equipe te orienta sobre todos os requisitos.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como escolher o fornecedor ideal?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Avalie: 1) Certificações de qualidade, 2) Capacidade de produção, 3) Histórico de exportação, 4) Referências de outros clientes, 5) Preço competitivo. Nossa plataforma já pré-qualifica fornecedores confiáveis.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Quais são os principais custos de uma importação?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Principais custos: Produto + Frete internacional + Seguro + Impostos (II, IPI, PIS/COFINS, ICMS) + Taxas portuárias + AFRMM + Despachante + Armazenagem. Use nossa calculadora para estimar o total.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    O que é NCM e como encontrar?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    NCM (Nomenclatura Comum do Mercosul) é o código que classifica mercadorias. Use nossa busca automática de NCM digitando a descrição do produto, ou consulte a tabela oficial da Receita Federal. O NCM correto é essencial para calcular impostos.
                  </div>
                </details>
              </div>
            </div>

            {/* Financeiro e Pagamentos */}
            <div className="border-b border-gray-200 pb-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <i className="ri-money-dollar-circle-line text-purple-500 mr-3"></i>
                Financeiro e Pagamentos
              </h3>
              
              <div className="space-y-4">
                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como funciona o controle de câmbio?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Nossa plataforma monitora as taxas de câmbio em tempo real e sugere os melhores momentos para remessa. Você pode acompanhar cotações históricas e definir alertas para taxas específicas.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Quais formas de pagamento internacional?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Principais modalidades: Carta de Crédito (LC), Cobrança Documentária, Remessa Antecipada (T/T) e Pagamento à Vista. Cada modalidade tem diferentes níveis de segurança e custos. Nossa equipe ajuda a escolher a melhor opção.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como calcular impostos automaticamente?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Nossa calculadora considera automaticamente: Imposto de Importação (II), IPI, PIS/COFINS, ICMS conforme UF de destino, AFRMM para transporte marítimo, e demais taxas. Basta inserir NCM e valores.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    O que é PTAX e como acompanhar?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    PTAX é a taxa de câmbio oficial do Banco Central usada para conversão de valores na importação. Na plataforma você acompanha a PTAX atual e histórica, com gráficos e alertas personalizados.
                  </div>
                </details>
              </div>
            </div>

            {/* Logística e Documentação */}
            <div className="border-b border-gray-200 pb-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <i className="ri-truck-line text-orange-500 mr-3"></i>
                Logística e Documentação
              </h3>
              
              <div className="space-y-4">
                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Quais documentos são necessários?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Documentos básicos: Proforma/Invoice, Bill of Lading (BL), Packing List, Certificado de Origem. Produtos específicos podem exigir: Certificado Fitossanitário, ANVISA, INMETRO, etc. Nossa plataforma gera checklist personalizado.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como rastrear minha carga?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Use nossa ferramenta de tracking integrada. Monitore desde a saída do fornecedor até a entrega final, com atualizações automáticas sobre localização da carga, status no porto e previsão de chegada.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    O que são os Incoterms?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Incoterms definem responsabilidades entre comprador e vendedor. Principais: FOB (vendedor entrega no porto de origem), CIF (vendedor paga frete e seguro), EXW (retirada na fábrica). Nossa equipe explica qual usar.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como funciona o desembaraço aduaneiro?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    É o processo de liberação da mercadoria pela Receita Federal. Envolve análise documental, conferência física (se necessário) e pagamento de impostos. Nossos despachantes parceiros cuidam de todo processo.
                  </div>
                </details>
              </div>
            </div>

            {/* Suporte e Treinamento */}
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <i className="ri-graduation-cap-line text-red-500 mr-3"></i>
                Suporte e Treinamento
              </h3>
              
              <div className="space-y-4">
                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Oferecem treinamento para novos usuários?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Sim! Oferecemos onboarding completo com sessões individuais para explicar todas as funcionalidades da plataforma. Também temos webinars semanais sobre importação e materiais educativos no nosso portal.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Como funciona o suporte técnico?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Suporte disponível via WhatsApp, email e chat da plataforma. Tempos de resposta: Crítico (1h), Alto (4h), Normal (24h). Nossa equipe técnica resolve problemas da plataforma e dúvidas de importação.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Posso integrar com meu ERP?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Sim, nossa plataforma oferece API para integração com ERPs e sistemas internos. Automatize transferência de dados de cotações, pedidos e documentos. Entre em contato para avaliar sua integração específica.
                  </div>
                </details>

                <details className="group">
                  <summary className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium text-gray-700">
                    Há limite de usuários por empresa?
                  </summary>
                  <div className="mt-3 p-4 text-gray-600 bg-white rounded-lg border">
                    Depende do plano contratado. Plano Básico (3 usuários), Profissional (10 usuários), Enterprise (ilimitado). Você pode gerenciar permissões e acessos de cada usuário através do painel administrativo.
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/8613481694048"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-green-600 transition-all duration-300 hover:scale-110 z-50 animate-pulse"
      >
        <i className="ri-whatsapp-line text-2xl"></i>
      </a>
    </main>
  )
}