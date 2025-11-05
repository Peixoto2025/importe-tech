'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface FormData {
  valorUSD: string;
  taxaCambio: string;
  peso: string;
  categoria: string;
  ncm: string;
  paisOrigemCodigo: string;
  paisOrigemNome: string;
  cidadeDestino: string;
  estadoDestino: string;
  frete: string;
  seguro: string;
  tipoFrete: 'aereo' | 'maritimo' | 'express';
}

interface Categoria {
  id: string;
  nome: string;
  ncmPadrao: string;
  aliquotas: {
    ii: number;
    ipi: number;
  };
  descricao: string;
}

const categorias: Categoria[] = [
  {
    id: 'eletronicos',
    nome: 'Eletrônicos e Tecnologia',
    ncmPadrao: '8517.12.00',
    aliquotas: { ii: 16, ipi: 15 },
    descricao: 'Smartphones, tablets, computadores, acessórios'
  },
  {
    id: 'vestuario',
    nome: 'Vestuário e Acessórios',
    ncmPadrao: '6109.10.00',
    aliquotas: { ii: 35, ipi: 0 },
    descricao: 'Roupas, calçados, bolsas, acessórios de moda'
  },
  {
    id: 'casa-jardim',
    nome: 'Casa e Jardim',
    ncmPadrao: '9405.10.00',
    aliquotas: { ii: 20, ipi: 5 },
    descricao: 'Móveis, decoração, utensílios domésticos'
  },
  {
    id: 'esporte-lazer',
    nome: 'Esporte e Lazer',
    ncmPadrao: '9506.70.00',
    aliquotas: { ii: 20, ipi: 15 },
    descricao: 'Equipamentos esportivos, brinquedos, jogos'
  },
  {
    id: 'automotivo',
    nome: 'Automotivo',
    ncmPadrao: '8708.99.00',
    aliquotas: { ii: 18, ipi: 25 },
    descricao: 'Peças, acessórios e componentes automotivos'
  },
  {
    id: 'beleza-saude',
    nome: 'Beleza e Saúde',
    ncmPadrao: '3304.99.00',
    aliquotas: { ii: 18, ipi: 20 },
    descricao: 'Cosméticos, produtos de higiene, suplementos'
  },
  {
    id: 'ferramentas',
    nome: 'Ferramentas e Industriais',
    ncmPadrao: '8205.59.00',
    aliquotas: { ii: 20, ipi: 5 },
    descricao: 'Ferramentas manuais, equipamentos industriais'
  },
  {
    id: 'outros',
    nome: 'Outros Produtos',
    ncmPadrao: '9999.99.99',
    aliquotas: { ii: 20, ipi: 10 },
    descricao: 'Produtos não categorizados'
  }
];

