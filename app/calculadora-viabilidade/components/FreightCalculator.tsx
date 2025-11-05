
'use client'

import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface FreightCalculatorProps {
  dados: any
  setDados: (fn: (prev: any) => any) => void
  aplicarSugestoesOrigem: () => void
}

export default function FreightCalculator({ dados, setDados, aplicarSugestoesOrigem }: FreightCalculatorProps) {
  // Cálculo automático do frete LCL
  const calcularFreteAutomatico = () => {
    if (dados.modoFrete === 'lcl') {
      const freteCbm = dados.rateCbmUsd * dados.volumeTotalCbm
      const freteTon = dados.rateTonUsd * (dados.pesoTotalKg / 1000)
      return Math.max(freteCbm, freteTon, dados.minimoUsd)
    }
    return dados.freteUsd || 0
  }

  const freteCalculado = calcularFreteAutomatico()
  // AFRMM alterado para 8% conforme solicitado
  const afrmmValue = dados.afrmm ? freteCalculado * 0.08 : 0

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
        <i className="ri-ship-line text-cyan-600 mr-2"></i>
        Frete e Seguro
      </h2>

      <div className="space-y-6">
        {/* Tipo de Frete */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Modo de Frete
          </label>
          <div className="flex space-x-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="modoFrete"
                value="lcl"
                checked={dados.modoFrete === 'lcl'}
                onChange={(e) => setDados(prev => ({ ...prev, modoFrete: e.target.value }))}
                className="mr-2 text-cyan-600 focus:ring-cyan-500"
              />
              <span>LCL (Rate/CBM, Rate/TON, Mínimo)</span>
            </label>

            <label className="flex items-center">
              <input
                type="radio"
                name="modoFrete"
                value="valor"
                checked={dados.modoFrete === 'valor'}
                onChange={(e) => setDados(prev => ({ ...prev, modoFrete: e.target.value }))}
                className="mr-2 text-cyan-600 focus:ring-cyan-500"
              />
              <span>Valor Fixo</span>
            </label>
          </div>
        </div>

        {dados.modoFrete === 'lcl' ? (
          /* Modo LCL */
          <div className="bg-cyan-50 rounded-lg p-4">
            <h3 className="font-medium text-cyan-900 mb-4">Configuração LCL</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rate por CBM (USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={dados.rateCbmUsd || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, rateCbmUsd: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  placeholder="150.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rate por TON (USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={dados.rateTonUsd || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, rateTonUsd: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  placeholder="350.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mínimo (USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={dados.minimoUsd || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, minimoUsd: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  placeholder="300.00"
                />
              </div>
            </div>

            {/* Cálculo Automático */}
            <div className="bg-cyan-100 rounded-lg p-4">
              <h4 className="font-medium text-cyan-900 mb-3">Cálculo Automático</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                <div className="text-center">
                  <p className="text-cyan-700">Por CBM</p>
                  <p className="font-bold text-cyan-900">
                    USD {((dados.rateCbmUsd || 0) * (dados.volumeTotalCbm || 0)).toFixed(2)}
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-cyan-700">Por TON</p>
                  <p className="font-bold text-cyan-900">
                    USD {((dados.rateTonUsd || 0) * ((dados.pesoTotalKg || 0) / 1000)).toFixed(2)}
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-cyan-700">Mínimo</p>
                  <p className="font-bold text-cyan-900">
                    USD {(dados.minimoUsd || 0).toFixed(2)}
                  </p>
                </div>

                <div className="text-center border-l-2 border-cyan-300 pl-4">
                  <p className="text-cyan-700">Frete Final</p>
                  <p className="text-xl font-bold text-cyan-900">
                    USD {freteCalculado.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Modo Valor */
          <div className="bg-cyan-50 rounded-lg p-4">
            <h3 className="font-medium text-cyan-900 mb-4">Valor do Frete</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor do Frete (USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={dados.freteUsd || ''}
                onChange={(e) => setDados(prev => ({ ...prev, freteUsd: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                placeholder="2500.00"
              />
            </div>
          </div>
        )}

        {/* Seguro */}
        <div className="bg-green-50 rounded-lg p-4">
          <h3 className="font-medium text-green-900 mb-4">Seguro</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Tipo de Seguro
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="seguroTipo"
                    value="valor"
                    checked={dados.seguroTipo === 'valor'}
                    onChange={(e) => setDados(prev => ({ ...prev, seguroTipo: e.target.value }))}
                    className="mr-2 text-green-600 focus:ring-green-500"
                  />
                  <span>Valor fixo (USD)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="seguroTipo"
                    value="percentual"
                    checked={dados.seguroTipo === 'percentual'}
                    onChange={(e) => setDados(prev => ({ ...prev, seguroTipo: e.target.value }))}
                    className="mr-2 text-green-600 focus:ring-green-500"
                  />
                  <span>Percentual sobre FOB</span>
                </label>
              </div>
            </div>

            <div>
              {dados.seguroTipo === 'valor' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valor do Seguro (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={dados.seguroValorUsd || ''}
                    onChange={(e) => setDados(prev => ({ ...prev, seguroValorUsd: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="250.00"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Percentual sobre FOB (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={dados.seguroPercentual || ''}
                    onChange={(e) => setDados(prev => ({ ...prev, seguroPercentual: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="0.50"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AFRMM - Atualizado para 8% */}
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-blue-900 flex items-center">
              <i className="ri-anchor-line mr-2"></i>
              AFRMM (8% do frete marítimo)
            </h3>
            
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={dados.afrmm}
                onChange={(e) => setDados(prev => ({ ...prev, afrmm: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-blue-700">Incluir AFRMM</span>
            </label>
          </div>

          {dados.afrmm && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-sm text-blue-700">Frete Base</p>
                <p className="font-bold text-blue-900">
                  USD {freteCalculado.toFixed(2)}
                </p>
              </div>

              <div className="text-center">
                <p className="text-sm text-blue-700">AFRMM (8%)</p>
                <p className="font-bold text-blue-900">
                  USD {afrmmValue.toFixed(2)}
                </p>
              </div>

              <div className="text-center border-l-2 border-blue-300 pl-4">
                <p className="text-sm text-blue-700">Total</p>
                <p className="text-xl font-bold text-blue-900">
                  USD {(freteCalculado + afrmmValue).toFixed(2)}
                </p>
              </div>
            </div>
          )}

          <div className="mt-3 p-3 bg-blue-100 rounded-lg">
            <p className="text-sm text-blue-800">
              <i className="ri-information-line mr-1"></i>
              <strong>AFRMM:</strong> Adicional de 8% sobre frete marítimo (atualizado). 
              {dados.afrmm ? ' Incluído no cálculo.' : ' Desativado (padrão).'}
            </p>
          </div>
        </div>
      </div>
    </Card>
  )
}
