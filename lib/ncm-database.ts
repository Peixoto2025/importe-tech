
export interface NCMData {
  code: string;
  description: string;
  productName: string;
  category: string;
  chapter: string;
  chapterDescription: string;
  section: string;
  sectionDescription: string;
  importTax: number;
  ipi: number;
  pis: number;
  cofins: number;
  icms: {
    min: number;
    max: number;
    average: number;
  };
  totalTax: number;
  requiredLicenses: Array<{
    organ: string;
    name: string;
    difficulty: 'baixa' | 'media' | 'alta';
    cost: string;
    timeframe: string;
  }>;
  keywords: string[];
  relatedNCMs: string[];
  lastUpdate: string;
}

export const NCM_DATABASE: NCMData[] = [
  // Eletrônicos - Capítulo 85
  {
    code: '8517.12.31',
    description: 'Telefones para redes celulares, exceto por satélite',
    productName: 'Smartphone, Celular, Telefone Móvel',
    category: 'Eletrônicos',
    chapter: '85',
    chapterDescription: 'Máquinas, aparelhos e materiais elétricos, e suas partes',
    section: 'XVI',
    sectionDescription: 'Máquinas e aparelhos, material elétrico',
    importTax: 16.0,
    ipi: 15.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 17.0, max: 25.0, average: 18.0 },
    totalTax: 60.75,
    requiredLicenses: [
      {
        organ: 'ANATEL',
        name: 'Homologação de Produto de Telecomunicações',
        difficulty: 'alta',
        cost: 'R$ 15.000 - R$ 25.000',
        timeframe: '60-90 dias'
      }
    ],
    keywords: ['smartphone', 'celular', 'telefone', 'móvel', 'android', 'iphone', '4g', '5g', 'dual chip'],
    relatedNCMs: ['8517.12.39', '8517.18.99', '8518.30.00'],
    lastUpdate: '2024-01-15'
  },
  {
    code: '8518.30.00',
    description: 'Fones de ouvido e auscultadores, mesmo combinados com microfone',
    productName: 'Fone de Ouvido, Headphone, Earphone',
    category: 'Acessórios de Audio',
    chapter: '85',
    chapterDescription: 'Máquinas, aparelhos e materiais elétricos, e suas partes',
    section: 'XVI',
    sectionDescription: 'Máquinas e aparelhos, material elétrico',
    importTax: 20.0,
    ipi: 10.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 19.0 },
    totalTax: 60.75,
    requiredLicenses: [
      {
        organ: 'ANATEL',
        name: 'Certificação para Dispositivos Bluetooth',
        difficulty: 'media',
        cost: 'R$ 6.000 - R$ 10.000',
        timeframe: '30-45 dias'
      }
    ],
    keywords: ['fone', 'headphone', 'earphone', 'bluetooth', 'sem fio', 'wireless', 'gaming', 'noise cancelling'],
    relatedNCMs: ['8518.21.00', '8518.22.00', '8517.12.31'],
    lastUpdate: '2024-01-15'
  },
  {
    code: '8471.30.12',
    description: 'Máquinas automáticas para processamento de dados, portáteis, de peso não superior a 10 kg',
    productName: 'Notebook, Laptop, Ultrabook',
    category: 'Informática',
    chapter: '84',
    chapterDescription: 'Reatores nucleares, caldeiras, máquinas, aparelhos e instrumentos mecânicos',
    section: 'XVI',
    sectionDescription: 'Máquinas e aparelhos, material elétrico',
    importTax: 16.0,
    ipi: 5.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 18.0 },
    totalTax: 50.75,
    requiredLicenses: [
      {
        organ: 'INMETRO',
        name: 'Etiqueta Nacional de Conservação de Energia',
        difficulty: 'baixa',
        cost: 'R$ 3.000 - R$ 5.000',
        timeframe: '20-30 dias'
      }
    ],
    keywords: ['notebook', 'laptop', 'ultrabook', 'computador', 'portátil', 'intel', 'amd', 'gaming'],
    relatedNCMs: ['8471.30.19', '8471.41.10', '8528.72.10'],
    lastUpdate: '2024-01-15'
  },
  {
    code: '8528.72.10',
    description: 'Aparelhos receptores de televisão, mesmo que incorporem um aparelho receptor de radiodifusão ou de som ou video',
    productName: 'Smart TV, Televisão, Monitor TV',
    category: 'Eletrônicos',
    chapter: '85',
    chapterDescription: 'Máquinas, aparelhos e materiais elétricos, e suas partes',
    section: 'XVI',
    sectionDescription: 'Máquinas e aparelhos, material elétrico',
    importTax: 20.0,
    ipi: 10.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 18.0 },
    totalTax: 59.75,
    requiredLicenses: [
      {
        organ: 'ANATEL',
        name: 'Certificação para Equipamentos com WiFi',
        difficulty: 'media',
        cost: 'R$ 8.000 - R$ 12.000',
        timeframe: '45-60 dias'
      }
    ],
    keywords: ['tv', 'televisão', 'smart tv', 'led', 'oled', 'qled', '4k', '8k', 'android tv'],
    relatedNCMs: ['8528.72.90', '8528.73.10', '8471.60.52'],
    lastUpdate: '2024-01-15'
  },
  {
    code: '9102.12.00',
    description: 'Relógios de pulso, de bolsote semelhantes, incluindo os cronômetros, com caixa de metais preciosos',
    productName: 'Relógio, Smartwatch, Relógio Inteligente',
    category: 'Relógios e Acessórios',
    chapter: '91',
    chapterDescription: 'Artigos de relojoaria',
    section: 'XVIII',
    sectionDescription: 'Instrumentos e aparelhos de óptica, fotografia, cinematografia, medida, controle',
    importTax: 20.0,
    ipi: 15.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 18.0 },
    totalTax: 64.75,
    requiredLicenses: [],
    keywords: ['relógio', 'smartwatch', 'watch', 'fitness', 'apple watch', 'samsung', 'esportivo'],
    relatedNCMs: ['9102.19.00', '9102.21.00', '9013.80.00'],
    lastUpdate: '2024-01-15'
  },

  // Têxtil - Capítulo 61-62
  {
    code: '6109.10.00',
    description: 'Camisetas, camisetas interiores e outras camisetas de malha, de algodão',
    productName: 'Camiseta, T-shirt, Blusa',
    category: 'Vestuário',
    chapter: '61',
    chapterDescription: 'Vestuário e seus acessórios, de malha',
    section: 'XI',
    sectionDescription: 'Matérias têxteis e suas obras',
    importTax: 35.0,
    ipi: 0.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 17.0, max: 25.0, average: 18.0 },
    totalTax: 64.75,
    requiredLicenses: [],
    keywords: ['camiseta', 't-shirt', 'blusa', 'malha', 'algodão', 'manga curta', 'casual'],
    relatedNCMs: ['6109.90.00', '6204.61.00', '6110.20.00'],
    lastUpdate: '2024-01-15'
  },
  {
    code: '6204.62.00',
    description: 'Calças, calções e shorts, de algodão, para mulheres ou meninas',
    productName: 'Calça Feminina, Short, Bermuda',
    category: 'Vestuário',
    chapter: '62',
    chapterDescription: 'Vestuário e seus acessórios, exceto de malha',
    section: 'XI',
    sectionDescription: 'Matérias têxteis e suas obras',
    importTax: 35.0,
    ipi: 0.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 17.0, max: 25.0, average: 18.0 },
    totalTax: 64.75,
    requiredLicenses: [],
    keywords: ['calça', 'short', 'bermuda', 'feminina', 'algodão', 'jeans', 'casual'],
    relatedNCMs: ['6203.42.90', '6204.63.00', '6204.69.90'],
    lastUpdate: '2024-01-15'
  },

  // Automotivo - Capítulo 87
  {
    code: '8703.23.10',
    description: 'Automóveis de passageiros, com motor de pistão alternativo, de ignição por centelha',
    productName: 'Automóvel, Carro de Passeio, Veículo',
    category: 'Automotivo',
    chapter: '87',
    chapterDescription: 'Veículos automóveis, tratores, ciclos',
    section: 'XVII',
    sectionDescription: 'Material de transporte',
    importTax: 35.0,
    ipi: 25.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 12.0, max: 25.0, average: 18.0 },
    totalTax: 89.75,
    requiredLicenses: [
      {
        organ: 'INMETRO',
        name: 'Programa Brasileiro de Avaliação da Conformidade Veicular',
        difficulty: 'alta',
        cost: 'R$ 50.000 - R$ 100.000',
        timeframe: '120-180 dias'
      },
      {
        organ: 'IBAMA',
        name: 'Licença Ambiental para Veículos',
        difficulty: 'alta',
        cost: 'R$ 25.000 - R$ 40.000',
        timeframe: '90-120 dias'
      }
    ],
    keywords: ['carro', 'automóvel', 'veículo', 'passeio', 'sedan', 'hatch', 'suv'],
    relatedNCMs: ['8703.24.10', '8703.32.10', '8708.29.99'],
    lastUpdate: '2024-01-15'
  },

  // Cosméticos - Capítulo 33
  {
    code: '3304.10.00',
    description: 'Produtos de beleza ou de maquiagem preparados e preparações para conservação ou cuidados da pele',
    productName: 'Base, Maquiagem, Cosmético',
    category: 'Cosméticos',
    chapter: '33',
    chapterDescription: 'Óleos essenciais e resinoides; produtos de perfumaria ou de toucador',
    section: 'VI',
    sectionDescription: 'Produtos das indústrias químicas ou das indústrias conexas',
    importTax: 18.0,
    ipi: 20.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 20.0 },
    totalTax: 69.75,
    requiredLicenses: [
      {
        organ: 'ANVISA',
        name: 'Registro de Produto de Higiene Pessoal e Cosmético',
        difficulty: 'media',
        cost: 'R$ 5.000 - R$ 15.000',
        timeframe: '90-120 dias'
      }
    ],
    keywords: ['maquiagem', 'base', 'cosmético', 'beleza', 'skincare', 'cuidados', 'pele'],
    relatedNCMs: ['3304.20.00', '3304.30.00', '3305.10.00'],
    lastUpdate: '2024-01-15'
  },

  // Brinquedos - Capítulo 95
  {
    code: '9503.00.21',
    description: 'Brinquedos representando animais ou seres não humanos, mesmo não caracterizados',
    productName: 'Brinquedo, Boneco, Action Figure',
    category: 'Brinquedos',
    chapter: '95',
    chapterDescription: 'Brinquedos, jogos, artigos para divertimento ou para esporte',
    section: 'XX',
    sectionDescription: 'Mercadorias e produtos diversos',
    importTax: 20.0,
    ipi: 50.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 18.0 },
    totalTax: 99.75,
    requiredLicenses: [
      {
        organ: 'INMETRO',
        name: 'Certificação de Conformidade para Brinquedos',
        difficulty: 'alta',
        cost: 'R$ 10.000 - R$ 20.000',
        timeframe: '60-90 dias'
      }
    ],
    keywords: ['brinquedo', 'boneco', 'action figure', 'infantil', 'criança', 'educativo'],
    relatedNCMs: ['9503.00.29', '9503.00.31', '9503.00.99'],
    lastUpdate: '2024-01-15'
  },

  // Iluminação - Capítulo 94
  {
    code: '9405.40.99',
    description: 'Outros aparelhos de iluminação elétrica e suas partes',
    productName: 'Luminária LED, Lâmpada, Iluminação',
    category: 'Iluminação',
    chapter: '94',
    chapterDescription: 'Móveis; mobiliário médico-cirúrgico; colchões, almofadas',
    section: 'XX',
    sectionDescription: 'Mercadorias e produtos diversos',
    importTax: 20.0,
    ipi: 5.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 18.0 },
    totalTax: 54.75,
    requiredLicenses: [
      {
        organ: 'INMETRO',
        name: 'Etiqueta Nacional de Conservação de Energia (ENCE)',
        difficulty: 'baixa',
        cost: 'R$ 2.000 - R$ 4.000',
        timeframe: '15-30 dias'
      }
    ],
    keywords: ['luminária', 'lâmpada', 'led', 'iluminação', 'spot', 'pendente', 'arandela'],
    relatedNCMs: ['9405.10.00', '9405.20.00', '8539.31.00'],
    lastUpdate: '2024-01-15'
  },

  // Bagagem - Capítulo 42
  {
    code: '4202.12.00',
    description: 'Malas, maletas e estojos para ferramentas, com a superfície exterior de plástico ou de matérias têxteis',
    productName: 'Mala de Viagem, Bagagem, Mochila',
    category: 'Bagagem e Acessórios',
    chapter: '42',
    chapterDescription: 'Obras de couro; artigos de correeiro ou de seleiro',
    section: 'VIII',
    sectionDescription: 'Peles, couros, peleteria e obras destas matérias',
    importTax: 20.0,
    ipi: 15.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 18.0 },
    totalTax: 64.75,
    requiredLicenses: [],
    keywords: ['mala', 'bagagem', 'mochila', 'viagem', 'trolley', 'executiva', 'escolar'],
    relatedNCMs: ['4202.11.00', '4202.19.00', '4202.22.00'],
    lastUpdate: '2024-01-15'
  },

  // Equipamentos de Fitness - Capítulo 95
  {
    code: '9506.91.00',
    description: 'Artigos e equipamentos para cultura física, ginástica ou atletismo',
    productName: 'Equipamento de Ginástica, Fitness, Academia',
    category: 'Esportes e Fitness',
    chapter: '95',
    chapterDescription: 'Brinquedos, jogos, artigos para divertimento ou para esporte',
    section: 'XX',
    sectionDescription: 'Mercadorias e produtos diversos',
    importTax: 20.0,
    ipi: 15.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 18.0 },
    totalTax: 64.75,
    requiredLicenses: [],
    keywords: ['academia', 'fitness', 'ginástica', 'esteira', 'bicicleta', 'halteres', 'exercício'],
    relatedNCMs: ['9506.99.00', '9019.10.00', '8716.80.00'],
    lastUpdate: '2024-01-15'
  },

  // Móveis - Capítulo 94
  {
    code: '9401.61.00',
    description: 'Assentos com armação de madeira, estofados',
    productName: 'Poltrona, Cadeira Estofada, Móvel',
    category: 'Móveis',
    chapter: '94',
    chapterDescription: 'Móveis; mobiliário médico-cirúrgico; colchões, almofadas',
    section: 'XX',
    sectionDescription: 'Mercadorias e produtos diversos',
    importTax: 20.0,
    ipi: 10.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 18.0 },
    totalTax: 59.75,
    requiredLicenses: [],
    keywords: ['poltrona', 'cadeira', 'móvel', 'estofado', 'sala', 'escritório', 'conforto'],
    relatedNCMs: ['9401.69.00', '9403.60.00', '9404.90.00'],
    lastUpdate: '2024-01-15'
  },

  // Ferramentas - Capítulo 82
  {
    code: '8205.59.00',
    description: 'Outras ferramentas manuais, incluindo os diamantes de vidraceiro',
    productName: 'Ferramenta Manual, Chave de Fenda, Alicate',
    category: 'Ferramentas',
    chapter: '82',
    chapterDescription: 'Ferramentas, artefatos de cutelaria e talheres, e suas partes, de metais comuns',
    section: 'XV',
    sectionDescription: 'Metais comuns e suas obras',
    importTax: 20.0,
    ipi: 5.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 18.0 },
    totalTax: 54.75,
    requiredLicenses: [],
    keywords: ['ferramenta', 'chave', 'alicate', 'manual', 'manutenção', 'reparo', 'profissional'],
    relatedNCMs: ['8205.51.00', '8205.60.00', '8207.13.00'],
    lastUpdate: '2024-01-15'
  },

  // Produtos de Casa - Capítulo 69
  {
    code: '6912.00.00',
    description: 'Artigos de uso doméstico ou de toucador, de cerâmica',
    productName: 'Louça, Cerâmica, Utensílio Doméstico',
    category: 'Casa e Decoração',
    chapter: '69',
    chapterDescription: 'Produtos cerâmicos',
    section: 'XIII',
    sectionDescription: 'Obras de pedra, gesso, cimento, amianto, mica',
    importTax: 20.0,
    ipi: 10.0,
    pis: 2.1,
    cofins: 9.65,
    icms: { min: 18.0, max: 25.0, average: 18.0 },
    totalTax: 59.75,
    requiredLicenses: [],
    keywords: ['louça', 'cerâmica', 'prato', 'xícara', 'utensílio', 'cozinha', 'decoração'],
    relatedNCMs: ['6911.10.00', '6914.10.00', '7013.49.00'],
    lastUpdate: '2024-01-15'
  }
];