const paises = [
  { codigo: 'CN', nome: 'China', flag: '🇨🇳' },
  { codigo: 'DE', nome: 'Alemanha', flag: '🇩🇪' },
  { codigo: 'US', nome: 'Estados Unidos', flag: '🇺🇸' },
  { codigo: 'JP', nome: 'Japão', flag: '🇯🇵' },
  { codigo: 'KR', nome: 'Coreia do Sul', flag: '🇰🇷' },
  { codigo: 'IT', nome: 'Itália', flag: '🇮🇹' },
  { codigo: 'FR', nome: 'França', flag: '🇫🇷' },
  { codigo: 'GB', nome: 'Reino Unido', flag: '🇬🇧' },
  { codigo: 'ES', nome: 'Espanha', flag: '🇪🇸' },
  { codigo: 'NL', nome: 'Holanda', flag: '🇳🇱' },
  { codigo: 'BE', nome: 'Bélgica', flag: '🇧🇪' },
  { codigo: 'CH', nome: 'Suíça', flag: '🇨🇭' },
  { codigo: 'AT', nome: 'Áustria', flag: '🇦🇹' },
  { codigo: 'SE', nome: 'Suécia', flag: '🇸🇪' },
  { codigo: 'NO', nome: 'Noruega', flag: '🇳🇴' },
  { codigo: 'DK', nome: 'Dinamarca', flag: '🇩🇰' },
  { codigo: 'FI', nome: 'Finlândia', flag: '🇫🇮' },
  { codigo: 'PL', nome: 'Polônia', flag: '🇵🇱' },
  { codigo: 'CZ', nome: 'República Tcheca', flag: '🇨🇿' },
  { codigo: 'HU', nome: 'Hungria', flag: '🇭🇺' },
  { codigo: 'PT', nome: 'Portugal', flag: '🇵🇹' },
  { codigo: 'IE', nome: 'Irlanda', flag: '🇮🇪' },
  { codigo: 'GR', nome: 'Grécia', flag: '🇬🇷' },
  { codigo: 'TR', nome: 'Turquia', flag: '🇹🇷' },
  { codigo: 'RU', nome: 'Rússia', flag: '🇷🇺' },
  { codigo: 'IN', nome: 'Índia', flag: '🇮🇳' },
  { codigo: 'TH', nome: 'Tailândia', flag: '🇹🇭' },
  { codigo: 'VN', nome: 'Vietnã', flag: '🇻🇳' },
  { codigo: 'ID', nome: 'Indonésia', flag: '🇮🇩' },
  { codigo: 'MY', nome: 'Malásia', flag: '🇲🇾' },
  { codigo: 'SG', nome: 'Singapura', flag: '🇸🇬' },
  { codigo: 'PH', nome: 'Filipinas', flag: '🇵🇭' },
  { codigo: 'TW', nome: 'Taiwan', flag: '🇹🇼' },
  { codigo: 'HK', nome: 'Hong Kong', flag: '🇭🇰' },
  { codigo: 'AU', nome: 'Austrália', flag: '🇦🇺' },
  { codigo: 'NZ', nome: 'Nova Zelândia', flag: '🇳🇿' },
  { codigo: 'CA', nome: 'Canadá', flag: '🇨🇦' },
  { codigo: 'MX', nome: 'México', flag: '🇲🇽' },
  { codigo: 'CL', nome: 'Chile', flag: '🇨🇱' },
  { codigo: 'AR', nome: 'Argentina', flag: '🇦🇷' },
  { codigo: 'UY', nome: 'Uruguai', flag: '🇺🇾' },
  { codigo: 'PY', nome: 'Paraguai', flag: '🇵🇾' },
  { codigo: 'BO', nome: 'Bolívia', flag: '🇧🇴' },
  { codigo: 'PE', nome: 'Peru', flag: '🇵🇪' },
  { codigo: 'CO', nome: 'Colômbia', flag: '🇨🇴' },
  { codigo: 'VE', nome: 'Venezuela', flag: '🇻🇪' },
  { codigo: 'EC', nome: 'Equador', flag: '🇪🇨' },
  { codigo: 'ZA', nome: 'África do Sul', flag: '🇿🇦' },
  { codigo: 'EG', nome: 'Egito', flag: '🇪🇬' },
  { codigo: 'MA', nome: 'Marrocos', flag: '🇲🇦' },
  { codigo: 'IL', nome: 'Israel', flag: '🇮🇱' },
  { codigo: 'AE', nome: 'Emirados Árabes', flag: '🇦🇪' },
  { codigo: 'SA', nome: 'Arábia Saudita', flag: '🇸🇦' }
];

