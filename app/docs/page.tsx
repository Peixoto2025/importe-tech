
export default function DocsPage() {
  return (
    <div className="min-h-screen bg-gray-100 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Documentação</h1>
          <p className="text-xl text-gray-600">
            Guias e referências para usar nossa plataforma
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <i className="ri-book-line text-blue-600 text-xl"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Primeiros Passos</h3>
            <p className="text-gray-600 mb-4">
              Aprenda como configurar sua conta e fazer sua primeira importação.
            </p>
            <a href="#" className="text-blue-600 font-semibold hover:text-blue-700">
              Ler mais →
            </a>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <i className="ri-calculator-line text-green-600 text-xl"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Calculadora</h3>
            <p className="text-gray-600 mb-4">
              Guia completo sobre como usar nossa calculadora de viabilidade.
            </p>
            <a href="#" className="text-blue-600 font-semibold hover:text-blue-700">
              Ler mais →
            </a>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <i className="ri-code-line text-purple-600 text-xl"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">API</h3>
            <p className="text-gray-600 mb-4">
              Documentação técnica para integração via API.
            </p>
            <a href="#" className="text-blue-600 font-semibold hover:text-blue-700">
              Ler mais →
            </a>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
              <i className="ri-question-line text-red-600 text-xl"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">FAQ</h3>
            <p className="text-gray-600 mb-4">
              Respostas para as perguntas mais frequentes.
            </p>
            <a href="#" className="text-blue-600 font-semibold hover:text-blue-700">
              Ler mais →
            </a>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
              <i className="ri-tools-line text-yellow-600 text-xl"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Integrações</h3>
            <p className="text-gray-600 mb-4">
              Como integrar com sistemas ERP e outras ferramentas.
            </p>
            <a href="#" className="text-blue-600 font-semibold hover:text-blue-700">
              Ler mais →
            </a>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <i className="ri-customer-service-line text-indigo-600 text-xl"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Suporte</h3>
            <p className="text-gray-600 mb-4">
              Como entrar em contato e obter ajuda de nossa equipe.
            </p>
            <a href="#" className="text-blue-600 font-semibold hover:text-blue-700">
              Ler mais →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