export class NCMSearchService {
  static searchNCM(query: string): NCMData[] {
    if (!query || query.length < 2) {
      return [];
    }

    const searchTerm = query.toLowerCase().trim();
    
    return NCM_DATABASE.filter(ncm => {
      // Busca por código NCM
      if (ncm.code.includes(searchTerm.replace(/\D/g, ''))) {
        return true;
      }
      
      // Busca por descrição
      if (ncm.description.toLowerCase().includes(searchTerm)) {
        return true;
      }
      
      // Busca por nome do produto
      if (ncm.productName.toLowerCase().includes(searchTerm)) {
        return true;
      }
      
      // Busca por categoria
      if (ncm.category.toLowerCase().includes(searchTerm)) {
        return true;
      }
      
      // Busca por palavras-chave
      if (ncm.keywords.some(keyword => keyword.includes(searchTerm))) {
        return true;
      }
      
      return false;
    }).sort((a, b) => {
      // Prioriza resultados que começam com o termo de busca
      const aStartsWithCode = a.code.startsWith(searchTerm.replace(/\D/g, ''));
      const bStartsWithCode = b.code.startsWith(searchTerm.replace(/\D/g, ''));
      
      if (aStartsWithCode && !bStartsWithCode) return -1;
      if (!aStartsWithCode && bStartsWithCode) return 1;
      
      // Depois ordena por relevância
      return a.code.localeCompare(b.code);
    });
  }

