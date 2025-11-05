// Dados de países com flags para seleção
export const paises = [
  { codigo: 'CN', nome: 'China', flag: '🇨🇳', continente: 'Ásia' },
  { codigo: 'DE', nome: 'Alemanha', flag: '🇩🇪', continente: 'Europa' },
  { codigo: 'US', nome: 'Estados Unidos', flag: '🇺🇸', continente: 'América do Norte' },
  { codigo: 'JP', nome: 'Japão', flag: '🇯🇵', continente: 'Ásia' },
  { codigo: 'KR', nome: 'Coreia do Sul', flag: '🇰🇷', continente: 'Ásia' },
  { codigo: 'IT', nome: 'Itália', flag: '🇮🇹', continente: 'Europa' },
  { codigo: 'FR', nome: 'França', flag: '🇫🇷', continente: 'Europa' },
  { codigo: 'GB', nome: 'Reino Unido', flag: '🇬🇧', continente: 'Europa' },
  { codigo: 'ES', nome: 'Espanha', flag: '🇪🇸', continente: 'Europa' },
  { codigo: 'NL', nome: 'Holanda', flag: '🇳🇱', continente: 'Europa' },
  { codigo: 'BE', nome: 'Bélgica', flag: '🇧🇪', continente: 'Europa' },
  { codigo: 'CH', nome: 'Suíça', flag: '🇨🇭', continente: 'Europa' },
  { codigo: 'AT', nome: 'Áustria', flag: '🇦🇹', continente: 'Europa' },
  { codigo: 'SE', nome: 'Suécia', flag: '🇸🇪', continente: 'Europa' },
  { codigo: 'NO', nome: 'Noruega', flag: '🇳🇴', continente: 'Europa' },
  { codigo: 'DK', nome: 'Dinamarca', flag: '🇩🇰', continente: 'Europa' },
  { codigo: 'FI', nome: 'Finlândia', flag: '🇫🇮', continente: 'Europa' },
  { codigo: 'PL', nome: 'Polônia', flag: '🇵🇱', continente: 'Europa' },
  { codigo: 'CZ', nome: 'República Tcheca', flag: '🇨🇿', continente: 'Europa' },
  { codigo: 'HU', nome: 'Hungria', flag: '🇭🇺', continente: 'Europa' },
  { codigo: 'PT', nome: 'Portugal', flag: '🇵🇹', continente: 'Europa' },
  { codigo: 'IE', nome: 'Irlanda', flag: '🇮🇪', continente: 'Europa' },
  { codigo: 'GR', nome: 'Grécia', flag: '🇬🇷', continente: 'Europa' },
  { codigo: 'TR', nome: 'Turquia', flag: '🇹🇷', continente: 'Europa' },
  { codigo: 'RU', nome: 'Rússia', flag: '🇷🇺', continente: 'Europa' },
  { codigo: 'IN', nome: 'Índia', flag: '🇮🇳', continente: 'Ásia' },
  { codigo: 'TH', nome: 'Tailândia', flag: '🇹🇭', continente: 'Ásia' },
  { codigo: 'VN', nome: 'Vietnã', flag: '🇻🇳', continente: 'Ásia' },
  { codigo: 'ID', nome: 'Indonésia', flag: '🇮🇩', continente: 'Ásia' },
  { codigo: 'MY', nome: 'Malásia', flag: '🇲🇾', continente: 'Ásia' },
  { codigo: 'SG', nome: 'Singapura', flag: '🇸🇬', continente: 'Ásia' },
  { codigo: 'PH', nome: 'Filipinas', flag: '🇵🇭', continente: 'Ásia' },
  { codigo: 'TW', nome: 'Taiwan', flag: '🇹🇼', continente: 'Ásia' },
  { codigo: 'HK', nome: 'Hong Kong', flag: '🇭🇰', continente: 'Ásia' },
  { codigo: 'AU', nome: 'Austrália', flag: '🇦🇺', continente: 'Oceania' },
  { codigo: 'NZ', nome: 'Nova Zelândia', flag: '🇳🇿', continente: 'Oceania' },
  { codigo: 'CA', nome: 'Canadá', flag: '🇨🇦', continente: 'América do Norte' },
  { codigo: 'MX', nome: 'México', flag: '🇲🇽', continente: 'América do Norte' },
  { codigo: 'CL', nome: 'Chile', flag: '🇨🇱', continente: 'América do Sul' },
  { codigo: 'AR', nome: 'Argentina', flag: '🇦🇷', continente: 'América do Sul' },
  { codigo: 'UY', nome: 'Uruguai', flag: '🇺🇾', continente: 'América do Sul' },
  { codigo: 'PY', nome: 'Paraguai', flag: '🇵🇾', continente: 'América do Sul' },
  { codigo: 'BO', nome: 'Bolívia', flag: '🇧🇴', continente: 'América do Sul' },
  { codigo: 'PE', nome: 'Peru', flag: '🇵🇪', continente: 'América do Sul' },
  { codigo: 'CO', nome: 'Colômbia', flag: '🇨🇴', continente: 'América do Sul' },
  { codigo: 'VE', nome: 'Venezuela', flag: '🇻🇪', continente: 'América do Sul' },
  { codigo: 'EC', nome: 'Equador', flag: '🇪🇨', continente: 'América do Sul' },
  { codigo: 'ZA', nome: 'África do Sul', flag: '🇿🇦', continente: 'África' },
  { codigo: 'EG', nome: 'Egito', flag: '🇪🇬', continente: 'África' },
  { codigo: 'MA', nome: 'Marrocos', flag: '🇲🇦', continente: 'África' },
  { codigo: 'IL', nome: 'Israel', flag: '🇮🇱', continente: 'Ásia' },
  { codigo: 'AE', nome: 'Emirados Árabes', flag: '🇦🇪', continente: 'Ásia' },
  { codigo: 'SA', nome: 'Arábia Saudita', flag: '🇸🇦', continente: 'Ásia' }
];

