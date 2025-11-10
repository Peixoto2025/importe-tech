
'use client';

interface ContainerLoaderProps {
  message?: string;
}

function ContainerLoader({ message = "Carregando..." }: ContainerLoaderProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        {/* Container Principal */}
        <div className="relative mb-8">
          <div className="w-32 h-24 bg-orange-400 rounded-lg shadow-lg relative overflow-hidden border-4 border-orange-500">
            {/* Tampa do Container */}
            <div className="absolute top-0 left-0 w-full h-3 bg-orange-500 rounded-t"></div>
            
            {/* Caixas sendo carregadas */}
            <div className="absolute bottom-2 left-2 flex space-x-1">
              {[1, 2, 3, 4].map((box, index) => (
                <div
                  key={box}
                  className="w-4 h-4 bg-amber-600 rounded-sm shadow-sm animate-bounce"
                  style={{
                    animationDelay: `${index * 0.2}s`,
                    animationDuration: '1s'
                  }}
                ></div>
              ))}
            </div>
            
            {/* Caixas caindo de cima */}
            <div className="absolute top-6 left-1/2 transform -translate-x-1/2">
              {[1, 2].map((box, index) => (
                <div
                  key={`falling-${box}`}
                  className="w-3 h-3 bg-amber-700 rounded-sm mb-1 animate-pulse"
                  style={{
                    animationDelay: `${index * 0.5}s`,
                    animationDuration: '1.5s'
                  }}
                ></div>
              ))}
            </div>
            
            {/* Detalhes do Container */}
            <div className="absolute right-1 top-1/2 transform -translate-y-1/2">
              <div className="w-1 h-8 bg-orange-600 rounded-full"></div>
            </div>
          </div>
          
          {/* Guindaste/Gancho */}
          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
            <div className="w-1 h-8 bg-gray-600 animate-pulse"></div>
            <div className="w-4 h-2 bg-gray-700 rounded-full -mt-1 -ml-1.5"></div>
          </div>
        </div>

        {/* Indicadores de Progresso */}
        <div className="flex justify-center space-x-2 mb-6">
          {[1, 2, 3].map((dot, index) => (
            <div
              key={dot}
              className="w-3 h-3 bg-orange-400 rounded-full animate-pulse"
              style={{
                animationDelay: `${index * 0.3}s`,
                animationDuration: '1.2s'
              }}
            ></div>
          ))}
        </div>

        {/* Texto de Carregamento */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gray-700 animate-pulse">
            {message}
          </h3>
          <p className="text-sm text-gray-500 animate-pulse">
            Organizando suas informações...
          </p>
        </div>

        {/* Barra de Progresso Animada */}
        <div className="mt-6 w-64 mx-auto">
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full animate-[loading_2s_ease-in-out_infinite]"></div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes loading {
          0% {
            width: 0%;
            transform: translateX(-100%);
          }
          50% {
            width: 100%;
            transform: translateX(0%);
          }
          100% {
            width: 0%;
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}

// Exportar como default e named export
export default ContainerLoader;
export { ContainerLoader };