  static getNCMByCode(code: string): NCMData | null {
    return NCM_DATABASE.find(ncm => ncm.code === code) || null;
  }

  static getRelatedNCMs(code: string): NCMData[] {
    const ncm = this.getNCMByCode(code);
    if (!ncm) return [];
    
    return ncm.relatedNCMs
      .map(relatedCode => this.getNCMByCode(relatedCode))
      .filter(Boolean) as NCMData[];
  }

  static getNCMByCategory(category: string): NCMData[] {
    return NCM_DATABASE.filter(ncm => 
      ncm.category.toLowerCase() === category.toLowerCase()
    );
  }

  static getAllCategories(): string[] {
    const categories = new Set(NCM_DATABASE.map(ncm => ncm.category));
    return Array.from(categories).sort();
  }

  static getNCMTaxInfo(code: string) {
    const ncm = this.getNCMByCode(code);
    if (!ncm) return null;

    return {
      importTax: ncm.importTax,
      ipi: ncm.ipi,
      pis: ncm.pis,
      cofins: ncm.cofins,
      icms: ncm.icms,
      totalTax: ncm.totalTax,
      formattedSummary: `II: ${ncm.importTax}% | IPI: ${ncm.ipi}% | PIS/COFINS: ${(ncm.pis + ncm.cofins).toFixed(2)}% | ICMS: ${ncm.icms.average}% | Total: ~${ncm.totalTax}%`
    };
  }
}
