
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import NCMAutocomplete from '@/components/NCMAutocomplete';
import { NCMData, NCMSearchService } from '@/lib/ncm-database';
import { useNcmInfo, NcmInfo } from '@/lib/hooks/useNcmInfo';

// Helper para converter decimal para percentual
const pct = (v?: number) => ((v ?? 0) * 100).toFixed(2);

export default function AdminCalculadora() {
  const [activeTab, setActiveTab] = useState('formal');
  
  // Estado para calculadora formal
  const [formalData, setFormalData] = useState({
    produto: '',
    valorProduto: '',
    frete: '',
    seguro: '',
    ncm: '',
    aliquotaII: '',
    aliquotaIPI: '',
    aliquotaPIS: '2.1',
    aliquotaCOFINS: '9.65',
    aliquotaICMS: '18'
  });

  // Hook para buscar informações do NCM
  const ncmInfo = useNcmInfo(formalData.ncm);

  // Helper para transformar decimal -> % como string
  const pct = (v?: number) => ((v ?? 0) * 100).toFixed(2);

  // useEffect que sempre funciona, mesmo sem alíquotas carregadas
  useEffect(() => {
    if (ncmInfo.loading) return;
    const n = ncmInfo.data;
    setFormalData(prev => ({
      ...prev,
      aliquotaII: pct(n?.ii ?? 0),
      aliquotaIPI: pct(n?.ipi ?? 0),
      aliquotaPIS: pct(n?.pis ?? 0),
      aliquotaCOFINS: pct(n?.cofins ?? 0),
    }));
  }, [ncmInfo.loading, ncmInfo.data]);

  // Estado para calculadora simplificada
  const [simpleData, setSimpleData] = useState({
    valorProduto: '',
    categoria: 'eletronicos',
    paisOrigem: 'china'
  });

  // Estado para resultados
  const [calculationResult, setCalculationResult] = useState(null);

  const categorias = [
    { id: 'eletronicos', name: 'Eletrônicos', ii: 16, ipi: 15, pis: 2.1, cofins: 9.65, icms: 18 },
    { id: 'textil', name: 'Têxtil', ii: 35, ipi: 5, pis: 2.1, cofins: 9.65, icms: 18 },
    { id: 'maquinas', name: 'Máquinas', ii: 14, ipi: 5, pis: 2.1, cofins: 9.65, icms: 12 },
    { id: 'automotivo', name: 'Automotivo', ii: 35, ipi: 25, pis: 2.1, cofins: 9.65, icms: 18 },
    { id: 'quimicos', name: 'Químicos', ii: 14, ipi: 0, pis: 2.1, cofins: 9.65, icms: 18 }
  ];

  const paises = [
    { id: 'china', name: 'China', fator: 1.0 },
    { id: 'india', name: 'Índia', fator: 0.9 },
    { id: 'usa', name: 'Estados Unidos', fator: 1.2 },
    { id: 'alemanha', name: 'Alemanha', fator: 1.1 },
    { id: 'coreia', name: 'Coreia do Sul', fator: 1.05 }
  ];

  // Função para preencher alíquotas automaticamente baseado no NCM
  const handleNCMSelect = (ncm: NCMData) => {
    setFormalData(prev => ({
      ...prev,
      produto: ncm.productName,
      ncm: ncm.code,
      aliquotaII: ncm.importTax.toString(),
      aliquotaIPI: ncm.ipi.toString(),
      aliquotaPIS: ncm.pis.toString(),
      aliquotaCOFINS: ncm.cofins.toString(),
      aliquotaICMS: ncm.icms.average.toString()
    }));
  };

  // Função para buscar NCM quando digitado manualmente
  const handleNCMChange = (value: string) => {
    setFormalData(prev => ({ ...prev, ncm: value }));
    
    // Se o NCM tiver 8 dígitos ou mais, buscar automaticamente
    if (value.replace(/\D/g, '').length >= 8) {
      const ncmData = NCMSearchService.getNCMByCode(value);
      if (ncmData) {
        handleNCMSelect(ncmData);
      }
    }
  };

  const calcularViabilidade = (tipo) => {
    if (tipo === 'formal') {
      const valor = parseFloat(formalData.valorProduto) || 0;
      const frete = parseFloat(formalData.frete) || 0;
      const seguro = parseFloat(formalData.seguro) || 0;
      const cif = valor + frete + seguro;
      
      const ii = cif * (parseFloat(formalData.aliquotaII) || 0) / 100;
      const ipi = (cif + ii) * (parseFloat(formalData.aliquotaIPI) || 0) / 100;
      const pis = (cif + ii) * (parseFloat(formalData.aliquotaPIS) || 0) / 100;
      const cofins = (cif + ii) * (parseFloat(formalData.aliquotaCOFINS) || 0) / 100;
      const icms = (cif + ii + ipi + pis + cofins) * (parseFloat(formalData.aliquotaICMS) || 0) / 100;
      
      const totalImpostos = ii + ipi + pis + cofins + icms;
      const custoTotal = cif + totalImpostos;
      
      return {
        cif,
        ii,
        ipi,
        pis,
        cofins,
        icms,
        totalImpostos,
        custoTotal,
        margemLucro: custoTotal * 0.3,
        precoSugerido: custoTotal * 1.3
      };
    } else {
      const valor = parseFloat(simpleData.valorProduto) || 0;
      const categoria = categorias.find(cat => cat.id === simpleData.categoria);
      const pais = paises.find(p => p.id === simpleData.paisOrigem);
      
      const freteEstimado = valor * 0.15 * pais.fator;
      const seguroEstimado = valor * 0.01;
      const cif = valor + freteEstimado + seguroEstimado;
      
      const ii = cif * categoria.ii / 100;
      const ipi = (cif + ii) * categoria.ipi / 100;
      const pis = (cif + ii) * categoria.pis / 100;
      const cofins = (cif + ii) * categoria.cofins / 100;
      const icms = (cif + ii + ipi + pis + cofins) * categoria.icms / 100;
      
      const totalImpostos = ii + ipi + pis + cofins + icms;
      const custoTotal = cif + totalImpostos;
      
      return {
        cif,
        freteEstimado,
        seguroEstimado,
        ii,
        ipi,
        pis,
        cofins,
        icms,
        totalImpostos,
        custoTotal,
        margemLucro: custoTotal * 0.3,
        precoSugerido: custoTotal * 1.3
      };
    }
  };

  // Função para executar o cálculo
  const executarCalculo = () => {
    const resultado = calcularViabilidade(activeTab);
    setCalculationResult(resultado);
  };

  const resultado = calculationResult || calcularViabilidade(activeTab);

  const historicoCalculos = [
    {
      id: 1,
      produto: 'Smartphone Samsung Galaxy',
      data: '2024-01-15',
      valor: 45000,
      viabilidade: 'Alta',
      cliente: 'TechStore Ltda'
    },
    {
      id: 2,
      produto: 'Máquina de Costura Industrial',
      data: '2024-01-14',
      valor: 120000,
      viabilidade: 'Média',
      cliente: 'Confecções Silva'
    },
    {
      id: 3,
      produto: 'Componentes Eletrônicos',
      data: '2024-01-13',
      valor: 28000,
      viabilidade: 'Alta',
      cliente: 'Eletrônica Brasil'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Calculadora de Viabilidade</h1>
              <p className="text-gray-600">Análise completa de custos de importação</p>
            </div>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap cursor-pointer">
                <i className="ri-download-line mr-2"></i>Exportar PDF
              </button>
              <Link href="/calculadora-viabilidade" className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 whitespace-nowrap">
                <i className="ri-external-link-line mr-2"></i>Painel Cliente
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center">
                <i className="ri-calculator-line text-blue-600 text-2xl mr-3"></i>
                <div>
                  <p className="text-2xl font-bold text-gray-900">234</p>
                  <p className="text-sm text-gray-600">Cálculos Este Mês</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center">
                <i className="ri-trending-up-line text-green-600 text-2xl mr-3"></i>
                <div>
                  <p className="text-2xl font-bold text-gray-900">78%</p>
                  <p className="text-sm text-gray-600">Viabilidade Média</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center">
                <i className="ri-money-dollar-circle-line text-yellow-600 text-2xl mr-3"></i>
                <div>
                  <p className="text-2xl font-bold text-gray-900">R$ 2.4M</p>
                  <p className="text-sm text-gray-600">Volume Analisado</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center">
                <i className="ri-time-line text-purple-600 text-2xl mr-3"></i>
                <div>
                  <p className="text-2xl font-bold text-gray-900">2.5min</p>
                  <p className="text-sm text-gray-600">Tempo Médio</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calculadora */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border">
              {/* Tabs */}
              <div className="border-b">
                <div className="flex">
                  <button
                    className={`px-6 py-3 font-medium border-b-2 ${activeTab === 'formal' 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-gray-600 hover:text-gray-900'}`}
                    onClick={() => setActiveTab('formal')}
                  >
                    <i className="ri-file-list-3-line mr-2"></i>Cálculo Formal
                  </button>
                  <button
                    className={`px-6 py-3 font-medium border-b-2 ${activeTab === 'simple' 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-gray-600 hover:text-gray-900'}`}
                    onClick={() => setActiveTab('simple')}
                  >
                    <i className="ri-calculator-line mr-2"></i>Cálculo Simplificado
                  </button>
                </div>
              </div>

              <div className="p-6">
                {activeTab === 'formal' ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Produto</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="Ex: Smartphone Samsung Galaxy"
                          value={formalData.produto}
                          onChange={(e) => setFormalData({...formalData, produto: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">NCM</label>
                        <NCMAutocomplete
                          value={formalData.ncm}
                          onChange={handleNCMChange}
                          onNCMSelect={handleNCMSelect}
                          placeholder="Ex: 8517.12.31 ou digite o nome do produto"
                          className="px-3 py-2"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Valor do Produto (USD)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="0.00"
                          value={formalData.valorProduto}
                          onChange={(e) => setFormalData({...formalData, valorProduto: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Frete (USD)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="0.00"
                          value={formalData.frete}
                          onChange={(e) => setFormalData({...formalData, frete: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Seguro (USD)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="0.00"
                          value={formalData.seguro}
                          onChange={(e) => setFormalData({...formalData, seguro: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">II (%)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="0"
                          value={formalData.aliquotaII}
                          onChange={(e) => setFormalData({...formalData, aliquotaII: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">IPI (%)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="0"
                          value={formalData.aliquotaIPI}
                          onChange={(e) => setFormalData({...formalData, aliquotaIPI: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">PIS (%)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="2.1"
                          value={formalData.aliquotaPIS}
                          onChange={(e) => setFormalData({...formalData, aliquotaPIS: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">COFINS (%)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="9.65"
                          value={formalData.aliquotaCOFINS}
                          onChange={(e) => setFormalData({...formalData, aliquotaCOFINS: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">ICMS (%)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="18"
                          value={formalData.aliquotaICMS}
                          onChange={(e) => setFormalData({...formalData, aliquotaICMS: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Valor do Produto (USD)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="0.00"
                          value={simpleData.valorProduto}
                          onChange={(e) => setSimpleData({...simpleData, valorProduto: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Categoria</label>
                        <select
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-8"
                          value={simpleData.categoria}
                          onChange={(e) => setSimpleData({...simpleData, categoria: e.target.value})}
                        >
                          {categorias.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">País de Origem</label>
                        <select
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-8"
                          value={simpleData.paisOrigem}
                          onChange={(e) => setSimpleData({...simpleData, paisOrigem: e.target.value})}
                        >
                          {paises.map(pais => (
                            <option key={pais.id} value={pais.id}>{pais.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end mt-6">
                  <button 
                    onClick={executarCalculo}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap cursor-pointer"
                  >
                    <i className="ri-calculator-line mr-2"></i>Calcular
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Resultado */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Resultado do Cálculo</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Valor CIF:</span>
                  <span className="font-medium">USD {resultado.cif.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">II:</span>
                    <span>USD {resultado.ii.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">IPI:</span>
                    <span>USD {resultado.ipi.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">PIS:</span>
                    <span>USD {resultado.pis.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">COFINS:</span>
                    <span>USD {resultado.cofins.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">ICMS:</span>
                    <span>USD {resultado.icms.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  </div>
                </div>

                <div className="border-t pt-3">
                  <div className="flex justify-between font-medium">
                    <span className="text-gray-900">Total Impostos:</span>
                    <span className="text-red-600">USD {resultado.totalImpostos.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg">
                    <span className="text-gray-900">Custo Total:</span>
                    <span className="text-blue-600">USD {resultado.custoTotal.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  </div>
                </div>

                <div className="border-t pt-3 bg-gray-50 -mx-6 px-6 py-3 rounded-b-lg">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Preço Sugerido (30% margem):</span>
                    <span className="font-medium text-green-600">USD {resultado.precoSugerido.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Histórico */}
            <div className="bg-white rounded-lg border">
              <div className="p-4 border-b">
                <h3 className="text-lg font-semibold text-gray-900">Cálculos Recentes</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {historicoCalculos.map((calc) => (
                  <div key={calc.id} className="p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 text-sm">{calc.produto}</h4>
                        <p className="text-xs text-gray-600 mt-1">{calc.cliente}</p>
                        <p className="text-xs text-gray-500">{calc.data}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">USD {calc.valor.toLocaleString()}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          calc.viabilidade === 'Alta' ? 'bg-green-100 text-green-800' :
                          calc.viabilidade === 'Média' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {calc.viabilidade}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