const estadosBrasil = [
  { codigo: 'AC', nome: 'Acre', icms: 17, flag: '🏴' },
  { codigo: 'AL', nome: 'Alagoas', icms: 17, flag: '🏴' },
  { codigo: 'AP', nome: 'Amapá', icms: 18, flag: '🏴' },
  { codigo: 'AM', nome: 'Amazonas', icms: 18, flag: '🏴' },
  { codigo: 'BA', nome: 'Bahia', icms: 18, flag: '🏴' },
  { codigo: 'CE', nome: 'Ceará', icms: 18, flag: '🏴' },
  { codigo: 'DF', nome: 'Distrito Federal', icms: 18, flag: '🏴' },
  { codigo: 'ES', nome: 'Espírito Santo', icms: 17, flag: '🏴' },
  { codigo: 'GO', nome: 'Goiás', icms: 17, flag: '🏴' },
  { codigo: 'MA', nome: 'Maranhão', icms: 18, flag: '🏴' },
  { codigo: 'MT', nome: 'Mato Grosso', icms: 17, flag: '🏴' },
  { codigo: 'MS', nome: 'Mato Grosso do Sul', icms: 17, flag: '🏴' },
  { codigo: 'MG', nome: 'Minas Gerais', icms: 18, flag: '🏴' },
  { codigo: 'PA', nome: 'Pará', icms: 17, flag: '🏴' },
  { codigo: 'PB', nome: 'Paraíba', icms: 18, flag: '🏴' },
  { codigo: 'PR', nome: 'Paraná', icms: 18, flag: '🏴' },
  { codigo: 'PE', nome: 'Pernambuco', icms: 18, flag: '🏴' },
  { codigo: 'PI', nome: 'Piauí', icms: 18, flag: '🏴' },
  { codigo: 'RJ', nome: 'Rio de Janeiro', icms: 20, flag: '🏴' },
  { codigo: 'RN', nome: 'Rio Grande do Norte', icms: 18, flag: '🏴' },
  { codigo: 'RS', nome: 'Rio Grande do Sul', icms: 18, flag: '🏴' },
  { codigo: 'RO', nome: 'Rondônia', icms: 17, flag: '🏴' },
  { codigo: 'RR', nome: 'Roraima', icms: 17, flag: '🏴' },
  { codigo: 'SC', nome: 'Santa Catarina', icms: 17, flag: '🏴' },
  { codigo: 'SP', nome: 'São Paulo', icms: 18, flag: '🏴' },
  { codigo: 'SE', nome: 'Sergipe', icms: 18, flag: '🏴' },
  { codigo: 'TO', nome: 'Tocantins', icms: 18, flag: '🏴' }
];

