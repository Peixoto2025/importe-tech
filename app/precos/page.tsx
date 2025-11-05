
export default function PrecosPage() {
  return (
    <div className="min-h-screen bg-gray-100 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Preços e Planos</h1>
          <p className="text-xl text-gray-600">
            Escolha o plano ideal para sua empresa
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Básico</h3>
            <div className="text-4xl font-bold text-blue-600 mb-6">R$ 299/mês</div>
            <ul className="space-y-4 mb-8">
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                Até 50 análises por mês
              </li>
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                Suporte por email
              </li>
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                Dashboard básico
              </li>
            </ul>
            <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              Escolher Plano
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-blue-600">
            <div className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold mb-4 inline-block">
              Mais Popular
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Profissional</h3>
            <div className="text-4xl font-bold text-blue-600 mb-6">R$ 599/mês</div>
            <ul className="space-y-4 mb-8">
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                Análises ilimitadas
              </li>
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                Suporte prioritário
              </li>
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                Market Intelligence
              </li>
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                Chat IA especializado
              </li>
            </ul>
            <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              Escolher Plano
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Enterprise</h3>
            <div className="text-4xl font-bold text-blue-600 mb-6">R$ 1.299/mês</div>
            <ul className="space-y-4 mb-8">
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                Tudo do Profissional
              </li>
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                API dedicada
              </li>
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                Consultor dedicado
              </li>
              <li className="flex items-center">
                <i className="ri-check-line text-green-500 mr-3"></i>
                SLA garantido
              </li>
            </ul>
            <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              Escolher Plano
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
