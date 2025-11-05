
'use client';

import { useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Link from 'next/link';
import Header from '../../components/Header';
import ConsultorContactModal from '../../components/ConsultorContactModal';
import StatusMessaging from '../../components/StatusMessaging';

export default function CambioPage() {
  const [simulationData, setSimulationData] = useState({
    amount: '',
    currency: 'USD',
    operation: 'buy'
  });
  const [simulationResult, setSimulationResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showConsultorModal, setShowConsultorModal] = useState(false);

  const user = {
    name: 'João Silva',
    plan: 'Prata',
    type: 'client' as const
  };

  const exchangeRates = {
    USD: { buy: 5.85, sell: 5.88 },
    EUR: { buy: 6.32, sell: 6.36 },
    GBP: { buy: 7.15, sell: 7.20 },
    CNY: { buy: 0.82, sell: 0.84 }
  };

  const handleSimulation = async () => {
    if (!simulationData.amount) return;

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      const amount = parseFloat(simulationData.amount);
      const rate = exchangeRates[simulationData.currency as keyof typeof exchangeRates];
      const exchangeRate = simulationData.operation === 'buy' ? rate.buy : rate.sell;
      const totalBRL = amount * exchangeRate;
      const iof = totalBRL * 0.0038;
      const spread = totalBRL * 0.01;
      const totalWithFees = totalBRL + iof + spread;

      setSimulationResult({
        amount,
        currency: simulationData.currency,
        operation: simulationData.operation,
        exchangeRate,
        totalBRL,
        iof,
        spread,
        totalWithFees
      });
    } catch (error) {
      console.error('Erro na simulação:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppRedirect = () => {
    const whatsappUrl = "https://api.whatsapp.com/send/?phone=8613481694048&text=Ol%C3%A1%21+Gostaria+de+falar+com+um+consultor+especializado+em+importa%C3%A7%C3%A3o.+Preciso+de+ajuda+com+meu+processo+de+importa%C3%A7%C3%A3o.&type=phone_number&app_absent=0";
    window.open(whatsappUrl, '_blank');
  };

  const renderDocumentsUnderAnalysis = () => (
    <div className="text-center py-12">
      <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <i className="ri-time-line text-3xl text-yellow-600"></i>
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Documentos em Análise</h2>
      <p className="text-gray-600 mb-8 max-w-md mx-auto">
        Seus documentos estão sendo analisados pela nossa equipe. O processo leva até 2 dias úteis.
      </p>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto mb-8">
        <h3 className="font-semibold text-blue-900 mb-4">Enquanto isso, você pode:</h3>
        <div className="space-y-3 text-sm text-blue-800">
          <div className="flex items-center space-x-2">
            <i className="ri-calculator-line text-blue-600"></i>
            <span>Fazer simulações de câmbio</span>
          </div>
          <div className="flex items-center space-x-2">
            <i className="ri-eye-line text-blue-600"></i>
            <span>Acompanhar cotações em tempo real</span>
          </div>
          <div className="flex items-center space-x-2">
            <i className="ri-bookmark-line text-blue-600"></i>
            <span>Salvar simulações para depois</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Operações de Câmbio</h1>
              <p className="text-gray-600">Simule e realize suas operações de câmbio com as melhores taxas</p>
            </div>
            
            <div className="flex space-x-3">
              <Button
                onClick={() => setShowConsultorModal(true)}
                className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 whitespace-nowrap"
              >
                <i className="ri-customer-service-2-line"></i>
                <span>Falar com Consultor</span>
              </Button>
              
              <Button
                onClick={handleWhatsAppRedirect}
                className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 whitespace-nowrap"
              >
                <i className="ri-whatsapp-line"></i>
                <span>WhatsApp</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Status Messaging Component */}
        <div className="mb-8">
          <StatusMessaging accountStatus="under_review" />
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-4">
              <i className="ri-exchange-dollar-line text-green-600 text-xl"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">USD/BRL</h3>
            <p className="text-2xl font-bold text-green-600">R$ 5,85</p>
            <p className="text-xs text-gray-500">Compra • Tempo real</p>
          </Card>

          <Card className="text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-4">
              <i className="ri-money-euro-circle-line text-blue-600 text-xl"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">EUR/BRL</h3>
            <p className="text-2xl font-bold text-blue-600">R$ 6,32</p>
            <p className="text-xs text-gray-500">Compra • Tempo real</p>
          </Card>

          <Card className="text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-4">
              <i className="ri-money-pound-circle-line text-purple-600 text-xl"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">GBP/BRL</h3>
            <p className="text-2xl font-bold text-purple-600">R$ 7,15</p>
            <p className="text-xs text-gray-500">Compra • Tempo real</p>
          </Card>

          <Card className="text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-lg mx-auto mb-4">
              <i className="ri-exchange-cny-line text-red-600 text-xl"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">CNY/BRL</h3>
            <p className="text-2xl font-bold text-red-600">R$ 0,82</p>
            <p className="text-xs text-gray-500">Compra • Tempo real</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Simulador de Câmbio */}
          <div className="lg:col-span-2">
            <Card>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Simulador de Câmbio</h2>
                <p className="text-gray-600">Simule suas operações e veja os custos envolvidos</p>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Valor
                    </label>
                    <input
                      type="number"
                      value={simulationData.amount}
                      onChange={(e) => setSimulationData({ ...simulationData, amount: e.target.value })}
                      placeholder="Digite o valor"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Moeda
                    </label>
                    <div className="relative">
                      <select
                        value={simulationData.currency}
                        onChange={(e) => setSimulationData({ ...simulationData, currency: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                      >
                        <option value="USD">Dólar Americano (USD)</option>
                        <option value="EUR">Euro (EUR)</option>
                        <option value="GBP">Libra Esterlina (GBP)</option>
                        <option value="CNY">Yuan Chinês (CNY)</option>
                      </select>
                      <i className="ri-arrow-down-s-line absolute right-2 top-3 pointer-events-none"></i>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Operação
                  </label>
                  <div className="flex space-x-4">
                    <button
                      onClick={() => setSimulationData({ ...simulationData, operation: 'buy' })}
                      className={`flex-1 py-3 px-4 rounded-lg border transition-colors ${
                        simulationData.operation === 'buy'
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <i className="ri-shopping-cart-line mr-2"></i>
                      Compra
                    </button>
                    <button
                      onClick={() => setSimulationData({ ...simulationData, operation: 'sell' })}
                      className={`flex-1 py-3 px-4 rounded-lg border transition-colors ${
                        simulationData.operation === 'sell'
                          ? 'bg-red-50 border-red-200 text-red-700'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <i className="ri-hand-coin-line mr-2"></i>
                      Venda
                    </button>
                  </div>
                </div>

                <Button
                  onClick={handleSimulation}
                  disabled={!simulationData.amount}
                  loading={loading}
                  className="w-full"
                >
                  <i className="ri-calculator-line mr-2"></i>
                  Simular Operação
                </Button>

                {simulationResult && (
                  <div className="bg-gray-50 rounded-lg p-6 mt-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Resultado da Simulação</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Valor em {simulationResult.currency}:</span>
                        <span className="font-medium">{simulationResult.currency} {simulationResult.amount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Taxa de câmbio:</span>
                        <span className="font-medium">R$ {simulationResult.exchangeRate.toFixed(4)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Valor em BRL:</span>
                        <span className="font-medium">R$ {simulationResult.totalBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">IOF (0,38%):</span>
                        <span className="font-medium">R$ {simulationResult.iof.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Spread (1%):</span>
                        <span className="font-medium">R$ {simulationResult.spread.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="border-t pt-3">
                        <div className="flex justify-between">
                          <span className="font-semibold text-gray-900">Total final:</span>
                          <span className="font-bold text-blue-600 text-lg">
                            R$ {simulationResult.totalWithFees.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Status do Onboarding */}
          <div>
            <Card>
              {renderDocumentsUnderAnalysis()}

              {/* Histórico de Operações */}
              <Card className="mt-6">
                <div className="mb-4">
                  <h3 className="font-semibold text-gray-900">Últimas Operações</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Simulação USD</p>
                      <p className="text-sm text-gray-600">USD 10.000 → R$ 58.500</p>
                    </div>
                    <span className="text-xs text-gray-500">Hoje</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Simulação EUR</p>
                      <p className="text-sm text-gray-600">EUR 5.000 → R$ 31.600</p>
                    </div>
                    <span className="text-xs text-gray-500">Ontem</span>
                  </div>
                </div>
                <div className="text-center mt-4">
                  <Button variant="outline" size="sm">
                    Ver Histórico Completo
                  </Button>
                </div>
              </Card>
            </Card>
          </div>
        </div>
      </div>

      {/* Consultor Contact Modal */}
      <ConsultorContactModal
        isOpen={showConsultorModal}
        onClose={() => setShowConsultorModal(false)}
      />
    </div>
  );
}