export default function CalculadoraSimplificada() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  const [formData, setFormData] = useState<FormData>({
    valorUSD: '',
    taxaCambio: '5.85',
    peso: '',
    categoria: '',
    ncm: '',
    paisOrigemCodigo: 'CN',
    paisOrigemNome: 'China',
    cidadeDestino: '',
    estadoDestino: 'SP',
    frete: '',
    seguro: '',
    tipoFrete: 'aereo'
  });
  
  const [resultado, setResultado] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [erros, setErros] = useState<any>({});
  const [etapa, setEtapa] = useState(1);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-preenchimento baseado na categoria
    if (field === 'categoria') {
      const categoria = categorias.find(c => c.id === value);
      if (categoria) {
        setFormData(prev => ({
          ...prev,
          ncm: categoria.ncmPadrao
        }));
      }
    }

    // Auto-preenchimento do país
    if (field === 'paisOrigemCodigo') {
      const pais = paises.find(p => p.codigo === value);
      if (pais) {
        setFormData(prev => ({
          ...prev,
          paisOrigemNome: pais.nome
        }));
      }
    }

    // Limpar erro do campo
    if (erros[field]) {
      setErros(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Auto-preenchimento de frete baseado no tipo e peso
  useEffect(() => {
    if (!mounted) return;
    
    if (formData.peso && formData.tipoFrete && formData.paisOrigemCodigo) {
      const peso = parseFloat(formData.peso);
      let custoPorKg = 0;
      
      // Valores base por tipo de frete e país
      const custoBase = {
        'CN': { aereo: 25, maritimo: 8, express: 45 },
        'US': { aereo: 35, maritimo: 12, express: 55 },
        'DE': { aereo: 40, maritimo: 15, express: 60 }
      };
      
      const paisBase = custoBase[formData.paisOrigemCodigo as keyof typeof custoBase] || custoBase['CN'];
      custoPorKg = paisBase[formData.tipoFrete];
      
      const freteCalculado = peso * custoPorKg;
      
      setFormData(prev => ({
        ...prev,
        frete: freteCalculado.toFixed(2)
      }));
    }
  }, [formData.peso, formData.tipoFrete, formData.paisOrigemCodigo, mounted]);

  // Auto-preenchimento do seguro (0.5% do valor)
  useEffect(() => {
    if (!mounted) return;
    
    if (formData.valorUSD && formData.taxaCambio) {
      const valorBRL = parseFloat(formData.valorUSD) * parseFloat(formData.taxaCambio);
      const seguroCalculado = valorBRL * 0.005; // 0.5%
      
      setFormData(prev => ({
        ...prev,
        seguro: seguroCalculado.toFixed(2)
      }));
    }
  }, [formData.valorUSD, formData.taxaCambio, mounted]);

  const calcularViabilidade = async () => {
    setLoading(true);
    
    // Simulação de processamento
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const valorUSD = parseFloat(formData.valorUSD);
    const taxa = parseFloat(formData.taxaCambio);
    const frete = parseFloat(formData.frete || '0');
    const seguro = parseFloat(formData.seguro || '0');
    
    const valorBRL = valorUSD * taxa;
    const baseCalculo = valorBRL + frete + seguro;
    
    // Impostos baseados na categoria selecionada
    const categoria = categorias.find(c => c.id === formData.categoria);
    const aliquotas = categoria?.aliquotas || { ii: 20, ipi: 10 };
    
    const ii = baseCalculo * (aliquotas.ii / 100);
    const ipi = (baseCalculo + ii) * (aliquotas.ipi / 100);
    const pis = (baseCalculo + ii) * 0.0165;
    const cofins = (baseCalculo + ii) * 0.076;
    
    // ICMS baseado no estado
    const estado = estadosBrasil.find(e => e.codigo === formData.estadoDestino);
    const aliquotaICMS = estado?.icms || 18;
    const icms = (baseCalculo + ii + ipi) * (aliquotaICMS / 100);
    
    const siscomex = 154.23;
    const despachante = 300.00;
    
    const totalImpostos = ii + ipi + pis + cofins + icms + siscomex;
    const totalFinal = baseCalculo + totalImpostos + despachante;
    
    const resultadoCalculado = {
      valorUSD,
      valorBRL,
      baseCalculo,
      impostos: {
        ii,
        ipi,
        pis,
        cofins,
        icms,
        siscomex,
        total: totalImpostos
      },
      custos: {
        frete,
        seguro,
        despachante,
        total: frete + seguro + despachante
      },
      totalFinal,
      categoria: categoria?.nome || 'Não especificada',
      paisOrigemNome: formData.paisOrigemNome,
      estadoDestino: estado?.nome || 'São Paulo',
      aliquotaICMS,
      margem20: totalFinal * 1.2,
      margem30: totalFinal * 1.3,
      custoUnitario: totalFinal / (parseFloat(formData.peso) || 1),
      simulationId: `SIM-${Date.now()}`
    };
    
    setResultado(resultadoCalculado);
    setEtapa(3);
    setLoading(false);
  };

  const salvarSimulacao = async () => {
    if (!resultado) return;
    
    setLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const path = `/simulacao/${resultado.simulationId}?tipo=simplificada`;
      router.push(path);
    } catch (error) {
      console.error('Erro ao salvar simulação:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  const renderizarEtapa1 = () => (
    <Card className="border-l-4 border-l-yellow-500">
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <i className="ri-flashlight-line mr-2 text-yellow-500"></i>
          Etapa 1: Dados Básicos da Mercadoria
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Preencha as informações básicas sobre o produto que deseja importar
        </p>
      </div>

      <div className="space-y-6">
        {/* Valor e Câmbio */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-money-dollar-circle-line mr-2 text-green-500"></i>
              Valor da Mercadoria (USD) *
            </label>
            <input
              type="number"
              value={formData.valorUSD}
              onChange={(e) => handleInputChange('valorUSD', e.target.value)}
              placeholder="Ex: 2500.00"
              step="0.01"
              max="3000"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 text-lg font-semibold"
            />
            <p className="text-xs text-gray-500 mt-1">
              Limite máximo: US$ 3.000 para modalidade simplificada
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-exchange-line mr-2 text-blue-500"></i>
              Taxa de Câmbio (BRL/USD) *
            </label>
            <input
              type="number"
              value={formData.taxaCambio}
              onChange={(e) => handleInputChange('taxaCambio', e.target.value)}
              placeholder="Ex: 5.85"
              step="0.01"
              min="3.00"
              max="10.00"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 text-lg font-semibold"
            />
            <p className="text-xs text-gray-500 mt-1">
              Taxa atual do dólar (USD → BRL)
            </p>
          </div>
        </div>

        {/* Categoria do Produto */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            <i className="ri-price-tag-3-line mr-2 text-purple-500"></i>
            Categoria do Produto *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {categorias.map((categoria) => (
              <div
                key={categoria.id}
                onClick={() => handleInputChange('categoria', categoria.id)}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
                  formData.categoria === categoria.id
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-red-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{categoria.nome}</h4>
                  {formData.categoria === categoria.id && (
                    <i className="ri-check-line text-red-500"></i>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">{categoria.descricao}</p>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>II: {categoria.aliquotas.ii}%</span>
                  <span>IPI: {categoria.aliquotas.ipi}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* NCM Auto-preenchido */}
        {formData.categoria && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-barcode-line mr-2 text-indigo-500"></i>
              Código NCM (Auto-preenchido)
            </label>
            <input
              type="text"
              value={formData.ncm}
              onChange={(e) => handleInputChange('ncm', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-gray-50"
              placeholder="NCM será preenchido automaticamente"
            />
            <p className="text-xs text-gray-500 mt-1">
              Código NCM sugerido baseado na categoria selecionada
            </p>
          </div>
        )}

        {/* País de Origem */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <i className="ri-global-line mr-2 text-orange-500"></i>
            País de Origem *
          </label>
          <select
            value={formData.paisOrigemCodigo}
            onChange={(e) => handleInputChange('paisOrigemCodigo', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 pr-8"
          >
            {paises.map((pais) => (
              <option key={pais.codigo} value={pais.codigo}>
                {pais.flag} {pais.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end mt-8">
        <Button
          onClick={() => setEtapa(2)}
          disabled={!formData.valorUSD || !formData.categoria || !formData.paisOrigemCodigo}
          className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 flex items-center space-x-2"
        >
          <span>Próxima Etapa</span>
          <i className="ri-arrow-right-line"></i>
        </Button>
      </div>
    </Card>
  );

  const renderizarEtapa2 = () => (
    <Card className="border-l-4 border-l-blue-500">
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <i className="ri-truck-line mr-2 text-blue-500"></i>
          Etapa 2: Logística e Destino
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Configure os detalhes de frete, seguro e destino da mercadoria
        </p>
      </div>

      <div className="space-y-6">
        {/* Peso e Tipo de Frete */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-scales-3-line mr-2 text-purple-500"></i>
              Peso Total (kg) *
            </label>
            <input
              type="number"
              value={formData.peso}
              onChange={(e) => handleInputChange('peso', e.target.value)}
              placeholder="Ex: 15.5"
              step="0.1"
              max="30"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 text-lg font-semibold"
            />
            <p className="text-xs text-gray-500 mt-1">
              Peso total da mercadoria (máx. 30kg)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-plane-line mr-2 text-green-500"></i>
              Tipo de Frete *
            </label>
            <select
              value={formData.tipoFrete}
              onChange={(e) => handleInputChange('tipoFrete', e.target.value as 'aereo' | 'maritimo' | 'express')}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 pr-8"
            >
              <option value="aereo">✈️ Aéreo (15-25 dias) - Econômico</option>
              <option value="express">🚀 Express (5-10 dias) - Rápido</option>
              <option value="maritimo">🚢 Marítimo (30-45 dias) - Mais barato</option>
            </select>
          </div>
        </div>

        {/* Frete e Seguro Auto-calculados */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-ship-line mr-2 text-cyan-500"></i>
              Frete Internacional (USD) - Auto-calculado
            </label>
            <input
              type="number"
              value={formData.frete}
              onChange={(e) => handleInputChange('frete', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-gray-50"
              step="0.01"
            />
            <p className="text-xs text-gray-500 mt-1">
              Calculado automaticamente: {formData.paisOrigemNome} → Brasil
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-shield-check-line mr-2 text-teal-500"></i>
              Seguro (USD) - Auto-calculado (0.5%)
            </label>
            <input
              type="number"
              value={formData.seguro}
              onChange={(e) => handleInputChange('seguro', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-gray-50"
              step="0.01"
            />
            <p className="text-xs text-gray-500 mt-1">
              Seguro da mercadoria (0.5% do valor)
            </p>
          </div>
        </div>

        {/* Destino no Brasil */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-map-pin-line mr-2 text-red-500"></i>
              Cidade de Destino *
            </label>
            <input
              type="text"
              value={formData.cidadeDestino}
              onChange={(e) => handleInputChange('cidadeDestino', e.target.value)}
              placeholder="Ex: São Paulo"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <i className="ri-flag-line mr-2 text-yellow-500"></i>
              Estado de Destino *
            </label>
            <select
              value={formData.estadoDestino}
              onChange={(e) => handleInputChange('estadoDestino', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 pr-8"
            >
              {estadosBrasil.map((estado) => (
                <option key={estado.codigo} value={estado.codigo}>
                  {estado.flag} {estado.nome} - ICMS {estado.icms}%
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Prévia dos Custos */}
        {formData.valorUSD && formData.frete && formData.seguro && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-4 flex items-center">
              <i className="ri-eye-line mr-2"></i>
              Prévia dos Custos Base
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-sm text-blue-700">Mercadoria</p>
                <p className="text-lg font-bold text-blue-900">
                  R$ {(parseFloat(formData.valorUSD) * parseFloat(formData.taxaCambio)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-blue-700">Frete</p>
                <p className="text-lg font-bold text-blue-900">
                  R$ {(parseFloat(formData.frete) * parseFloat(formData.taxaCambio)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-blue-700">Seguro</p>
                <p className="text-lg font-bold text-blue-900">
                  R$ {(parseFloat(formData.seguro) * parseFloat(formData.taxaCambio)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-blue-700">Base Cálculo</p>
                <p className="text-lg font-bold text-blue-900">
                  R$ {((parseFloat(formData.valorUSD) + parseFloat(formData.frete) + parseFloat(formData.seguro)) * parseFloat(formData.taxaCambio)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
            
            <div className="mt-4 text-center">
              <p className="text-sm text-blue-700">
                Estado: <strong>{estadosBrasil.find(e => e.codigo === formData.estadoDestino)?.nome}</strong> - 
                ICMS: <strong>{estadosBrasil.find(e => e.codigo === formData.estadoDestino)?.icms}%</strong>
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between mt-8">
        <Button
          variant="outline"
          onClick={() => setEtapa(1)}
          className="flex items-center space-x-2"
        >
          <i className="ri-arrow-left-line"></i>
          <span>Etapa Anterior</span>
        </Button>

        <Button
          onClick={calcularViabilidade}
          disabled={!formData.peso || !formData.cidadeDestino}
          loading={loading}
          className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 flex items-center space-x-2"
        >
          <i className="ri-calculator-line"></i>
          <span>Calcular Viabilidade</span>
        </Button>
      </div>
    </Card>
  );

  const renderizarResultado = () => (
    <Card className="border-l-4 border-l-green-500">
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <i className="ri-file-chart-line mr-2 text-green-500"></i>
          Resultado da Simulação Simplificada
        </h3>
      </div>

      <div className="space-y-6">
        {/* Resumo Principal */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-sm text-green-700">Base de Cálculo</p>
              <p className="text-xl font-bold text-green-900">
                R$ {resultado.baseCalculo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-green-700">Total Impostos</p>
              <p className="text-xl font-bold text-green-900">
                R$ {resultado.impostos.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-green-700">Custos Logísticos</p>
              <p className="text-xl font-bold text-green-900">
                R$ {resultado.custos.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-green-700">TOTAL FINAL</p>
              <p className="text-3xl font-bold text-green-900">
                R$ {resultado.totalFinal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        {/* Informações da Simulação */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Informações da Simulação</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Categoria:</span>
                <span className="font-semibold">{resultado.categoria}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">País de Origem:</span>
                <span className="font-semibold">{resultado.paisOrigemNome}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Estado Destino:</span>
                <span className="font-semibold">{resultado.estadoDestino}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">ICMS Aplicado:</span>
                <span className="font-semibold">{resultado.aliquotaICMS}%</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Análise de Margem</h4>
            <div className="space-y-3">
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <div className="flex justify-between">
                  <span className="text-blue-700">Margem 20%:</span>
                  <span className="font-bold text-blue-900">
                    R$ {resultado.margem20.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-200">
                <div className="flex justify-between">
                  <span className="text-yellow-700">Margem 30%:</span>
                  <span className="font-bold text-yellow-900">
                    R$ {resultado.margem30.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detalhamento dos Impostos */}
        <div>
          <h4 className="font-medium text-gray-900 mb-4">Detalhamento dos Impostos</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">Imposto Importação</p>
              <p className="text-lg font-bold text-blue-900">
                R$ {resultado.impostos.ii.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-700">IPI</p>
              <p className="text-lg font-bold text-purple-900">
                R$ {resultado.impostos.ipi.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-700">PIS</p>
              <p className="text-lg font-bold text-green-900">
                R$ {resultado.impostos.pis.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <p className="text-sm text-orange-700">COFINS</p>
              <p className="text-lg font-bold text-orange-900">
                R$ {resultado.impostos.cofins.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-center p-3 bg-indigo-50 rounded-lg">
              <p className="text-sm text-indigo-700">ICMS</p>
              <p className="text-lg font-bold text-indigo-900">
                R$ {resultado.impostos.icms.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">SISCOMEX</p>
              <p className="text-lg font-bold text-gray-900">
                R$ {resultado.impostos.siscomex.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        {/* Ações */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={salvarSimulacao}
            loading={loading}
            className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
          >
            <i className="ri-save-line mr-2"></i>
            Salvar Simulação
          </Button>
          
          <Button
            variant="outline"
            onClick={() => window.print()}
            className="border-red-500 text-red-600 hover:bg-red-50"
          >
            <i className="ri-printer-line mr-2"></i>
            Exportar PDF
          </Button>

          <Button
            variant="outline"
            onClick={() => {
              setEtapa(1);
              setResultado(null);
              setFormData({
                valorUSD: '',
                taxaCambio: '5.85',
                peso: '',
                categoria: '',
                ncm: '',
                paisOrigemCodigo: 'CN',
                paisOrigemNome: 'China',
                cidadeDestino: '',
                estadoDestino: 'SP',
                frete: '',
                seguro: '',
                tipoFrete: 'aereo'
              });
            }}
          >
            <i className="ri-refresh-line mr-2"></i>
            Nova Simulação
          </Button>
        </div>
      </div>
    </Card>
  );

  const renderizarProgresso = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 font-semibold ${
              step === etapa 
                ? 'bg-red-600 text-white border-red-600' 
                : step < etapa 
                  ? 'bg-green-500 text-white border-green-500'
                  : 'bg-gray-200 text-gray-500 border-gray-300'
            }`}>
              {step < etapa ? (
                <i className="ri-check-line"></i>
              ) : (
                step
              )}
            </div>
            {step < 3 && (
              <div className={`w-20 h-1 mx-2 ${
                step < etapa ? 'bg-green-500' : 'bg-gray-300'
              }`}></div>
            )}
          </div>
        ))}
      </div>
      
      <div className="flex justify-between mt-4 text-sm">
        <span className={etapa === 1 ? 'font-semibold text-red-600' : 'text-gray-500'}>
          Dados Básicos
        </span>
        <span className={etapa === 2 ? 'font-semibold text-red-600' : 'text-gray-500'}>
          Logística
        </span>
        <span className={etapa === 3 ? 'font-semibold text-red-600' : 'text-gray-500'}>
          Resultado
        </span>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {renderizarProgresso()}

      {etapa === 1 && renderizarEtapa1()}
      {etapa === 2 && renderizarEtapa2()}
      {etapa === 3 && renderizarResultado()}
    </div>
  );
}