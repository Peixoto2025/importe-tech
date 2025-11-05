'use client'

interface RegimeSelectorProps {
  regime: 'simples' | 'presumido' | 'real'
  onRegimeChange: (regime: 'simples' | 'presumido' | 'real') => void
}

export function RegimeSelector({ regime, onRegimeChange }: RegimeSelectorProps) {
  const regimes = [
    {
      id: 'simples' as const,
      nome: 'Simples Nacional',
      descricao: 'Tributação simplificada com alíquota única',
      vantagens: ['Menos burocracia', 'Alíquota unificada', 'Sem créditos de PIS/COFINS'],
      cor: 'bg-green-50 border-green-200',
      icon: 'ri-leaf-line text-green-500'
    },
    {
      id: 'presumido' as const,
      nome: 'Lucro Presumido',
      descricao: 'Base de cálculo presumida sobre faturamento',
      vantagens: ['Créditos parciais', 'Simplicidade média', 'Menor carga para alguns casos'],
      cor: 'bg-blue-50 border-blue-200',
      icon: 'ri-calculator-line text-blue-500'
    },
    {
      id: 'real' as const,
      nome: 'Lucro Real',
      descricao: 'Tributação sobre lucro efetivo com todos os créditos',
      vantagens: ['Créditos integrais', 'Mais vantajoso para importação', 'Compensação de prejuízos'],
      cor: 'bg-purple-50 border-purple-200',
      icon: 'ri-trophy-line text-purple-500'
    }
  ]

  return (
    <div className="bg-indigo-50 rounded-lg p-6">
      <h4 className="font-medium text-gray-900 mb-4 flex items-center">
        <i className="ri-building-line mr-2 text-indigo-500"></i>
        Regime Tributário da Empresa
      </h4>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {regimes.map((r) => (
          <div
            key={r.id}
            onClick={() => onRegimeChange(r.id)}
            className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
              regime === r.id
                ? 'border-red-500 bg-red-50'
                : r.cor + ' hover:border-indigo-300'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <i className={`${r.icon} mr-2 text-lg`}></i>
                <h5 className="font-semibold text-gray-900">{r.nome}</h5>
              </div>
              {regime === r.id && (
                <i className="ri-check-line text-red-500"></i>
              )}
            </div>

            <p className="text-sm text-gray-600 mb-3">{r.descricao}</p>

            <div className="space-y-1">
              {r.vantagens.map((vantagem, index) => (
                <div key={index} className="flex items-center text-xs text-gray-500">
                  <i className="ri-check-line mr-1 text-green-500"></i>
                  <span>{vantagem}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-4 bg-indigo-100 rounded-lg">
        <h5 className="font-medium text-indigo-900 mb-2">Impacto no Cálculo de Créditos:</h5>
        <div className="text-sm text-indigo-800 space-y-1">
          {regime === 'simples' && (
            <p>• <strong>Simples Nacional:</strong> Sem direito a créditos de PIS/COFINS/ICMS nas importações</p>
          )}
          {regime === 'presumido' && (
            <p>• <strong>Lucro Presumido:</strong> Créditos parciais de PIS/COFINS (≈50% do valor pago)</p>
          )}
          {regime === 'real' && (
            <p>• <strong>Lucro Real:</strong> Direito integral aos créditos de PIS/COFINS/ICMS, reduzindo custo efetivo</p>
          )}
        </div>
      </div>
    </div>
  )
}