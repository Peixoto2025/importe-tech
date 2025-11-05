'use client';

import { useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

export default function CostCalculator() {
  const [calculatorType, setCalculatorType] = useState<'embedded' | 'custom'>('custom');
  const [formData, setFormData] = useState({
    productValue: '',
    quantity: '',
    weight: '',
    volume: '',
    origin: 'China',
    destination: 'Brasil',
    incoterm: 'FOB',
    ncm: '',
    transportMode: 'maritimo'
  });
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const calculateCosts = async () => {
    setLoading(true);
    try {
      // Simulação de cálculo de custos de importação
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const productValue = parseFloat(formData.productValue) || 0;
      const quantity = parseInt(formData.quantity) || 1;
      const weight = parseFloat(formData.weight) || 0;
      const totalValue = productValue * quantity;
      
      // Cálculos baseados em regras reais de importação
      const exchangeRate = 5.85;
      const importTax = totalValue * 0.60; // II (60% média)
      const ipi = (totalValue + importTax) * 0.10; // IPI (10% média)
      const pis = (totalValue + importTax + ipi) * 0.0165; // PIS (1.65%)
      const cofins = (totalValue + importTax + ipi) * 0.076; // COFINS (7.6%)
      const icms = (totalValue + importTax + ipi + pis + cofins) * 0.18; // ICMS (18% média)
      
      const internationalFreight = formData.transportMode === 'maritimo' ? weight * 0.5 : weight * 4;
      const insurance = totalValue * 0.005; // 0.5%
      const nationalFreight = weight * 2;
      const customs = 350;
      const storage = weight * 0.8;
      const documentation = 800;
      
      const totalTaxes = importTax + ipi + pis + cofins + icms;
      const totalLogistics = internationalFreight + insurance + nationalFreight + customs + storage + documentation;
      const totalCostUSD = totalValue + internationalFreight + insurance;
      const totalCostBRL = (totalCostUSD * exchangeRate) + totalTaxes + nationalFreight + customs + storage + documentation;
      
      const calculatedResults = {
        productValue: totalValue,
        taxes: {
          importTax,
          ipi,
          pis,
          cofins,
          icms,
          total: totalTaxes
        },
        logistics: {
          internationalFreight,
          insurance,
          nationalFreight,
          customs,
          storage,
          documentation,
          total: totalLogistics
        },
        summary: {
          totalCostUSD,
          totalCostBRL,
          costPerUnit: totalCostBRL / quantity,
          effectiveRate: (totalCostBRL / totalValue - exchangeRate) / exchangeRate * 100
        }
      };
      
      setResults(calculatedResults);
    } catch (error) {
      console.error('Erro no cálculo:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = () => {
    alert('Exportando cálculo para PDF...');
  };

  const saveCalculation = () => {
    alert('Cálculo salvo no histórico!');
  };

  if (calculatorType === 'embedded') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Calculadora de Custos de Importação</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCalculatorType('custom')}
          >
            <i className="ri-edit-line mr-2"></i>
            Usar Calculadora Customizada
          </Button>
        </div>
        
        <Card className="p-0 overflow-hidden">
          <iframe
            src="https://iedwycnp.manus.space/"
            width="100%"
            height="800"
            frameBorder="0"
            className="w-full"
            title="Calculadora de Custos de Importação"
          />
        </Card>
        
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Calculadora fornecida por Manus.space
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Calculadora de Custos de Importação</h2>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCalculatorType('embedded')}
          >
            <i className="ri-external-link-line mr-2"></i>
            Usar Manus.space
          </Button>
          {results && (
            <>
              <Button variant="outline" size="sm" onClick={exportToPDF}>
                <i className="ri-download-line mr-2"></i>
                PDF
              </Button>
              <Button variant="outline" size="sm" onClick={saveCalculation}>
                <i className="ri-save-line mr-2"></i>
                Salvar
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Dados do Produto">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Valor do Produto (USD) *
                </label>
                <input
                  type="number"
                  name="productValue"
                  value={formData.productValue}
                  onChange={handleInputChange}
                  placeholder="Ex: 25.00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantidade *
                </label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  placeholder="Ex: 1000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Peso Total (kg) *
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="Ex: 500"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Volume (m³)
                </label>
                <input
                  type="number"
                  name="volume"
                  value={formData.volume}
                  onChange={handleInputChange}
                  placeholder="Ex: 2.5"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Código NCM
              </label>
              <input
                type="text"
                name="ncm"
                value={formData.ncm}
                onChange={handleInputChange}
                placeholder="Ex: 8517.12.31"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Origem
                </label>
                <select
                  name="origin"
                  value={formData.origin}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                >
                  <option value="China">China</option>
                  <option value="EUA">Estados Unidos</option>
                  <option value="Alemanha">Alemanha</option>
                  <option value="Coreia">Coreia do Sul</option>
                  <option value="Japao">Japão</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Modal de Transporte
                </label>
                <select
                  name="transportMode"
                  value={formData.transportMode}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                >
                  <option value="maritimo">Marítimo</option>
                  <option value="aereo">Aéreo</option>
                  <option value="terrestre">Terrestre</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Incoterm
              </label>
              <select
                name="incoterm"
                value={formData.incoterm}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
              >
                <option value="FOB">FOB - Free on Board</option>
                <option value="CIF">CIF - Cost, Insurance and Freight</option>
                <option value="EXW">EXW - Ex Works</option>
                <option value="FCA">FCA - Free Carrier</option>
              </select>
            </div>

            <Button
              onClick={calculateCosts}
              className="w-full"
              loading={loading}
              disabled={!formData.productValue || !formData.quantity || !formData.weight}
            >
              <i className="ri-calculator-line mr-2"></i>
              Calcular Custos
            </Button>
          </div>
        </Card>

        <Card title="Resultado do Cálculo">
          {!results ? (
            <div className="text-center py-12">
              <i className="ri-calculator-line text-6xl text-gray-300 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aguardando Cálculo
              </h3>
              <p className="text-gray-600">
                Preencha os dados do produto e clique em "Calcular Custos"
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Resumo */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-3">Resumo Final</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-blue-700">Custo Total (USD):</p>
                    <p className="font-bold text-blue-900">USD {results.summary.totalCostUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                  </div>
                  <div>
                    <p className="text-blue-700">Custo Total (BRL):</p>
                    <p className="font-bold text-blue-900">R$ {results.summary.totalCostBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  </div>
                  <div>
                    <p className="text-blue-700">Custo por Unidade:</p>
                    <p className="font-bold text-blue-900">R$ {results.summary.costPerUnit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  </div>
                  <div>
                    <p className="text-blue-700">Taxa Efetiva:</p>
                    <p className="font-bold text-blue-900">{results.summary.effectiveRate.toFixed(1)}% acima do câmbio</p>
                  </div>
                </div>
              </div>

              {/* Detalhamento de Impostos */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Impostos e Taxas</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Imposto de Importação (II):</span>
                    <span>R$ {results.taxes.importTax.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IPI:</span>
                    <span>R$ {results.taxes.ipi.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>PIS:</span>
                    <span>R$ {results.taxes.pis.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>COFINS:</span>
                    <span>R$ {results.taxes.cofins.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ICMS:</span>
                    <span>R$ {results.taxes.icms.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between font-semibold border-t pt-2">
                    <span>Total de Impostos:</span>
                    <span>R$ {results.taxes.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              {/* Detalhamento Logístico */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Custos Logísticos</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Frete Internacional:</span>
                    <span>USD {results.logistics.internationalFreight.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Seguro:</span>
                    <span>USD {results.logistics.insurance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Frete Nacional:</span>
                    <span>R$ {results.logistics.nationalFreight.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Despachante:</span>
                    <span>R$ {results.logistics.customs.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Armazenagem:</span>
                    <span>R$ {results.logistics.storage.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Documentação:</span>
                    <span>R$ {results.logistics.documentation.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}