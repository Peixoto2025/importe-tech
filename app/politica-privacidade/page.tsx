
export default function PoliticaPrivacidadePage() {
  return (
    <div className="min-h-screen bg-gray-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Política de Privacidade</h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-600 mb-6">
              Esta página contém informações sobre nossa política de privacidade. 
              O conteúdo será atualizado em breve com informações detalhadas sobre 
              como coletamos, usamos e protegemos seus dados pessoais.
            </p>
            
            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Informações Coletadas</h2>
            <p className="text-gray-600">
              Coletamos informações necessárias para fornecer nossos serviços de forma eficiente e segura.
            </p>
            
            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Uso das Informações</h2>
            <p className="text-gray-600">
              Utilizamos as informações coletadas para melhorar nossos serviços e proporcionar 
              uma melhor experiência aos usuários.
            </p>
            
            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Proteção de Dados</h2>
            <p className="text-gray-600">
              Implementamos medidas de segurança adequadas para proteger suas informações pessoais.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
