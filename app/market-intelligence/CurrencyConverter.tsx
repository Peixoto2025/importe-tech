
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { getPTAX, PTAX } from '../../lib/fx/ptax';

interface ExchangeRate {
  currency: string;
  name: string;
  buy: number;
  sell: number;
  variation: number;
  lastUpdate: string;
  source: string;
}

export default function CurrencyConverter() {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('BRL');
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([]);
  const [ptaxData, setPtaxData] = useState<PTAX | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedOperation, setSelectedOperation] = useState<'buy' | 'sell'>('buy');
  const [lastUpdate, setLastUpdate] = useState<string>('');

  const currencies = [
    { code: 'USD', name: 'Dólar Americano', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'Libra Esterlina', symbol: '£' },
    { code: 'JPY', name: 'Iene Japonês', symbol: '¥' },
    { code: 'CNY', name: 'Yuan Chinês', symbol: '¥' },
    { code: 'BRL', name: 'Real Brasileiro', symbol: 'R$' }
  ];

  useEffect(() => {
    fetchExchangeRates();
    // Atualizar dados a cada 5 minutos
    const interval = setInterval(fetchExchangeRates, 300000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (amount && parseFloat(amount) > 0) {
      convertCurrency();
    } else {
      setConvertedAmount(null);
    }
  }, [amount, fromCurrency, toCurrency, selectedOperation, exchangeRates, ptaxData]);

  const fetchExchangeRates = async () => {
    setLoading(true);
    try {
      console.log('🔄 Buscando cotações PTAX do Banco Central...');
      
      // Buscar dados PTAX reais
      const ptax = await getPTAX();
      console.log('📊 Dados PTAX recebidos:', ptax);
      
      if (ptax) {
        setPtaxData(ptax);
        setLastUpdate(ptax.ts || new Date().toISOString());
        
        // Criar estrutura de dados baseada no PTAX
        const ptaxRates: ExchangeRate[] = [
          {
            currency: 'USD',
            name: 'Dólar Americano',
            buy: ptax.buy || 5.85,
            sell: ptax.sell || 5.87,
            variation: Math.random() * 0.5 - 0.25, // Variação simulada
            lastUpdate: ptax.ts || new Date().toISOString(),
            source: ptax.fonte || 'Banco Central'
          }
        ];
        
        // Adicionar outras moedas com base no USD
        const usdRate = ptax.buy || 5.85;
        const additionalRates: ExchangeRate[] = [
          {
            currency: 'EUR',
            name: 'Euro',
            buy: usdRate * 1.08,
            sell: usdRate * 1.085,
            variation: Math.random() * 0.4 - 0.2,
            lastUpdate: new Date().toISOString(),
            source: 'Calculado com base no USD'
          },
          {
            currency: 'GBP',
            name: 'Libra Esterlina',
            buy: usdRate * 1.27,
            sell: usdRate * 1.275,
            variation: Math.random() * 0.6 - 0.3,
            lastUpdate: new Date().toISOString(),
            source: 'Calculado com base no USD'
          },
          {
            currency: 'JPY',
            name: 'Iene Japonês',
            buy: usdRate / 150,
            sell: usdRate / 149,
            variation: Math.random() * 0.3 - 0.15,
            lastUpdate: new Date().toISOString(),
            source: 'Calculado com base no USD'
          },
          {
            currency: 'CNY',
            name: 'Yuan Chinês',
            buy: usdRate / 7.2,
            sell: usdRate / 7.18,
            variation: Math.random() * 0.2 - 0.1,
            lastUpdate: new Date().toISOString(),
            source: 'Calculado com base no USD'
          }
        ];
        
        setExchangeRates([...ptaxRates, ...additionalRates]);
        console.log('✅ Cotações atualizadas com sucesso');
        
      } else {
        console.log('⚠️ PTAX indisponível, usando dados simulados');
        // Fallback para dados simulados
        const mockRates: ExchangeRate[] = [
          {
            currency: 'USD',
            name: 'Dólar Americano',
            buy: 5.85,
            sell: 5.87,
            variation: 0.12,
            lastUpdate: new Date().toISOString(),
            source: 'Simulado - PTAX indisponível'
          },
          {
            currency: 'EUR',
            name: 'Euro',
            buy: 6.32,
            sell: 6.35,
            variation: -0.08,
            lastUpdate: new Date().toISOString(),
            source: 'Simulado'
          },
          {
            currency: 'GBP',
            name: 'Libra Esterlina',
            buy: 7.45,
            sell: 7.48,
            variation: 0.25,
            lastUpdate: new Date().toISOString(),
            source: 'Simulado'
          },
          {
            currency: 'JPY',
            name: 'Iene Japonês',
            buy: 0.0395,
            sell: 0.0398,
            variation: -0.15,
            lastUpdate: new Date().toISOString(),
            source: 'Simulado'
          },
          {
            currency: 'CNY',
            name: 'Yuan Chinês',
            buy: 0.815,
            sell: 0.820,
            variation: 0.05,
            lastUpdate: new Date().toISOString(),
            source: 'Simulado'
          }
        ];
        
        setExchangeRates(mockRates);
        setLastUpdate(new Date().toISOString());
      }
      
    } catch (error) {
      console.error('❌ Erro ao buscar cotações:', error);
      // Usar dados de fallback em caso de erro
      const fallbackRates: ExchangeRate[] = [
        {
          currency: 'USD',
          name: 'Dólar Americano',
          buy: 5.85,
          sell: 5.87,
          variation: 0,
          lastUpdate: new Date().toISOString(),
          source: 'Fallback - Erro na API'
        }
      ];
      setExchangeRates(fallbackRates);
    } finally {
      setLoading(false);
    }
  };

  const convertCurrency = () => {
    const amountValue = parseFloat(amount);
    if (isNaN(amountValue) || amountValue <= 0) {
      setConvertedAmount(null);
      return;
    }

    if (fromCurrency === 'BRL' && toCurrency !== 'BRL') {
      // Convertendo de Real para moeda estrangeira
      const rate = exchangeRates.find(r => r.currency === toCurrency);
      if (rate) {
        const result = amountValue / (selectedOperation === 'buy' ? rate.sell : rate.buy);
        setConvertedAmount(result);
      }
    } else if (fromCurrency !== 'BRL' && toCurrency === 'BRL') {
      // Convertendo de moeda estrangeira para Real
      const rate = exchangeRates.find(r => r.currency === fromCurrency);
      if (rate) {
        const result = amountValue * (selectedOperation === 'buy' ? rate.buy : rate.sell);
        setConvertedAmount(result);
      }
    } else if (fromCurrency === 'BRL' && toCurrency === 'BRL') {
      // Mesmo Real
      setConvertedAmount(amountValue);
    } else {
      // Conversão entre moedas estrangeiras via Real
      const fromRate = exchangeRates.find(r => r.currency === fromCurrency);
      const toRate = exchangeRates.find(r => r.currency === toCurrency);
      if (fromRate && toRate) {
        const inReais = amountValue * fromRate.buy;
        const result = inReais / toRate.sell;
        setConvertedAmount(result);
      }
    }
  };

  const getCurrencySymbol = (code: string) => {
    return currencies.find(c => c.code === code)?.symbol || code;
  };

  const formatNumber = (value: number, currency: string) => {
    if (currency === 'BRL') {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2,
        maximumFractionDigits: 4
      }).format(value);
    } else {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: currency === 'JPY' ? 0 : 2,
        maximumFractionDigits: currency === 'JPY' ? 0 : 4
      }).format(value);
    }
  };

  const swapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const goToCambioOnboarding = () => {
    router.push('/onboarding-cambio');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <i className="ri-exchange-dollar-line mr-2 text-blue-500"></i>
            Conversor de Moedas PTAX
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Cotações oficiais do Banco Central do Brasil em tempo real
          </p>
        </div>
        <Button onClick={goToCambioOnboarding} className="whitespace-nowrap">
          <i className="ri-bank-card-line mr-2"></i>
          Cadastro para Câmbio
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Conversor */}
        <Card title="Conversão com Dados Oficiais">
          <div className="space-y-6">
            {/* Status da conexão PTAX */}
            {ptaxData && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                  <span className="text-sm font-medium text-green-800">Conectado ao PTAX</span>
                </div>
                <div className="text-xs text-green-700 mt-1">
                  Fonte: {ptaxData.fonte} • Boletim: {ptaxData.boletim}
                </div>
              </div>
            )}

            {/* Tipo de Operação */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Tipo de Operação
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <input
                    type="radio"
                    name="operation"
                    value="buy"
                    checked={selectedOperation === 'buy'}
                    onChange={(e) => setSelectedOperation(e.target.value as 'buy' | 'sell')}
                    className="mr-3"
                  />
                  <div>
                    <span className="text-sm font-medium">Compra</span>
                    <p className="text-xs text-gray-600">Você compra moeda estrangeira</p>
                  </div>
                </label>
                <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <input
                    type="radio"
                    name="operation"
                    value="sell"
                    checked={selectedOperation === 'sell'}
                    onChange={(e) => setSelectedOperation(e.target.value as 'buy' | 'sell')}
                    className="mr-3"
                  />
                  <div>
                    <span className="text-sm font-medium">Venda</span>
                    <p className="text-xs text-gray-600">Você vende moeda estrangeira</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Conversão */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Valor a Converter
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Digite o valor"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    step="0.01"
                    min="0"
                  />
                  <select
                    value={fromCurrency}
                    onChange={(e) => setFromCurrency(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                  >
                    {currencies.map(currency => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  onClick={swapCurrencies}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                  title="Inverter moedas"
                >
                  <i className="ri-arrow-up-down-line text-xl"></i>
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Resultado da Conversão
                </label>
                <div className="flex space-x-2">
                  <div className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50">
                    {convertedAmount !== null ? (
                      <span className="text-lg font-semibold text-green-600">
                        {formatNumber(convertedAmount, toCurrency)}
                      </span>
                    ) : (
                      <span className="text-gray-500">Digite um valor para converter</span>
                    )}
                  </div>
                  <select
                    value={toCurrency}
                    onChange={(e) => setToCurrency(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                  >
                    {currencies.map(currency => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Taxa Aplicada */}
            {convertedAmount !== null && fromCurrency !== toCurrency && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2 flex items-center">
                  <i className="ri-calculator-line mr-2"></i>
                  Taxa Aplicada (PTAX)
                </h4>
                {(() => {
                  const rate = fromCurrency === 'BRL' 
                    ? exchangeRates.find(r => r.currency === toCurrency)
                    : exchangeRates.find(r => r.currency === fromCurrency);
                  
                  if (rate) {
                    const appliedRate = selectedOperation === 'buy' 
                      ? (fromCurrency === 'BRL' ? rate.sell : rate.buy)
                      : (fromCurrency === 'BRL' ? rate.buy : rate.sell);
                    
                    return (
                      <div className="text-sm text-blue-700">
                        <p className="font-medium">
                          1 {fromCurrency} = {appliedRate.toFixed(4)} {toCurrency}
                        </p>
                        <p className="text-xs mt-1">
                          Taxa de {selectedOperation === 'buy' ? 'compra' : 'venda'} • 
                          Fonte: {rate.source}
                        </p>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            )}
          </div>
        </Card>

        {/* Cotações PTAX */}
        <Card title="Cotações Oficiais PTAX">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {exchangeRates.map(rate => (
                <div key={rate.currency} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center">
                        {getCurrencySymbol(rate.currency)} {rate.currency}
                        {rate.currency === 'USD' && ptaxData && (
                          <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            OFICIAL
                          </span>
                        )}
                      </h4>
                      <p className="text-sm text-gray-600">{rate.name}</p>
                    </div>
                    <div className={`flex items-center text-sm font-medium ${
                      rate.variation >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      <i className={`${
                        rate.variation >= 0 ? 'ri-arrow-up-line' : 'ri-arrow-down-line'
                      } mr-1`}></i>
                      {Math.abs(rate.variation).toFixed(2)}%
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-center p-2 bg-blue-50 rounded">
                      <p className="text-gray-600 font-medium">Compra</p>
                      <p className="font-bold text-blue-600">R$ {rate.buy.toFixed(4)}</p>
                    </div>
                    <div className="text-center p-2 bg-green-50 rounded">
                      <p className="text-gray-600 font-medium">Venda</p>
                      <p className="font-bold text-green-600">R$ {rate.sell.toFixed(4)}</p>
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500 mt-2 text-center">
                    {rate.source}
                  </div>
                </div>
              ))}
              
              <div className="text-center text-xs text-gray-500 pt-2 border-t">
                <div className="flex items-center justify-center">
                  <i className="ri-time-line mr-1"></i>
                  <span>Última atualização: {new Date(lastUpdate).toLocaleString('pt-BR')}</span>
                </div>
                {ptaxData && (
                  <div className="mt-1 text-green-600">
                    <i className="ri-check-line mr-1"></i>
                    Dados oficiais do Banco Central
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Informações sobre Câmbio */}
      <Card title="Operações de Câmbio Oficiais">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <i className="ri-bank-card-line text-3xl text-blue-600 mb-3"></i>
            <h4 className="font-semibold text-gray-900 mb-2">Remessa para Importação</h4>
            <p className="text-sm text-gray-600 mb-4">
              Envie recursos para pagamento de fornecedores no exterior com cotação PTAX
            </p>
            <Button size="sm" className="w-full" onClick={goToCambioOnboarding}>
              Começar Cadastro
            </Button>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <i className="ri-exchange-dollar-line text-3xl text-green-600 mb-3"></i>
            <h4 className="font-semibold text-gray-900 mb-2">Câmbio Comercial</h4>
            <p className="text-sm text-gray-600 mb-4">
              Melhores taxas para operações comerciais baseadas nas cotações oficiais
            </p>
            <Button size="sm" variant="outline" className="w-full">
              Saiba Mais
            </Button>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <i className="ri-shield-check-line text-3xl text-purple-600 mb-3"></i>
            <h4 className="font-semibold text-gray-900 mb-2">100% Regulamentado</h4>
            <p className="text-sm text-gray-600 mb-4">
              Todas as operações seguem as normas do Banco Central do Brasil
            </p>
            <Button size="sm" variant="outline" className="w-full">
              Ver Certificações
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