// Estados brasileiros com flags e dados de ICMS
export const estadosBrasil = [
  { codigo: 'AC', nome: 'Acre', icms: 17, flag: '🏴󠁢󠁲󠁡󠁣󠁿', regiao: 'Norte', capital: 'Rio Branco' },
  { codigo: 'AL', nome: 'Alagoas', icms: 17, flag: '🏴󠁢󠁲󠁡󠁬󠁿', regiao: 'Nordeste', capital: 'Maceió' },
  { codigo: 'AP', nome: 'Amapá', icms: 18, flag: '🏴󠁢󠁲󠁡󠁰󠁿', regiao: 'Norte', capital: 'Macapá' },
  { codigo: 'AM', nome: 'Amazonas', icms: 18, flag: '🏴󠁢󠁲󠁡󠁭󠁿', regiao: 'Norte', capital: 'Manaus' },
  { codigo: 'BA', nome: 'Bahia', icms: 18, flag: '🏴󠁢󠁲󠁢󠁡󠁿', regiao: 'Nordeste', capital: 'Salvador' },
  { codigo: 'CE', nome: 'Ceará', icms: 18, flag: '🏴󠁢󠁲󠁣󠁥󠁿', regiao: 'Nordeste', capital: 'Fortaleza' },
  { codigo: 'DF', nome: 'Distrito Federal', icms: 18, flag: '🏴󠁢󠁲󠁤󠁦󠁿', regiao: 'Centro-Oeste', capital: 'Brasília' },
  { codigo: 'ES', nome: 'Espírito Santo', icms: 17, flag: '🏴󠁢󠁲󠁥󠁳󠁿', regiao: 'Sudeste', capital: 'Vitória' },
  { codigo: 'GO', nome: 'Goiás', icms: 17, flag: '🏴󠁢󠁲󠁧󠁯󠁿', regiao: 'Centro-Oeste', capital: 'Goiânia' },
  { codigo: 'MA', nome: 'Maranhão', icms: 18, flag: '🏴󠁢󠁲󠁭󠁡󠁿', regiao: 'Nordeste', capital: 'São Luís' },
  { codigo: 'MT', nome: 'Mato Grosso', icms: 17, flag: '🏴󠁢󠁲󠁭󠁴󠁿', regiao: 'Centro-Oeste', capital: 'Cuiabá' },
  { codigo: 'MS', nome: 'Mato Grosso do Sul', icms: 17, flag: '🏴󠁢󠁲󠁭󠁳󠁿', regiao: 'Centro-Oeste', capital: 'Campo Grande' },
  { codigo: 'MG', nome: 'Minas Gerais', icms: 18, flag: '🏴󠁢󠁲󠁭󠁧󠁿', regiao: 'Sudeste', capital: 'Belo Horizonte' },
  { codigo: 'PA', nome: 'Pará', icms: 17, flag: '🏴󠁢󠁲󠁰󠁡󠁿', regiao: 'Norte', capital: 'Belém' },
  { codigo: 'PB', nome: 'Paraíba', icms: 18, flag: '🏴󠁢󠁲󠁰󠁢󠁿', regiao: 'Nordeste', capital: 'João Pessoa' },
  { codigo: 'PR', nome: 'Paraná', icms: 18, flag: '🏴󠁢󠁲󠁰󠁲󠁿', regiao: 'Sul', capital: 'Curitiba' },
  { codigo: 'PE', nome: 'Pernambuco', icms: 18, flag: '🏴󠁢󠁲󠁰󠁥󠁿', regiao: 'Nordeste', capital: 'Recife' },
  { codigo: 'PI', nome: 'Piauí', icms: 18, flag: '🏴󠁢󠁲󠁰󠁩󠁿', regiao: 'Nordeste', capital: 'Teresina' },
  { codigo: 'RJ', nome: 'Rio de Janeiro', icms: 20, flag: '🏴󠁢󠁲󠁲󠁪󠁿', regiao: 'Sudeste', capital: 'Rio de Janeiro' },
  { codigo: 'RN', nome: 'Rio Grande do Norte', icms: 18, flag: '🏴󠁢󠁲󠁲󠁮󠁿', regiao: 'Nordeste', capital: 'Natal' },
  { codigo: 'RS', nome: 'Rio Grande do Sul', icms: 18, flag: '🏴󠁢󠁲󠁲󠁳󠁿', regiao: 'Sul', capital: 'Porto Alegre' },
  { codigo: 'RO', nome: 'Rondônia', icms: 17, flag: '🏴󠁢󠁲󠁲󠁯󠁿', regiao: 'Norte', capital: 'Porto Velho' },
  { codigo: 'RR', nome: 'Roraima', icms: 17, flag: '🏴󠁢󠁲󠁲󠁲󠁿', regiao: 'Norte', capital: 'Boa Vista' },
  { codigo: 'SC', nome: 'Santa Catarina', icms: 17, flag: '🏴󠁢󠁲󠁳󠁣󠁿', regiao: 'Sul', capital: 'Florianópolis' },
  { codigo: 'SP', nome: 'São Paulo', icms: 18, flag: '🏴󠁢󠁲󠁳󠁰󠁿', regiao: 'Sudeste', capital: 'São Paulo' },
  { codigo: 'SE', nome: 'Sergipe', icms: 18, flag: '🏴󠁢󠁲󠁳󠁥󠁿', regiao: 'Nordeste', capital: 'Aracaju' },
  { codigo: 'TO', nome: 'Tocantins', icms: 18, flag: '🏴󠁢󠁲󠁴󠁯󠁿', regiao: 'Norte', capital: 'Palmas' }
];

