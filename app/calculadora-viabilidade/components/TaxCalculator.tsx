
'use client';

import { Card } from '@/components/ui/Card';

interface TaxCalculatorProps {
  dados: any;
  setDados: (fn: (prev: any) => any) => void;
  icmsPorUf: any;
}

export default function TaxCalculator({ dados, setDados, icmsPorUf }: TaxCalculatorProps) {
  // Obter informações da UF selecionada
  const ufSelecionada = dados.ufDesembaraco ? icmsPorUf[dados.ufDesembaraco] : null;

  return (
    <div className="space-y-6">
      {/* UF de Desembaraço */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <i className="ri-map-pin-line text-purple-600 mr-2"></i>
          UF de Desembaraço e ICMS
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estado de Desembaraço *
            </label>
            <select
              value={dados.ufDesembaraco}
              onChange={(e) => setDados(prev => ({ ...prev, ufDesembaraco: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent pr-8"
            >
              <option value="">Selecione o estado...</option>
              {Object.entries(icmsPorUf).map(([uf, info]: [string, any]) => (
                <option key={uf} value={uf}>
                  {info.bandeira} {uf} - {info.nome}
                </option>
              ))}
            </select>
          </div>

          {ufSelecionada && (
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h3 className="font-semibold text-purple-900 mb-2 flex items-center">
                <span className="text-lg mr-2">{ufSelecionada.bandeira}</span>
                {ufSelecionada.nome}
              </h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-purple-700">ICMS:</span>
                  <span className="font-semibold text-purple-900">{ufSelecionada.aliquota}%</span>
                </div>
                {ufSelecionada.fecp > 0 && (
                  <div className="flex justify-between">
                    <span className="text-purple-700">FECP:</span>
                    <span className="font-semibold text-purple-900">{ufSelecionada.fecp}%</span>
                  </div>
                )}
                <div className="border-t border-purple-300 pt-1 mt-2">
                  <div className="flex justify-between">
                    <span className="text-purple-700 font-medium">Total:</span>
                    <span className="font-bold text-purple-900">
                      {(ufSelecionada.aliquota + ufSelecionada.fecp).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Alíquotas de Importação */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <i className="ri-receipt-line text-red-600 mr-2"></i>
          Alíquotas de Importação (NCM)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              II - Imposto de Importação (%)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={dados.aliquotaII || ''}
              onChange={(e) => setDados(prev => ({ ...prev, aliquotaII: parseFloat(e.target.value) || 0 }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Ex: 14.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              IPI - Imposto sobre Produtos Industrializados (%)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={dados.aliquotaIPI || ''}
              onChange={(e) => setDados(prev => ({ ...prev, aliquotaIPI: parseFloat(e.target.value) || 0 }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Ex: 10.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              PIS - Programa de Integração Social (%)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={dados.aliquotaPIS || ''}
              onChange={(e) => setDados(prev => ({ ...prev, aliquotaPIS: parseFloat(e.target.value) || 0 }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Ex: 2.10"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              COFINS - Contribuição para Financiamento da Seguridade Social (%)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={dados.aliquotaCOFINS || ''}
              onChange={(e) => setDados(prev => ({ ...prev, aliquotaCOFINS: parseFloat(e.target.value) || 0 }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Ex: 9.65"
            />
          </div>
        </div>

        <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800">
            <i className="ri-information-line mr-1"></i>
            <strong>Auto-lookup NCM:</strong> As alíquotas são preenchidas automaticamente quando você seleciona um NCM válido.
            Você pode fazer override manual se necessário.
          </p>
        </div>
      </Card>

      {/* IOF e Impostos Adicionais */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <i className="ri-percent-line text-orange-600 mr-2"></i>
          Impostos Adicionais
        </h2>

        <div className="space-y-4">
          {/* IOF Simulação */}
          <div className="flex items-start space-x-3">
            <div className="flex items-center h-6">
              <input
                type="checkbox"
                checked={dados.iofSimulacao}
                onChange={(e) => setDados(prev => ({ ...prev, iofSimulacao: e.target.checked }))}
                className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700">
                Incluir IOF na Simulação
              </label>
              <p className="text-xs text-gray-500 mt-1">
                IOF é aplicado apenas nas simulações, não no câmbio do dia
              </p>
            </div>
            <div className="w-32">
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={dados.iofPercentual || ''}
                onChange={(e) => setDados(prev => ({ ...prev, iofPercentual: parseFloat(e.target.value) || 0.38 }))}
                disabled={!dados.iofSimulacao}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent disabled:bg-gray-100"
                placeholder="0.38"
              />
            </div>
          </div>

          {/* FECP */}
          {ufSelecionada?.fecp > 0 && (
            <div className="flex items-start space-x-3">
              <div className="flex items-center h-6">
                <input
                  type="checkbox"
                  checked={dados.fecpAtivo}
                  onChange={(e) => setDados(prev => ({ ...prev, fecpAtivo: e.target.checked }))}
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                />
              </div>
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-700">
                  FECP - Fundo Estadual de Combate à Pobreza ({ufSelecionada.nome})
                </label>
                <p className="text-xs text-gray-500 mt-1">
                  {ufSelecionada.fecp}% adicional sobre a base do ICMS
                </p>
              </div>
              <div className="w-32">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={dados.fecpPercentual || ''}
                  onChange={(e) => setDados(prev => ({ ...prev, fecpPercentual: parseFloat(e.target.value) || ufSelecionada.fecp }))}
                  disabled={!dados.fecpAtivo}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-100"
                  placeholder={ufSelecionada.fecp.toString()}
                />
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Regime Tributário */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <i className="ri-building-line text-blue-600 mr-2"></i>
          Regime Tributário e Créditos
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Regime da Empresa */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Regime da Empresa
            </label>
            <div className="space-y-2">
              {[
                { value: 'simples', label: 'Simples Nacional', desc: 'Não aproveita créditos tributários' },
                { value: 'presumido', label: 'Lucro Presumido', desc: 'Aproveita créditos limitados' },
                { value: 'real', label: 'Lucro Real', desc: 'Aproveita todos os créditos elegíveis' }
              ].map((regime) => (
                <div key={regime.value} className="flex items-start space-x-3">
                  <div className="flex items-center h-6">
                    <input
                      type="radio"
                      name="regime"
                      value={regime.value}
                      checked={dados.regime === regime.value}
                      onChange={(e) => setDados(prev => ({ ...prev, regime: e.target.value }))}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-900">
                      {regime.label}
                    </label>
                    <p className="text-xs text-gray-500">{regime.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Créditos Possíveis */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Créditos Possíveis
              {dados.regime === 'simples' && (
                <span className="text-xs text-red-600 ml-2">(Indisponíveis no Simples)</span>
              )}
            </label>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="flex items-center h-6">
                  <input
                    type="checkbox"
                    checked={dados.creditoPisCofins}
                    onChange={(e) => setDados(prev => ({ ...prev, creditoPisCofins: e.target.checked }))}
                    disabled={dados.regime === 'simples'}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900">
                    PIS/COFINS
                  </label>
                  <p className="text-xs text-gray-500">Aproveita ~85% dos créditos</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex items-center h-6">
                  <input
                    type="checkbox"
                    checked={dados.creditoICMS}
                    onChange={(e) => setDados(prev => ({ ...prev, creditoICMS: e.target.checked }))}
                    disabled={dados.regime === 'simples'}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900">
                    ICMS
                  </label>
                  <p className="text-xs text-gray-500">Se contribuinte e produto gera crédito (~90%)</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex items-center h-6">
                  <input
                    type="checkbox"
                    checked={dados.creditoIPI}
                    onChange={(e) => setDados(prev => ({ ...prev, creditoIPI: e.target.checked }))}
                    disabled={dados.regime === 'simples'}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900">
                    IPI
                  </label>
                  <p className="text-xs text-gray-500">Industrial/atacadista com crédito (~80%)</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Margem Desejada */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Margem Desejada para Sugestão de Preço (%)
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={dados.margemDesejada || ''}
              onChange={(e) => setDados(prev => ({ ...prev, margemDesejada: parseFloat(e.target.value) || 20 }))}
              className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="20.0"
            />
            <div className="flex space-x-2">
              {[20, 30, 40].map((margem) => (
                <button
                  key={margem}
                  onClick={() => setDados(prev => ({ ...prev, margemDesejada: margem }))}
                  className={`px-3 py-1 rounded text-sm whitespace-nowrap ${
                    dados.margemDesejada === margem
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {margem}%
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Use para calcular preço sugerido: custo_líquido ÷ (1 - margem%)
          </p>
        </div>
      </Card>
    </div>
  );
}
