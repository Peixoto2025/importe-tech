'use client';

import { useState, useEffect } from 'react';
import { useNcmInfo } from '@/lib/hooks/useNcmInfo';

// Helper para converter decimal para percentual
const pct = (v?: number) => ((v ?? 0) * 100).toFixed(2);

interface Produto {
  id: string;
  descricao: string;
  ncm: string;
  quantidade: string;
  valorUnitario: string;
  valorTotal: number;
  aliquotaII: number;
  aliquotaIPI: number;
}

interface DadosImportador {
  nomeEmpresa: string;
  cnpj: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
  responsavel: string;
  email: string;
  telefone: string;
}

interface DadosFornecedor {
  nomeEmpresa: string;
  pais: string;
  endereco: string;
  responsavel: string;
  email: string;
  incoterm: string;
}

interface Despesas {
  taxaCambio: string;
  freteInternacional: string;
  seguro: string;
  assessoriaComercial: string;
  outrasDespsas: string;
}

export default function CalculadoraFormal() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const [etapaAtual, setEtapaAtual] = useState(1);
  const [loading, setLoading] = useState(false);

  // Estados dos formulários
  const [dadosImportador, setDadosImportador] = useState<DadosImportador>({
    nomeEmpresa: '',
    cnpj: '',
    endereco: '',
    cidade: '',
    estado: 'SP',
    cep: '',
    responsavel: '',
    email: '',
    telefone: ''
  });

  const [dadosFornecedor, setDadosFornecedor] = useState<DadosFornecedor>({
    nomeEmpresa: '',
    pais: 'China',
    endereco: '',
    responsavel: '',
    email: '',
    incoterm: 'FOB'
  });

  const [produtos, setProdutos] = useState<Produto[]>([
    {
      id: '1',
      descricao: '',
      ncm: '',
      quantidade: '',
      valorUnitario: '',
      valorTotal: 0,
      aliquotaII: 0,
      aliquotaIPI: 0
    }
  ]);

  const [despesas, setDespesas] = useState<Despesas>({
    taxaCambio: '5.85',
    freteInternacional: '',
    seguro: '',
    assessoriaComercial: '',
    outrasDespsas: ''
  });

  const [resultado, setResultado] = useState<any>(null);
  const [erros, setErros] = useState<any>({});

  // Estados brasileiros e suas alíquotas de ICMS
  const estadosICMS = estadosBrasil.reduce((acc, estado) => {
    acc[estado.codigo] = { nome: estado.nome, icms: estado.icms };
    return acc;
  }, {} as { [key: string]: { nome: string; icms: number } });

  // Hooks para buscar informações do NCM de cada produto
  const ncmInfos = produtos.map(produto => useNcmInfo(produto.ncm));

  // Helper para converter decimal para percentual
  const pct = (v?: number) => ((v ?? 0) * 100).toFixed(2);

  // useEffect que sempre funciona, mesmo sem alíquotas carregadas
  useEffect(() => {
    if (ncmInfo.loading) return;
    
    const n = ncmInfo.data;
    // Sempre aplica os valores, usando 0 como fallback se não houver dados
    setFormalData(prev => ({
      ...prev,
      aliquotaII: pct(ncmInfo.data?.ii),
      aliquotaIPI: pct(ncmInfo.data?.ipi),
      aliquotaPIS: pct(ncmInfo.data?.pis),
      aliquotaCOFINS: pct(ncmInfo.data?.cofins),
    }));
  }, [ncmInfo.loading, ncmInfo.data]);

  // Preencher alíquotas automaticamente quando NCM info estiver disponível
  useEffect(() => {
    if (!mounted) return;
    
    produtos.forEach((produto, index) => {
      const ncmInfo = ncmInfos[index];
      if (ncmInfo.loading) return;
      const n = ncmInfo.data; // pode ser null
      
      setProdutos(prev => prev.map(p => 
        p.id === produto.id ? {
          ...p,
          aliquotaII: parseFloat(pct(n?.ii)),
          aliquotaIPI: parseFloat(pct(n?.ipi))
        } : p
      ));
    });
  }, [ncmInfos.map(info => `${info.loading}-${info.data?.ncm}`).join(','), mounted]); // dependências corretas

  // Função para calcular impostos usando useMemo
  const calcularImpostos = useMemo(() => {
    const taxaCambio = parseFloat(despesas.taxaCambio);
    const freteInternacional = parseFloat(despesas.freteInternacional || '0');
    const seguro = parseFloat(despesas.seguro || '0');
    const assessoria = parseFloat(despesas.assessoriaComercial || '0');
    const outras = parseFloat(despesas.outrasDespsas || '0');
    
    // Somar valor de todos os produtos
    const valorTotalMercadorias = produtos.reduce((total, produto) => {
      return total + produto.valorTotal;
    }, 0);
    
    // Base de cálculo: (mercadoria + frete + seguro) * câmbio
    const baseCalculo = (valorTotalMercadorias + freteInternacional + seguro) * taxaCambio;
    
    let totalII = 0;
    let totalIPI = 0;
    const detalheProdutos = produtos.map(produto => {
      const valorProdutoBRL = produto.valorTotal * taxaCambio;
      const proporcao = produto.valorTotal / valorTotalMercadorias;
      const baseProduto = baseCalculo * proporcao;
      
      const ii = baseProduto * (produto.aliquotaII / 100);
      const ipi = (baseProduto + ii) * (produto.aliquotaIPI / 100);
      
      totalII += ii;
      totalIPI += ipi;
      
      return {
        ...produto,
        valorBRL: valorProdutoBRL,
        baseProduto,
        ii,
        ipi
      };
    });
    
    // PIS e COFINS
    const pis = (baseCalculo + totalII) * 0.0165; // 1.65%
    const cofins = (baseCalculo + totalII) * 0.076; // 7.6%
    
    // ICMS baseado no estado
    const aliquotaICMS = estadosICMS[dadosImportador.estado]?.icms || 18;
    const icms = (baseCalculo + totalII + totalIPI) * (aliquotaICMS / 100);
    
    // Taxa SISCOMEX
    const siscomex = 154.23;
    
    // Outros custos
    const outrosCustos = assessoria + outras;
    
    // Total final
    const totalImpostos = totalII + totalIPI + pis + cofins + icms;
    const totalFinal = baseCalculo + totalImpostos + siscomex + outrosCustos;
    
    return {
      valorTotalMercadorias,
      baseCalculo,
      detalheProdutos,
      impostos: {
        ii: totalII,
        ipi: totalIPI,
        pis,
        cofins,
        icms,
        siscomex,
        total: totalImpostos
      },
      outrosCustos,
      totalFinal,
      aliquotaICMS,
      resumo: {
        custoUnitarioMedio: totalFinal / produtos.reduce((total, p) => total + parseFloat(p.quantidade || '0'), 0),
        margemSugerida20: totalFinal * 1.2,
        margemSugerida30: totalFinal * 1.3
      }
    };
  }, [despesas, produtos, dadosImportador.estado, estadosICMS]);

  const adicionarProduto = () => {
    const novoProduto: Produto = {
      id: Date.now().toString(),
      descricao: '',
      ncm: '',
      quantidade: '',
      valorUnitario: '',
      valorTotal: 0,
      aliquotaII: 0,
      aliquotaIPI: 0
    };
    setProdutos([...produtos, novoProduto]);
  };

  const removerProduto = (id: string) => {
    if (produtos.length > 1) {
      setProdutos(produtos.filter(p => p.id !== id));
    }
  };

  const atualizarProduto = (id: string, campo: keyof Produto, valor: any) => {
    setProdutos(produtos.map(p => {
      if (p.id === id) {
        const produtoAtualizado = { ...p, [campo]: valor };
        
        // Calcular valor total automaticamente
        if (campo === 'quantidade' || campo === 'valorUnitario') {
          const qtd = parseFloat(produtoAtualizado.quantidade || '0');
          const valorUnit = parseFloat(produtoAtualizado.valorUnitario || '0');
          produtoAtualizado.valorTotal = qtd * valorUnit;
        }
        
        return produtoAtualizado;
      }
      return p;
    }));
  };

  const handleNCMChange = (produtoId: string, ncm: string, description?: string) => {
    atualizarProduto(produtoId, 'ncm', ncm);
    if (description) {
      atualizarProduto(produtoId, 'descricao', description);
    }
  };

  const finalizarCalculo = () => {
    setLoading(true);
    
    setTimeout(() => {
      const resultadoCalculo = calcularImpostos;
      setResultado(resultadoCalculo);
      setLoading(false);
    }, 1500);
  };

  const salvarSimulacao = async () => {
    if (!resultado) return;
    
    setLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const simulacaoId = `SIM-${Date.now()}`;
      const path = `/simulacao/${simulacaoId}?tipo=formal`;
      router.push(path);
    } catch (error) {
      console.error('Erro ao salvar simulação:', error);
    } finally {
      setLoading(false);
    }
  };

  const proximaEtapa = () => {
    setEtapaAtual(prev => Math.min(prev + 1, 4));
  };

  const etapaAnterior = () => {
    setEtapaAtual(prev => Math.max(prev - 1, 1));
  };

  if (!mounted) return null;

  const renderizarProgressoEtapas = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {[1, 2, 3, 4].map((etapa) => (
          <div key={etapa} className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 font-semibold ${
              etapa === etapaAtual 
                ? 'bg-red-600 text-white border-red-600' 
                : etapa < etapaAtual 
                  ? 'bg-green-500 text-white border-green-500'
                  : 'bg-gray-200 text-gray-500 border-gray-300'
            }`}>
              {etapa < etapaAtual ? (
                <i className="ri-check-line"></i>
              ) : (
                etapa
              )}
            </div>
            {etapa < 4 && (
              <div className={`w-20 h-1 mx-2 ${
                etapa < etapaAtual ? 'bg-green-500' : 'bg-gray-300'
              }`}></div>
            )}
          </div>
        ))}
      </div>
      
      <div className="flex justify-between mt-4 text-sm">
        <span className={etapaAtual === 1 ? 'font-semibold text-red-600' : 'text-gray-500'}>
          Dados Gerais
        </span>
        <span className={etapaAtual === 2 ? 'font-semibold text-red-600' : 'text-gray-500'}>
          Produtos
        </span>
        <span className={etapaAtual === 3 ? 'font-semibold text-red-600' : 'text-gray-500'}>
          Despesas
        </span>
        <span className={etapaAtual === 4 ? 'font-semibold text-red-600' : 'text-gray-500'}>
          Resultado
        </span>
      </div>
    </div>
  );

  const renderizarEtapa1 = () => (
    <Card className="border-l-4 border-l-blue-500">
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <i className="ri-building-line mr-2 text-blue-500"></i>
          Etapa 1: Dados do Importador e Fornecedor
        </h3>
      </div>

      <div className="space-y-8">
        {/* Dados do Importador */}
        <div>
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <i className="ri-user-line mr-2 text-green-500"></i>
            Dados do Importador
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Empresa *
              </label>
              <input
                type="text"
                value={dadosImportador.nomeEmpresa}
                onChange={(e) => setDadosImportador(prev => ({...prev, nomeEmpresa: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="Ex: Tech Imports Ltda"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CNPJ *
              </label>
              <input
                type="text"
                value={dadosImportador.cnpj}
                onChange={(e) => setDadosImportador(prev => ({...prev, cnpj: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="00.000.000/0001-00"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Endereço Completo *
              </label>
              <input
                type="text"
                value={dadosImportador.endereco}
                onChange={(e) => setDadosImportador(prev => ({...prev, endereco: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="Rua, número, bairro"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cidade *
              </label>
              <input
                type="text"
                value={dadosImportador.cidade}
                onChange={(e) => setDadosImportador(prev => ({...prev, cidade: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="Ex: São Paulo"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado *
              </label>
              <select
                value={dadosImportador.estado}
                onChange={(e) => setDadosImportador(prev => ({...prev, estado: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 pr-8"
              >
                {estadosBrasil.map((estado) => (
                  <option key={estado.codigo} value={estado.codigo}>
                    {estado.flag} {estado.nome} - ICMS {estado.icms}%
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CEP *
              </label>
              <input
                type="text"
                value={dadosImportador.cep}
                onChange={(e) => setDadosImportador(prev => ({...prev, cep: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="00000-000"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Responsável *
              </label>
              <input
                type="text"
                value={dadosImportador.responsavel}
                onChange={(e) => setDadosImportador(prev => ({...prev, responsavel: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="Nome do responsável"
              />
            </div>
          </div>
        </div>

        {/* Dados do Fornecedor */}
        <div>
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <i className="ri-global-line mr-2 text-orange-500"></i>
            Dados do Fornecedor
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Empresa *
              </label>
              <input
                type="text"
                value={dadosFornecedor.nomeEmpresa}
                onChange={(e) => setDadosFornecedor(prev => ({...prev, nomeEmpresa: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="Ex: TechWorld Electronics Co."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                País de Origem *
              </label>
              <select
                value={dadosFornecedor.pais}
                onChange={(e) => setDadosFornecedor(prev => ({...prev, pais: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 pr-8"
              >
                {paises.map((pais) => (
                  <option key={pais.codigo} value={pais.nome}>
                    {pais.flag} {pais.nome}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Endereço do Fornecedor
              </label>
              <input
                type="text"
                value={dadosFornecedor.endereco}
                onChange={(e) => setDadosFornecedor(prev => ({...prev, endereco: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="Endereço completo do fornecedor"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Incoterm *
              </label>
              <select
                value={dadosFornecedor.incoterm}
                onChange={(e) => setDadosFornecedor(prev => ({...prev, incoterm: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 pr-8"
              >
                <option value="FOB">FOB - Free on Board</option>
                <option value="CIF">CIF - Cost, Insurance and Freight</option>
                <option value="EXW">EXW - Ex Works</option>
                <option value="FCA">FCA - Free Carrier</option>
                <option value="CFR">CFR - Cost and Freight</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );

  const renderizarEtapa2 = () => (
    <Card className="border-l-4 border-l-green-500">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <i className="ri-shopping-cart-line mr-2 text-green-500"></i>
            Etapa 2: Lista de Produtos ({produtos.length})
          </h3>
          <Button
            onClick={adicionarProduto}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <i className="ri-add-line"></i>
            <span>Adicionar Produto</span>
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {produtos.map((produto, index) => (
          <div key={produto.id} className="p-6 border border-gray-200 rounded-lg relative">
            {produtos.length > 1 && (
              <button
                onClick={() => removerProduto(produto.id)}
                className="absolute top-4 right-4 w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center hover:bg-red-200 cursor-pointer"
              >
                <i className="ri-close-line"></i>
              </button>
            )}
            
            <h4 className="font-medium text-gray-900 mb-4 flex items-center">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm mr-3">
                Produto {index + 1}
              </span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição do Produto *
                </label>
                <input
                  type="text"
                  value={produto.descricao}
                  onChange={(e) => atualizarProduto(produto.id, 'descricao', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  placeholder="Ex: Smartphone Android 128GB Dual Camera"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Código NCM *
                </label>
                <NCMAutocomplete
                  value={produto.ncm}
                  onChange={(code, description) => handleNCMChange(produto.id, code, description)}
                  placeholder="Digite código NCM ou nome do produto"
                  className="text-sm"
                />
                {produto.ncm && (
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Imposto de Importação:</span>
                        <p className="font-semibold text-blue-600">{produto.aliquotaII}%</p>
                      </div>
                      <div>
                        <span className="text-gray-600">IPI:</span>
                        <p className="font-semibold text-purple-600">{produto.aliquotaIPI}%</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantidade *
                </label>
                <input
                  type="number"
                  value={produto.quantidade}
                  onChange={(e) => atualizarProduto(produto.id, 'quantidade', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  placeholder="Ex: 1000"
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Valor Unitário (USD) *
                </label>
                <input
                  type="number"
                  value={produto.valorUnitario}
                  onChange={(e) => atualizarProduto(produto.id, 'valorUnitario', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  placeholder="Ex: 45.00"
                  step="0.01"
                  min="0"
                />
              </div>

              {produto.valorTotal > 0 && (
                <div className="md:col-span-2">
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-blue-900">Valor Total do Produto:</span>
                      <span className="text-xl font-bold text-blue-900">
                        US$ {produto.valorTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Resumo dos Produtos */}
        {produtos.some(p => p.valorTotal > 0) && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200">
            <h4 className="font-medium text-green-900 mb-4 flex items-center">
              <i className="ri-bar-chart-line mr-2"></i>
              Resumo dos Produtos
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-sm text-green-700">Total de Produtos</p>
                <p className="text-xl font-bold text-green-900">{produtos.length}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-green-700">Quantidade Total</p>
                <p className="text-xl font-bold text-green-900">
                  {produtos.reduce((total, p) => total + parseFloat(p.quantidade || '0'), 0).toLocaleString()} un
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-green-700">Valor Total (USD)</p>
                <p className="text-xl font-bold text-green-900">
                  US$ {produtos.reduce((total, p) => total + p.valorTotal, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );

  const renderizarEtapa3 = () => (
    <Card className="border-l-4 border-l-purple-500">
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <i className="ri-money-dollar-circle-line mr-2 text-purple-500"></i>
          Etapa 3: Despesas e Custos Adicionais
        </h3>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-exchange-line mr-2 text-blue-500"></i>
              Taxa de Câmbio (BRL/USD) *
            </label>
            <input
              type="number"
              value={despesas.taxaCambio}
              onChange={(e) => setDespesas(prev => ({...prev, taxaCambio: e.target.value}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              placeholder="Ex: 5.85"
              step="0.01"
              min="3.00"
              max="10.00"
            />
            <p className="text-xs text-gray-500 mt-1">
              Taxa de conversão USD para BRL
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-ship-line mr-2 text-green-500"></i>
              Frete Internacional (USD)
            </label>
            <input
              type="number"
              value={despesas.freteInternacional}
              onChange={(e) => setDespesas(prev => ({...prev, freteInternacional: e.target.value}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              placeholder="Ex: 3500.00"
              step="0.01"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">
              Custo do transporte internacional
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-shield-check-line mr-2 text-orange-500"></i>
              Seguro Internacional (USD)
            </label>
            <input
              type="number"
              value={despesas.seguro}
              onChange={(e) => setDespesas(prev => ({...prev, seguro: e.target.value}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              placeholder="Ex: 450.00"
              step="0.01"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">
              Seguro da mercadoria (recomendado 0.5% do valor)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-user-star-line mr-2 text-indigo-500"></i>
              Assessoria Comercial (BRL)
            </label>
            <input
              type="number"
              value={despesas.assessoriaComercial}
              onChange={(e) => setDespesas(prev => ({...prev, assessoriaComercial: e.target.value}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              placeholder="Ex: 2500.00"
              step="0.01"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">
              Honorários de consultoria e assessoria
            </p>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-more-line mr-2 text-gray-500"></i>
              Outras Despesas (BRL)
            </label>
            <input
              type="number"
              value={despesas.outrasDespsas}
              onChange={(e) => setDespesas(prev => ({...prev, outrasDespsas: e.target.value}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              placeholder="Ex: 800.00"
              step="0.01"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">
              Outros custos não contemplados (documentação, taxas extras, etc.)
            </p>
          </div>
        </div>

        {/* Prévia dos Custos */}
        {despesas.taxaCambio && produtos.some(p => p.valorTotal > 0) && (
          <div className="bg-gradient-to-r from-purple-50 to-violet-50 rounded-lg p-6 border border-purple-200">
            <h4 className="font-medium text-purple-900 mb-4 flex items-center">
              <i className="ri-eye-line mr-2"></i>
              Prévia dos Custos Base
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-sm text-purple-700">Valor das Mercadorias</p>
                <p className="text-lg font-bold text-purple-900">
                  R$ {(produtos.reduce((total, p) => total + p.valorTotal, 0) * parseFloat(despesas.taxaCambio)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-purple-600">Frete + Seguro</p>
                <p className="text-lg font-bold text-purple-900">
                  R$ {((parseFloat(despesas.freteInternacional || '0') + parseFloat(despesas.seguro || '0')) * parseFloat(despesas.taxaCambio)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-purple-700">Base de Cálculo</p>
                <p className="text-lg font-bold text-purple-900">
                  R$ {((produtos.reduce((total, p) => total + p.valorTotal, 0) + parseFloat(despesas.freteInternacional || '0') + parseFloat(despesas.seguro || '0')) * parseFloat(despesas.taxaCambio)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
            
            <div className="mt-4 text-center">
              <p className="text-sm text-purple-700">
                Estado de destino: <strong>{estadosICMS[dadosImportador.estado]?.nome}</strong> - ICMS: <strong>{estadosICMS[dadosImportador.estado]?.icms}%</strong>
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );

  const renderizarEtapa4 = () => (
    <Card className="border-l-4 border-l-red-500">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <i className="ri-file-chart-line mr-2 text-red-500"></i>
            Etapa 4: Cálculo Final dos Impostos
          </h3>
          
          {!resultado && (
            <Button
              onClick={finalizarCalculo}
              loading={loading}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
            >
              <i className="ri-calculator-line mr-2"></i>
              Calcular Impostos
            </Button>
          )}
        </div>
      </div>

      {!resultado ? (
        <div className="text-center py-12">
          <i className="ri-calculator-line text-6xl text-gray-300 mb-4"></i>
          <h4 className="text-lg font-medium text-gray-900 mb-2">
            Pronto para Calcular
          </h4>
          <p className="text-gray-600 mb-6">
            Clique no botão "Calcular Impostos" para ver o resultado final detalhado
          </p>
          
          <div className="bg-blue-50 rounded-lg p-6 border border-blue-200 max-w-2xl mx-auto">
            <h5 className="font-medium text-blue-900 mb-3">Fórmula de Cálculo:</h5>
            <div className="text-sm text-blue-800 space-y-2">
              <p><strong>Base:</strong> (Mercadoria + Frete + Seguro) × Câmbio</p>
              <p><strong>II:</strong> Base × Alíquota II</p>
              <p><strong>IPI:</strong> (Base + II) × Alíquota IPI</p>
              <p><strong>PIS:</strong> (Base + II) × 1,65%</p>
              <p><strong>COFINS:</strong> (Base + II) × 7,6%</p>
              <p><strong>ICMS:</strong> (Base + II + IPI) × Alíquota Estado</p>
              <p><strong>SISCOMEX:</strong> R$ 154,23</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Resumo Principal */}
          <div className="bg-gradient-to-r from-red-50 to-rose-50 rounded-lg p-6 border border-red-200">
            <h4 className="font-medium text-red-900 mb-4 flex items-center">
              <i className="ri-trophy-line mr-2"></i>
              Resultado Final da Importação
            </h4>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-sm text-red-700">Base de Cálculo</p>
                <p className="text-xl font-bold text-red-900">
                  R$ {resultado.baseCalculo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-red-700">Total de Impostos</p>
                <p className="text-xl font-bold text-red-900">
                  R$ {resultado.impostos.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-red-700">Outros Custos</p>
                <p className="text-xl font-bold text-red-900">
                  R$ {(resultado.outrosCustos + resultado.impostos.siscomex).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-red-700">TOTAL FINAL</p>
                <p className="text-3xl font-bold text-red-900">
                  R$ {resultado.totalFinal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {/* Detalhamento dos Impostos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h5 className="font-medium text-gray-900 mb-4">Detalhamento dos Impostos</h5>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">Imposto de Importação (II)</span>
                  <span className="font-semibold text-blue-600">
                    R$ {resultado.impostos.ii.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">IPI</span>
                  <span className="font-semibold text-purple-600">
                    R$ {resultado.impostos.ipi.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">PIS (1,65%)</span>
                  <span className="font-semibold text-green-600">
                    R$ {resultado.impostos.pis.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">COFINS (7,6%)</span>
                  <span className="font-semibold text-orange-600">
                    R$ {resultado.impostos.cofins.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">ICMS ({resultado.aliquotaICMS}%)</span>
                  <span className="font-semibold text-indigo-600">
                    R$ {resultado.impostos.icms.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">SISCOMEX</span>
                  <span className="font-semibold text-gray-600">
                    R$ {resultado.impostos.siscomex.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h5 className="font-medium text-gray-900 mb-4">Análise de Viabilidade</h5>
              <div className="space-y-4">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-blue-900">Custo por Unidade:</span>
                    <span className="text-lg font-bold text-blue-900">
                      R$ {resultado.resumo.custoUnitarioMedio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
                
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-green-900">Preço de Venda (20% margem):</span>
                    <span className="text-lg font-bold text-green-900">
                      R$ {resultado.resumo.margemSugerida20.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
                
                <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-yellow-900">Preço de Venda (30% margem):</span>
                    <span className="text-lg font-bold text-yellow-900">
                      R$ {resultado.resumo.margemSugerida30.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Detalhamento por Produto */}
          {resultado.detalheProdutos.length > 1 && (
            <div>
              <h5 className="font-medium text-gray-900 mb-4">Detalhamento por Produto</h5>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Produto</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Valor (BRL)</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">II</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">IPI</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {resultado.detalheProdutos.map((produto: any, index: number) => (
                      <tr key={produto.id}>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-gray-900">{produto.descricao}</div>
                          <div className="text-xs text-gray-500">NCM: {produto.ncm}</div>
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-gray-900">
                          R$ {produto.valorBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-gray-900">
                          R$ {produto.ii.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-gray-900">
                          R$ {produto.ipi.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                          R$ {(produto.valorBRL + produto.ii + produto.ipi).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Ações Finais */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={salvarSimulacao}
              loading={loading}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
            >
              <i className="ri-save-line mr-2"></i>
              Salvar Simulação Completa
            </Button>
            
            <Button
              variant="outline"
              onClick={() => window.print()}
              className="border-red-500 text-red-600 hover:bg-red-50"
            >
              <i className="ri-printer-line mr-2"></i>
              Imprimir Relatório PDF
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                setEtapaAtual(1);
                setResultado(null);
                setProdutos([{
                  id: '1',
                  descricao: '',
                  ncm: '',
                  quantidade: '',
                  valorUnitario: '',
                  valorTotal: 0,
                  aliquotaII: 0,
                  aliquotaIPI: 0
                }]);
              }}
            >
              <i className="ri-refresh-line mr-2"></i>
              Nova Simulação
            </Button>
          </div>
        </div>
      )}
    </Card>
  );

  return (
    <div className="space-y-8">
      {renderizarProgressoEtapas()}

      {etapaAtual === 1 && renderizarEtapa1()}
      {etapaAtual === 2 && renderizarEtapa2()}
      {etapaAtual === 3 && renderizarEtapa3()}
      {etapaAtual === 4 && renderizarEtapa4()}

      {/* Navegação entre Etapas */}
      {etapaAtual < 4 && (
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={etapaAnterior}
            disabled={etapaAtual === 1}
            className="flex items-center space-x-2"
          >
            <i className="ri-arrow-left-line"></i>
            <span>Etapa Anterior</span>
          </Button>

          <Button
            onClick={proximaEtapa}
            className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 flex items-center space-x-2"
          >
            <span>Próxima Etapa</span>
            <i className="ri-arrow-right-line"></i>
          </Button>
        </div>
      )}

      {etapaAtual === 4 && resultado && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={etapaAnterior}
            className="flex items-center space-x-2"
          >
            <i className="ri-arrow-left-line mr-2"></i>
            <span>Voltar para Despesas</span>
          </Button>
        </div>
      )}
    </div>
  );
}