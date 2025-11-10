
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
            <div className="flex items-center space-x-4">
              <Link
                href="/auth/login"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors whitespace-nowrap"
              >
                Entrar
              </Link>
              <Link
                href="/auth/signup"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Criar Conta
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-24 lg:py-32">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-indigo-600/10 to-purple-600/5"></div>
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-400/10 rounded-full blur-2xl -translate-x-1/2 -translate-y-1/2"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10">
              <div className="space-y-6">
                <div className="inline-flex items-center px-4 py-2 bg-blue-100/80 backdrop-blur-sm rounded-full text-blue-700 text-sm font-medium border border-blue-200/50">
                  <i className="ri-rocket-line mr-2"></i>
                  Plataforma Líder em Comércio Exterior
                </div>
                
                <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 leading-tight">
                  Revolucione seu
                  <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent block">
                    Processo de Importação
                  </span>
                </h1>
                
                <p className="text-xl lg:text-2xl text-gray-600 leading-relaxed font-light">
                  A plataforma mais avançada para gestão completa de importações e exportações. 
                  <span className="font-medium text-gray-800">Calcule viabilidade, gerencie documentos e otimize processos</span> 
                  com inteligência artificial e automação.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-6">
                <Link href="/auth/signup">
                  <button className="group relative bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-10 py-5 text-lg font-semibold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 whitespace-nowrap">
                    <span className="relative z-10 flex items-center">
                      Começar Gratuitamente
                      <i className="ri-arrow-right-line ml-2 group-hover:translate-x-1 transition-transform"></i>
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-indigo-700 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </button>
                </Link>
                
                <Link href="/calculadora-viabilidade">
                  <button className="group border-2 border-gray-300 hover:border-blue-5 text-gray-700 hover:text-blue-600 bg-white/80 backdrop-blur-sm hover:bg-blue-50/80 px-10 py-5 text-lg font-semibold rounded-2xl transition-all duration-300 transform hover:-translate-y-1 whitespace-nowrap shadow-lg hover:shadow-xl">
                    <span className="flex items-center">
                      <i className="ri-calculator-line mr-2"></i>
                      Testar Calculadora
                    </span>
                  </button>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8">
                <div className="flex items-center space-x-3 bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/50">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-5 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="ri-check-line text-white text-lg"></i>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Gratuito</div>
                    <div className="text-sm text-gray-600">Para começar</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/50">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-5 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="ri-customer-service-2-line text-white text-lg"></i>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Suporte 24/7</div>
                    <div className="text-sm text-gray-600">Especializado</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/50">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-5 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="ri-shield-check-line text-white text-lg"></i>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">100% Seguro</div>
                    <div className="text-sm text-gray-600">Certificado</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="lg:pl-8 relative">
              <div className="relative">
                {/* Dashboard Preview Card */}
                <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/50 p-8 transform rotate-2 hover:rotate-0 transition-transform duration-500">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      </div>
                      <div className="text-sm text-gray-500">Dashboard</div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="h-4 bg-gradient-to-r from-blue-200 to-blue-100 rounded-full"></div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="h-16 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100"></div>
                        <div className="h-16 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-100"></div>
                      </div>
                      <div className="h-3 bg-gray-100 rounded-full w-3/4"></div>
                      <div className="h-3 bg-gray-100 rounded-full w-1/2"></div>
                    </div>
                  </div>
                </div>
                
                {/* Floating Elements */}
                <div className="absolute -top-6 -right-6 w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl shadow-lg flex items-center justify-center transform rotate-12 hover:rotate-0 transition-transform duration-300">
                  <i className="ri-bar-chart-line text-white text-2xl"></i>
                </div>
                
                <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl shadow-lg flex items-center justify-center transform -rotate-12 hover:rotate-0 transition-transform duration-300">
                  <i className="ri-check-line text-white text-lg"></i>
                </div>
                
                <div className="absolute top-1/2 -right-8 w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg shadow-lg transform rotate-45 hover:rotate-0 transition-transform duration-300"></div>
              </div>
            </div>
          </div>
          
          {/* Stats Section */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">500+</div>
              <div className="text-gray-600 font-medium">Empresas Atendidas</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">99.9%</div>
              <div className="text-gray-600 font-medium">Uptime Garantido</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">24/7</div>
              <div className="text-gray-600 font-medium">Suporte Disponível</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent mb-2">R$ 2M+</div>
              <div className="text-gray-600 font-medium">Economizados</div>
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
                com alerta automáticos de vencimento.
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
                src="https://readdy.ai/api/search-image?query=professional%20business%20team%20working%20together%20in%20modern%20office%20environment%20analyzing%20financial%20data%20and%20security%20protocols%20diverse%20group%20of%20business%20professionals%20collaborating%20on%20secure%20platform%20development%20natural%20lighting%20corporate%20workspace%20realistic%20photography&width=600&height=400&seq=security-team-real&orientation=landscape"
                alt="Equipe Profissional Trabalhando"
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-5 00 focus:border-transparent"
                    placeholder="Nome da sua empresa"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mensagem</label>
                  <textarea 
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Conte-nos sobre sua empresa e necessidades"
                  ></textarea>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Solicitar Acesso
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