// Categorias de produtos com NCM e alíquotas
export const categoriasProdutos = [
  {
    id: 'eletronicos',
    nome: 'Eletrônicos e Tecnologia',
    ncmPadrao: '8517.12.00',
    aliquotas: { ii: 16, ipi: 15 },
    descricao: 'Smartphones, tablets, computadores, acessórios',
    icon: 'ri-smartphone-line',
    cor: 'blue'
  },
  {
    id: 'vestuario',
    nome: 'Vestuário e Acessórios',
    ncmPadrao: '6109.10.00',
    aliquotas: { ii: 35, ipi: 0 },
    descricao: 'Roupas, calçados, bolsas, acessórios de moda',
    icon: 'ri-shirt-line',
    cor: 'pink'
  },
  {
    id: 'casa-jardim',
    nome: 'Casa e Jardim',
    ncmPadrao: '9405.10.00',
    aliquotas: { ii: 20, ipi: 5 },
    descricao: 'Móveis, decoração, utensílios domésticos',
    icon: 'ri-home-4-line',
    cor: 'green'
  },
  {
    id: 'esporte-lazer',
    nome: 'Esporte e Lazer',
    ncmPadrao: '9506.70.00',
    aliquotas: { ii: 20, ipi: 15 },
    descricao: 'Equipamentos esportivos, brinquedos, jogos',
    icon: 'ri-football-line',
    cor: 'orange'
  },
  {
    id: 'automotivo',
    nome: 'Automotivo',
    ncmPadrao: '8708.99.00',
    aliquotas: { ii: 18, ipi: 25 },
    descricao: 'Peças, acessórios e componentes automotivos',
    icon: 'ri-car-line',
    cor: 'red'
  },
  {
    id: 'beleza-saude',
    nome: 'Beleza e Saúde',
    ncmPadrao: '3304.99.00',
    aliquotas: { ii: 18, ipi: 20 },
    descricao: 'Cosméticos, produtos de higiene, suplementos',
    icon: 'ri-heart-pulse-line',
    cor: 'purple'
  },
  {
    id: 'ferramentas',
    nome: 'Ferramentas e Industriais',
    ncmPadrao: '8205.59.00',
    aliquotas: { ii: 20, ipi: 5 },
    descricao: 'Ferramentas manuais, equipamentos industriais',
    icon: 'ri-hammer-line',
    cor: 'gray'
  },
  {
    id: 'outros',
    nome: 'Outros Produtos',
    ncmPadrao: '9999.99.99',
    aliquotas: { ii: 20, ipi: 10 },
    descricao: 'Produtos não categorizados',
    icon: 'ri-more-line',
    cor: 'indigo'
  }
];

