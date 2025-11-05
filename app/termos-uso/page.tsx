
export default function TermosUsoPage() {
  return (
    <div className="min-h-screen bg-gray-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Termos de Uso</h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-600 mb-6">
              Esta página contém os termos e condições de uso de nossa plataforma. 
              O conteúdo será atualizado em breve com informações detalhadas sobre 
              os direitos e responsabilidades dos usuários.
            </p>
            
            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Aceitação dos Termos</h2>
            <p className="text-gray-600">
              Ao utilizar nossa plataforma, você concorda com estes termos de uso.
            </p>
            
            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Uso Permitido</h2>
            <p className="text-gray-600">
              Nossa plataforma deve ser utilizada de acordo com as leis aplicáveis 
              e estes termos de uso.
            </p>
            
            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Limitações</h2>
            <p className="text-gray-600">
              Existem certas limitações no uso de nossa plataforma que devem ser respeitadas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
