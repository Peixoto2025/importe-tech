
'use client';
import Link from 'next/link';

export default function HomePage() {
  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header da Landing Page */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <img
                src="https://static.readdy.ai/image/78b629e0819c2fa5ead857f8021c8c90/a134efa4508d2664a10ea0cb83548f83.png"
                alt="Importe Tech"
                className="h-12 w-auto object-contain"
              />
            </div>
            <nav className="hidden md:flex space-x-8">
              <button onClick={() => scrollToSection('plataforma')} className="text-gray-700 hover:text-blue-600 transition-colors cursor-pointer">
                Nossa Plataforma
              </button>
              <button onClick={() => scrollToSection('servicos')} className="text-gray-700 hover:text-blue-600 transition-colors cursor-pointer">
                Serviços
              </button>
              <button onClick={() => scrollToSection('vantagens')} className="text-gray-700 hover:text-blue-600 transition-colors cursor-pointer">
                Vantagens
              </button>
              <button onClick={() => scrollToSection('contato')} className="text-gray-700 hover:text-blue-600 transition-colors cursor-pointer">
                Contato
              </button>
            </nav>
            <div className="hidden md:flex items-center space-x-4">
              <button 
                onClick={() => scrollToSection('contato')} 
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Falar Conosco
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 to-gray-50 py-20">
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url('https://readdy.ai/api/search-image?query=modern%20office%20business%20team%20working%20with%20computers%20and%20documents%20international%20trade%20logistics%20warehouse%20background%20professional%20clean%20minimalist%20corporate%20environment%20blue%20and%20gray%20color%20scheme%20natural%20lighting&width=1200&height=600&seq=hero-bg&orientation=landscape')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-left">
              <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
                Plataforma Exclusiva para
                <span className="text-blue-600 block">Nossos Clientes</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Gerencie suas importações com total controle e transparência. Uma ferramenta robusta desenvolvida especialmente para otimizar o serviço de assessoria em comércio exterior que prestamos.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => scrollToSection('plataforma')} 
                  className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Conhecer a Plataforma
                </button>
                <button 
                  onClick={() => scrollToSection('contato')} 
                  className="border-2 border-blue-600 text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Solicitar Acesso
                </button>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://readdy.ai/api/search-image?query=modern%20dashboard%20interface%20showing%20import%20export%20data%20charts%20graphs%20logistics%20tracking%20international%20trade%20platform%20computer%20screen%20professional%20business%20analytics%20clean%20blue%20gray%20interface%20design&width=600&height=400&seq=hero-dashboard&orientation=landscape"
                alt="Dashboard da Plataforma Importe Tech"
                className="rounded-2xl shadow-2xl w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Nossa Plataforma */}
      <section id="plataforma" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Uma Plataforma Completa para Seus Processos
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Desenvolvemos uma solução tecnológica que centraliza e automatiza todos os aspectos das suas importações, 
              proporcionando maior eficiência e controle total sobre seus processos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div className="bg-gradient-to-br from-blue-50 to-gray-50 p-8 rounded-2xl">
              <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mb-6">
                <i className="ri-dashboard-3-line text-2xl text-white"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Dashboard Personalizado</h3>
              <p className="text-gray-600 leading-relaxed">
                Visualize todos os seus processos em andamento, prazos, custos e status em tempo real. 
                Controle total sobre suas operações em uma interface intuitiva.
              </p>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-blue-50 p-8 rounded-2xl">
              <div className="w-16 h-16 bg-gray-600 rounded-xl flex items-center justify-center mb-6">
                <i className="ri-file-text-line text-2xl text-white"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Gestão Documental</h3>
              <p className="text-gray-600 leading-relaxed">
                Centralize todos os documentos das suas importações. Upload, organização automática 
                e acesso rápido a contratos, licenças e certificados.
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-gray-50 p-8 rounded-2xl">
              <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mb-6">
                <i className="ri-calculator-line text-2xl text-white"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Calculadora Avançada</h3>
              <p className="text-gray-600 leading-relaxed">
                Simule custos, impostos e viabilidade de importação com precisão. 
                Análises detalhadas para tomada de decisão estratégica.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <img
                src="https://readdy.ai/api/search-image?query=professional%20team%20working%20together%20international%20trade%20office%20documents%20computers%20logistics%20planning%20meeting%20modern%20workspace%20business%20consulting%20import%20export%20operations&width=600&height=400&seq=team-work&orientation=landscape"
                alt="Nossa equipe trabalhando"
                className="rounded-2xl shadow-lg object-cover w-full"
              />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-900 mb-6">
                Tecnologia a Serviço da Assessoria
              </h3>
              <p className="text-lg text-gray-600 mb-6">
                Nossa plataforma não substitui nosso atendimento personalizado, ela o potencializa. 
                Combinamos a expertise humana com ferramentas tecnológicas avançadas para 
                oferecer o melhor serviço de assessoria em comércio exterior.
              </p>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <i className="ri-check-line text-blue-600 text-xl mt-1"></i>
                  <p className="text-gray-700">Acompanhamento em tempo real de todos os processos</p>
                </div>
                <div className="flex items-start space-x-3">
                  <i className="ri-check-line text-blue-600 text-xl mt-1"></i>
                  <p className="text-gray-700">Comunicação direta com nossa equipe especializada</p>
                </div>
                <div className="flex items-start space-x-3">
                  <i className="ri-check-line text-blue-600 text-xl mt-1"></i>
                  <p className="text-gray-700">Relatórios detalhados e análises personalizadas</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Serviços */}
      <section id="servicos" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Serviços Integrados na Plataforma
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Todos os nossos serviços de assessoria estão integrados na plataforma, 
              proporcionando uma experiência completa e transparente.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                <i className="ri-ship-line text-2xl text-blue-600"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Gestão de Importações</h3>
              <p className="text-gray-600">
                Acompanhe todo o processo de importação desde a cotação até a entrega, 
                com visibilidade completa de cada etapa.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center mb-6">
                <i className="ri-file-shield-line text-2xl text-gray-600"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Compliance & Licenças</h3>
              <p className="text-gray-600">
                Gestão completa de licenças, certificados e conformidade regulatória 
                com alertos automáticos de vencimento.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                <i className="ri-money-dollar-circle-line text-2xl text-blue-600"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Gestão Financeira</h3>
              <p className="text-gray-600">
                Controle de custos, pagamentos e fluxo de caixa com análises 
                detalhadas de rentabilidade por operação.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center mb-6">
                <i className="ri-global-line text-2xl text-gray-600"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Sourcing & Fornecedores</h3>
              <p className="text-gray-600">
                Gestão completa da sua rede de fornecedores com avaliações, 
                cotações comparativas e histórico de performance.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                <i className="ri-truck-line text-2xl text-blue-600"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Logística & Tracking</h3>
              <p className="text-gray-600">
                Rastreamento em tempo real de cargas, gestão de entregas 
                e otimização de rotas logísticas.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center mb-6">
                <i className="ri-bar-chart-line text-2xl text-gray-600"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Market Intelligence</h3>
              <p className="text-gray-600">
                Análises de mercado, tendências de preços e oportunidades 
                com base em dados oficiais e market intelligence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Vantagens */}
      <section id="vantagens" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Por que Escolher Nossa Plataforma?
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Desenvolvida especificamente para atender as necessidades dos nossos clientes, 
                nossa plataforma oferece vantagens únicas que você não encontrará em outras soluções.
              </p>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <i className="ri-shield-check-line text-xl text-blue-600"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Segurança Total</h3>
                    <p className="text-gray-600">
                      Seus dados estão protegidos com criptografia de nível bancário e backups automáticos. 
                      Acesso controlado e auditoria completa de todas as ações.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <i className="ri-customer-service-2-line text-xl text-blue-600"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Suporte Especializado</h3>
                    <p className="text-gray-600">
                      Nossa equipe de especialistas está sempre disponível para suporte técnico 
                      e consultoria estratégica através da plataforma.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <i className="ri-refresh-line text-xl text-blue-600"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Atualizações Constantes</h3>
                    <p className="text-gray-600">
                      Plataforma em constante evolução com novas funcionalidades baseadas 
                      no feedback dos nossos clientes e mudanças regulatórias.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <img
                src="https://readdy.ai/api/search-image?query=secure%20business%20platform%20interface%20showing%20charts%20data%20analytics%20professional%20workspace%20modern%20technology%20safety%20security%20icons%20clean%20design%20blue%20gray%20colors&width=600&height=400&seq=security-platform&orientation=landscape"
                alt="Plataforma Segura"
                className="rounded-2xl shadow-lg object-cover w-full"
              />
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-6 rounded-xl text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">99.9%</div>
                  <div className="text-sm text-gray-600">Uptime Garantido</div>
                </div>
                <div className="bg-gray-50 p-6 rounded-xl text-center">
                  <div className="text-3xl font-bold text-gray-600 mb-2">24/7</div>
                  <div className="text-sm text-gray-600">Suporte Disponível</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-gray-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Pronto para Revolucionar Suas Importações?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
            Solicite acesso à nossa plataforma e descubra como podemos otimizar 
            seus processos de importação com tecnologia de ponta e atendimento especializado.
          </p>
          <button 
            onClick={() => scrollToSection('contato')} 
            className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-bold hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            Solicitar Demonstração
          </button>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contato" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Entre em Contato
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Nossa equipe está pronta para apresentar a plataforma e discutir 
              como podemos atender suas necessidades específicas.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="ri-phone-line text-xl text-blue-600"></i>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Telefone</h3>
                  <p className="text-gray-600">(11) 99999-9999</p>
                  <p className="text-sm text-gray-500">Segunda a Sexta, 8h às 18h</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="ri-mail-line text-xl text-blue-600"></i>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">E-mail</h3>
                  <p className="text-gray-600">contato@importetech.com.br</p>
                  <p className="text-sm text-gray-500">Respondemos em até 2 horas</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="ri-map-pin-line text-xl text-blue-600"></i>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Endereço</h3>
                  <p className="text-gray-600">Av. Paulista, 1000 - São Paulo, SP</p>
                  <p className="text-sm text-gray-500">Atendimento presencial com agendamento</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Solicitar Acesso</h3>
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome Completo</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Seu nome completo"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">E-mail Corporativo</label>
                  <input 
                    type="email" 
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="seu.email@empresa.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Empresa</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nome da sua empresa"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Telefone</label>
                  <input 
                    type="tel" 
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="(11) 99999-9999"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mensagem</label>
                  <textarea 
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Conte-nos sobre suas necessidades de importação..."
                    maxLength={500}
                  ></textarea>
                  <p className="text-xs text-gray-500 mt-1">Máximo 500 caracteres</p>
                </div>
                <button 
                  type="submit" 
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  Enviar Solicitação
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <img
                src="https://static.readdy.ai/image/78b629e0819c2fa5ead857f8021c8c90/a134efa4508d2664a10ea0cb83548f83.png"
                alt="Importe Tech"
                className="h-12 w-auto object-contain mb-4 filter brightness-0 invert"
              />
              <p className="text-gray-300 mb-6 max-w-md">
                Plataforma exclusiva para gestão completa de importações, 
                desenvolvida para otimizar nossos serviços de assessoria em comércio exterior.
              </p>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors cursor-pointer">
                  <i className="ri-linkedin-fill text-lg"></i>
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors cursor-pointer">
                  <i className="ri-instagram-line text-lg"></i>
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors cursor-pointer">
                  <i className="ri-mail-line text-lg"></i>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Links Rápidos</h3>
              <ul className="space-y-2">
                <li>
                  <button onClick={() => scrollToSection('plataforma')} className="text-gray-300 hover:text-blue-400 transition-colors cursor-pointer">
                    Nossa Plataforma
                  </button>
                </li>
                <li>
                  <button onClick={() => scrollToSection('servicos')} className="text-gray-300 hover:text-blue-400 transition-colors cursor-pointer">
                    Serviços
                  </button>
                </li>
                <li>
                  <button onClick={() => scrollToSection('vantagens')} className="text-gray-300 hover:text-blue-400 transition-colors cursor-pointer">
                    Vantagens
                  </button>
                </li>
                <li>
                  <button onClick={() => scrollToSection('contato')} className="text-gray-300 hover:text-blue-400 transition-colors cursor-pointer">
                    Contato
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Contato</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-center space-x-2">
                  <i className="ri-phone-line text-sm"></i>
                  <span>(11) 99999-9999</span>
                </li>
                <li className="flex items-center space-x-2">
                  <i className="ri-mail-line text-sm"></i>
                  <span>contato@importetech.com.br</span>
                </li>
                <li className="flex items-start space-x-2">
                  <i className="ri-map-pin-line text-sm mt-1"></i>
                  <span>Av. Paulista, 1000<br />São Paulo, SP</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-400 text-sm">
              © 2024 Importe Tech. Todos os direitos reservados.
            </div>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <button onClick={() => scrollToSection('contato')} className="text-gray-400 hover:text-blue-400 text-sm transition-colors cursor-pointer">
                Política de Privacidade
              </button>
              <button onClick={() => scrollToSection('contato')} className="text-gray-400 hover:text-blue-400 text-sm transition-colors cursor-pointer">
                Termos de Uso
              </button>
              <a 
                href="https://readdy.ai/?origin=logo" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-gray-400 hover:text-blue-400 text-sm transition-colors"
              >
                Made with Readdy
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