// Função para obter dados do país por código
export const obterPaisPorCodigo = (codigo: string) => {
  return paises.find(pais => pais.codigo === codigo);
};

// Função para obter dados do estado por código
export const obterEstadoPorCodigo = (codigo: string) => {
  return estadosBrasil.find(estado => estado.codigo === codigo);
};

// Função para obter categoria por ID
export const obterCategoriaPorId = (id: string) => {
  return categoriasProdutos.find(categoria => categoria.id === id);
};

// Função para calcular frete baseado no país e tipo
export const calcularFrete = (paisCodigo: string, peso: number, tipoFrete: 'aereo' | 'maritimo' | 'express') => {
  const custoBase = {
    'CN': { aereo: 25, maritimo: 8, express: 45 },
    'US': { aereo: 35, maritimo: 12, express: 55 },
    'DE': { aereo: 40, maritimo: 15, express: 60 },
    'JP': { aereo: 30, maritimo: 10, express: 50 },
    'KR': { aereo: 28, maritimo: 9, express: 48 }
  };
  
  const paisBase = custoBase[paisCodigo as keyof typeof custoBase] || custoBase['CN'];
  return peso * paisBase[tipoFrete];
};

// Função para calcular seguro (0.5% do valor)
export const calcularSeguro = (valorUSD: number, taxaCambio: number) => {
  const valorBRL = valorUSD * taxaCambio;
  return valorBRL * 0.005; // 0.5%
};

// Função para obter alíquotas por NCM
export const obterAliquotasPorNCM = (ncm: string) => {
  const primeirosDigitos = ncm.substring(0, 4);
  
  const tabelaAliquotas: { [key: string]: { ii: number; ipi: number; descricao: string } } = {
    '8517': { ii: 16, ipi: 15, descricao: 'Equipamentos de telecomunicações' },
    '8518': { ii: 20, ipi: 10, descricao: 'Alto-falantes, fones de ouvido' },
    '8471': { ii: 16, ipi: 5, descricao: 'Máquinas de processamento de dados' },
    '8528': { ii: 20, ipi: 10, descricao: 'Monitores, televisores' },
    '6109': { ii: 35, ipi: 0, descricao: 'Camisetas de malha' },
    '6204': { ii: 35, ipi: 0, descricao: 'Vestuário feminino' },
    '8703': { ii: 35, ipi: 25, descricao: 'Automóveis de passageiros' },
    '3304': { ii: 18, ipi: 20, descricao: 'Produtos de beleza e maquiagem' },
    '9503': { ii: 20, ipi: 50, descricao: 'Brinquedos' },
    '9405': { ii: 20, ipi: 5, descricao: 'Aparelhos de iluminação' },
    '4202': { ii: 20, ipi: 15, descricao: 'Malas e artigos de viagem' },
    '9506': { ii: 20, ipi: 15, descricao: 'Artigos de esporte' },
    '9401': { ii: 20, ipi: 10, descricao: 'Assentos e móveis' },
    '8205': { ii: 20, ipi: 5, descricao: 'Ferramentas manuais' },
    '6912': { ii: 20, ipi: 10, descricao: 'Artigos cerâmicos' }
  };
  
  return tabelaAliquotas[primeirosDigitos] || { ii: 20, ipi: 10, descricao: 'Categoria não especificada' };
};

// Tipos TypeScript para uso nos componentes
export interface Pais {
  codigo: string;
  nome: string;
  flag: string;
  continente: string;
}

export interface EstadoBrasil {
  codigo: string;
  nome: string;
  icms: number;
  flag: string;
  regiao: string;
  capital: string;
}

export interface CategoriaProduto {
  id: string;
  nome: string;
  ncmPadrao: string;
  aliquotas: {
    ii: number;
    ipi: number;
  };
  descricao: string;
  icon: string;
  cor: string;
}