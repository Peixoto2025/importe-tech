
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface RequiredLicense {
  organ: string;
  name: string;
  difficulty: 'baixa' | 'media' | 'alta';
  cost: string;
  timeframe: string;
  description: string;
}

interface MarketplaceComparison {
  platform: string;
  price: number;
  seller: string;
  rating: number;
  sales: number;
  url: string;
}

interface TrendingProduct {
  id: string;
  name: string;
  category: string;
  ncm: string;
  avgPrice: number;
  margin: number;
  demand: number;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
  supplier: string;
  country: string;
  marketSize: number;
  competition: 'low' | 'medium' | 'high';
  seasonality: string;
  source: string;
  requiredLicenses: RequiredLicense[];
  entryBarrier: 'baixa' | 'media' | 'alta';
  marketplaceComparison: MarketplaceComparison[];
  supplierLink?: string;
  moq?: number;
  unitPrice?: number;
}

interface TrendingProductsProps {
  filters: any;
}

export default function TrendingProducts({ filters }: TrendingProductsProps) {
  const [products, setProducts] = useState<TrendingProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('margin');
  const [selectedProduct, setSelectedProduct] = useState<TrendingProduct | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchTrendingProducts();
  }, [filters, sortBy]);

  const fetchTrendingProducts = async () => {
    setLoading(true);

    const baseProducts: TrendingProduct[] = [
      {
        id: 'TRD-001',
        name: 'Fones de Ouvido Bluetooth TWS Premium',
        category: 'Eletrônicos',
        ncm: '8518.30.00',
        avgPrice: 8.50,
        margin: 78,
        demand: 95,
        trend: 'up',
        trendPercentage: 24,
        supplier: 'Shenzhen Audio Tech',
        country: 'China',
        marketSize: 850000,
        competition: 'medium',
        seasonality: 'Black Friday, Natal',
        source: 'Google Trends + AliExpress',
        supplierLink: 'https://www.alibaba.com/product-detail/TWS-Bluetooth-Earphones_62017847634.html',
        moq: 100,
        unitPrice: 8.50,
        requiredLicenses: [
          {
            organ: 'ANATEL',
            name: 'Certificação de Produto de Telecomunicações',
            difficulty: 'media',
            cost: 'R$ 8.000 - R$ 15.000',
            timeframe: '45-60 dias',
            description: 'Certificação obrigatória para dispositivos com Bluetooth'
          }
        ],
        entryBarrier: 'media',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 89.90,
            seller: 'TechStore Premium',
            rating: 4.8,
            sales: 1250,
            url: 'https://mercadolivre.com.br/fones-bluetooth'
          },
          {
            platform: 'Shopee',
            price: 79.90,
            seller: 'AudioMax Brasil',
            rating: 4.6,
            sales: 890,
            url: 'https://shopee.com.br/fones-bluetooth'
          }
        ]
      },
      {
        id: 'TRD-002',
        name: 'Smartwatch Fitness Tracker',
        category: 'Wearables',
        ncm: '9102.12.00',
        avgPrice: 15.80,
        margin: 85,
        demand: 88,
        trend: 'up',
        trendPercentage: 31,
        supplier: 'Guangzhou Smart Devices',
        country: 'China',
        marketSize: 1200000,
        competition: 'medium',
        seasonality: 'Janeiro (fitness), Natal',
        source: 'Amazon API + Google Trends',
        supplierLink: 'https://www.alibaba.com/product-detail/Smart-Watch-Fitness-Tracker_60836507295.html',
        moq: 50,
        unitPrice: 15.80,
        requiredLicenses: [
          {
            organ: 'ANATEL',
            name: 'Homologação para Dispositivos Wearables',
            difficulty: 'media',
            cost: 'R$ 6.000 - R$ 12.000',
            timeframe: '30-45 dias',
            description: 'Necessário para dispositivos com conectividade Bluetooth/WiFi'
          }
        ],
        entryBarrier: 'media',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 149.90,
            seller: 'FitnessWorld',
            rating: 4.5,
            sales: 2340,
            url: 'https://mercadolivre.com.br/smartwatch'
          },
          {
            platform: 'Shopee',
            price: 139.90,
            seller: 'SmartTech Brasil',
            rating: 4.4,
            sales: 1890,
            url: 'https://shopee.com.br/smartwatch'
          }
        ]
      },
      {
        id: 'TRD-003',
        name: 'Carregador Sem Fio Magnético',
        category: 'Acessórios Tech',
        ncm: '8504.40.90',
        avgPrice: 6.20,
        margin: 88,
        demand: 91,
        trend: 'up',
        trendPercentage: 18,
        supplier: 'Dongguan Electronics',
        country: 'China',
        marketSize: 620000,
        competition: 'low',
        seasonality: 'Lançamento de iPhone',
        source: 'Mercado Livre API',
        supplierLink: 'https://www.alibaba.com/product-detail/Wireless-Charger-Magnetic_62094736851.html',
        moq: 200,
        unitPrice: 6.20,
        requiredLicenses: [
          {
            organ: 'INMETRO',
            name: 'Certificação de Conformidade Elétrica',
            difficulty: 'baixa',
            cost: 'R$ 2.500 - R$ 4.000',
            timeframe: '20-30 dias',
            description: 'Certificação para equipamentos elétricos'
          }
        ],
        entryBarrier: 'baixa',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 69.90,
            seller: 'TechAcessórios',
            rating: 4.6,
            sales: 890,
            url: 'https://mercadolivre.com.br/carregador-sem-fio'
          },
          {
            platform: 'Amazon',
            price: 79.90,
            seller: 'ChargeFast',
            rating: 4.8,
            sales: 1230,
            url: 'https://amazon.com.br/carregador-sem-fio'
          }
        ]
      },
      {
        id: 'TRD-004',
        name: 'Lâmpada LED Smart RGB 12W',
        category: 'Iluminação',
        ncm: '9405.40.99',
        avgPrice: 3.80,
        margin: 92,
        demand: 87,
        trend: 'stable',
        trendPercentage: 5,
        supplier: 'Philips Compatible',
        country: 'China',
        marketSize: 950000,
        competition: 'low',
        seasonality: 'Natal, reformas',
        source: 'Mercado Livre + Google',
        supplierLink: 'https://www.alibaba.com/product-detail/Smart-LED-Bulb-RGB_60847291073.html',
        moq: 500,
        unitPrice: 3.80,
        requiredLicenses: [
          {
            organ: 'INMETRO',
            name: 'Etiqueta Nacional de Conservação de Energia (ENCE)',
            difficulty: 'baixa',
            cost: 'R$ 2.000 - R$ 3.500',
            timeframe: '15-30 dias',
            description: 'Obrigatória para produtos LED'
          }
        ],
        entryBarrier: 'baixa',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 45.90,
            seller: 'LEDMax',
            rating: 4.8,
            sales: 1890,
            url: 'https://mercadolivre.com.br/lampada-smart'
          },
          {
            platform: 'Shopee',
            price: 39.90,
            seller: 'SmartLight BR',
            rating: 4.5,
            sales: 2340,
            url: 'https://shopee.com.br/lampada-smart'
          }
        ]
      },
      {
        id: 'TRD-005',
        name: 'Power Bank 20000mAh Fast Charge',
        category: 'Acessórios Tech',
        ncm: '8507.60.00',
        avgPrice: 9.90,
        margin: 82,
        demand: 93,
        trend: 'up',
        trendPercentage: 22,
        supplier: 'Shenzhen Power Tech',
        country: 'China',
        marketSize: 750000,
        competition: 'medium',
        seasonality: 'Constante',
        source: 'Amazon + AliExpress',
        supplierLink: 'https://www.alibaba.com/product-detail/Power-Bank-20000mAh_62085147392.html',
        moq: 100,
        unitPrice: 9.90,
        requiredLicenses: [
          {
            organ: 'ANATEL',
            name: 'Certificação de Bateria Portátil',
            difficulty: 'media',
            cost: 'R$ 5.000 - R$ 8.000',
            timeframe: '30-45 dias',
            description: 'Certificação para dispositivos com bateria'
          }
        ],
        entryBarrier: 'media',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 89.90,
            seller: 'TechBrasil',
            rating: 4.7,
            sales: 1450,
            url: 'https://mercadolivre.com.br/power-bank'
          },
          {
            platform: 'Amazon',
            price: 99.90,
            seller: 'PowerMax',
            rating: 4.6,
            sales: 980,
            url: 'https://amazon.com.br/power-bank'
          }
        ]
      },
      {
        id: 'TRD-006',
        name: 'Suporte Celular Veicular Magnético',
        category: 'Acessórios Auto',
        ncm: '8708.29.99',
        avgPrice: 4.50,
        margin: 89,
        demand: 85,
        trend: 'up',
        trendPercentage: 12,
        supplier: 'Guangzhou Auto Parts',
        country: 'China',
        marketSize: 420000,
        competition: 'low',
        seasonality: 'Constante',
        source: 'Mercado Livre',
        supplierLink: 'https://www.alibaba.com/product-detail/Magnetic-Car-Phone-Holder_62073951840.html',
        moq: 300,
        unitPrice: 4.50,
        requiredLicenses: [],
        entryBarrier: 'baixa',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 39.90,
            seller: 'AutoTech',
            rating: 4.5,
            sales: 2100,
            url: 'https://mercadolivre.com.br/suporte-celular'
          },
          {
            platform: 'Shopee',
            price: 34.90,
            seller: 'CarAccessories',
            rating: 4.3,
            sales: 1680,
            url: 'https://shopee.com.br/suporte-celular'
          }
        ]
      },
      {
        id: 'TRD-007',
        name: 'Cabo USB-C para Lightning 2m',
        category: 'Acessórios Tech',
        ncm: '8544.42.90',
        avgPrice: 2.80,
        margin: 85,
        demand: 94,
        trend: 'up',
        trendPercentage: 28,
        supplier: 'Dongguan Cable Co',
        country: 'China',
        marketSize: 1200000,
        competition: 'medium',
        seasonality: 'Lançamentos Apple',
        source: 'Google Trends',
        supplierLink: 'https://www.alibaba.com/product-detail/USB-C-Lightning-Cable_62094857361.html',
        moq: 500,
        unitPrice: 2.80,
        requiredLicenses: [],
        entryBarrier: 'baixa',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 29.90,
            seller: 'CableTech',
            rating: 4.4,
            sales: 3200,
            url: 'https://mercadolivre.com.br/cabo-usb-c'
          },
          {
            platform: 'Amazon',
            price: 34.90,
            seller: 'TechCables',
            rating: 4.6,
            sales: 2850,
            url: 'https://amazon.com.br/cabo-usb-c'
          }
        ]
      },
      {
        id: 'TRD-008',
        name: 'Organizador de Mesa Bambu',
        category: 'Casa e Organização',
        ncm: '4421.99.90',
        avgPrice: 12.50,
        margin: 75,
        demand: 78,
        trend: 'up',
        trendPercentage: 15,
        supplier: 'Fujian Bamboo Products',
        country: 'China',
        marketSize: 280000,
        competition: 'low',
        seasonality: 'Home Office, Volta às aulas',
        source: 'Pinterest + Google',
        supplierLink: 'https://www.alibaba.com/product-detail/Bamboo-Desk-Organizer_62085947283.html',
        moq: 100,
        unitPrice: 12.50,
        requiredLicenses: [],
        entryBarrier: 'baixa',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 79.90,
            seller: 'HomeOffice BR',
            rating: 4.7,
            sales: 890,
            url: 'https://mercadolivre.com.br/organizador-mesa'
          },
          {
            platform: 'Amazon',
            price: 89.90,
            seller: 'OrganizeMax',
            rating: 4.5,
            sales: 620,
            url: 'https://amazon.com.br/organizador-mesa'
          }
        ]
      },
      {
        id: 'TRD-009',
        name: 'Filtro de Água Portátil',
        category: 'Esporte e Lazer',
        ncm: '8421.21.00',
        avgPrice: 18.90,
        margin: 72,
        demand: 82,
        trend: 'up',
        trendPercentage: 35,
        supplier: 'Water Filter Solutions',
        country: 'China',
        marketSize: 180000,
        competition: 'low',
        seasonality: 'Verão, Esportes',
        source: 'Amazon + Esportes',
        supplierLink: 'https://www.alibaba.com/product-detail/Portable-Water-Filter_62073856194.html',
        moq: 50,
        unitPrice: 18.90,
        requiredLicenses: [
          {
            organ: 'INMETRO',
            name: 'Certificação de Qualidade da Água',
            difficulty: 'media',
            cost: 'R$ 8.000 - R$ 12.000',
            timeframe: '45-60 dias',
            description: 'Certificação para produtos de tratamento de água'
          }
        ],
        entryBarrier: 'media',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 149.90,
            seller: 'AquaTech',
            rating: 4.6,
            sales: 450,
            url: 'https://mercadolivre.com.br/filtro-agua'
          },
          {
            platform: 'Amazon',
            price: 169.90,
            seller: 'WaterPure',
            rating: 4.8,
            sales: 320,
            url: 'https://amazon.com.br/filtro-agua'
          }
        ]
      },
      {
        id: 'TRD-010',
        name: 'Kit Ferramentas Precisão 25 Peças',
        category: 'Ferramentas',
        ncm: '8205.59.00',
        avgPrice: 8.20,
        margin: 79,
        demand: 86,
        trend: 'stable',
        trendPercentage: 8,
        supplier: 'Tool Manufacturing Co',
        country: 'China',
        marketSize: 350000,
        competition: 'medium',
        seasonality: 'DIY, Reparos',
        source: 'Amazon + DIY',
        supplierLink: 'https://www.alibaba.com/product-detail/Precision-Tool-Kit_62084759102.html',
        moq: 200,
        unitPrice: 8.20,
        requiredLicenses: [],
        entryBarrier: 'baixa',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 59.90,
            seller: 'ToolsMaster',
            rating: 4.5,
            sales: 1200,
            url: 'https://mercadolivre.com.br/kit-ferramentas'
          },
          {
            platform: 'Amazon',
            price: 69.90,
            seller: 'PrecisionTools',
            rating: 4.7,
            sales: 950,
            url: 'https://amazon.com.br/kit-ferramentas'
          }
        ]
      },
      {
        id: 'TRD-011',
        name: 'Aspirador Robô Inteligente',
        category: 'Casa Inteligente',
        ncm: '8508.11.00',
        avgPrice: 145.40,
        margin: 25,
        demand: 79,
        trend: 'up',
        trendPercentage: 15,
        supplier: 'Roborock Partner',
        country: 'China',
        marketSize: 320000,
        competition: 'high',
        seasonality: 'Mudanças, feriados',
        source: 'Amazon + AliExpress',
        supplierLink: 'https://www.alibaba.com/product-detail/Robot-Vacuum-Cleaner_62073845291.html',
        moq: 20,
        unitPrice: 145.40,
        requiredLicenses: [
          {
            organ: 'INMETRO',
            name: 'Programa Brasileiro de Avaliação da Conformidade',
            difficulty: 'media',
            cost: 'R$ 8.000 - R$ 15.000',
            timeframe: '45-60 dias',
            description: 'Certificação obrigatória para eletrodomésticos'
          }
        ],
        entryBarrier: 'alta',
        marketplaceComparison: [
          {
            platform: 'Mercado Livre',
            price: 899.90,
            seller: 'CasaInteligente',
            rating: 4.4,
            sales: 320,
            url: 'https://mercadolivre.com.br/aspirador-robo'
          }
        ]
      },
      {
        id: 'TRD-012',
        name: 'Tablet 10" Android High-End',
        category: 'Eletrônicos',
        ncm: '8471.30.19',
        avgPrice: 89.50,
        margin: 15,
        demand: 65,
        trend: 'down',
        trendPercentage: -8,
        supplier: 'Generic Electronics',
        country: 'China',
        marketSize: 180000,
        competition: 'high',
        seasonality: 'Volta às aulas',
        source: 'ComexStat',
        supplierLink: 'https://www.alibaba.com/product-detail/Android-Tablet-10-inch_62085947361.html',
        moq: 30,
        unitPrice: 89.50,
        requiredLicenses: [
          {
            organ: 'ANATEL',
            name: 'Certificação de Equipamentos de Telecomunicações',
            difficulty: 'alta',
            cost: 'R$ 15.000 - R$ 25.000',
            timeframe: '60-90 dias',
            description: 'Certificação complexa para tablets com conectividade'
          }
        ],
        entryBarrier: 'alta',
        marketplaceComparison: [
          {
            platform: 'Amazon',
            price: 599.90,
            seller: 'TabletBrasil',
            rating: 4.1,
            sales: 120,
            url: 'https://amazon.com.br/tablet-android'
          }
        ]
      }
    ];

    let filteredProducts = [...baseProducts];

    if (filters.industry !== 'todos') {
      const industryMap: { [key: string]: string[] } = {
        'eletronicos': ['Eletrônicos', 'Wearables', 'Acessórios Tech'],
        'casa-decoracao': ['Casa Inteligente', 'Iluminação', 'Casa e Organização'],
        'industrial': ['Ferramentas'],
        'textil': ['Vestuário', 'Calçados'],
        'esporte-lazer': ['Esporte e Lazer'],
        'automotivo': ['Acessórios Auto']
      };

      if (industryMap[filters.industry]) {
        filteredProducts = filteredProducts.filter(p =>
          industryMap[filters.industry].includes(p.category)
        );
      }
    }

    if (filters.marginMin > 0) {
      filteredProducts = filteredProducts.filter(p => p.margin >= filters.marginMin);
    }

    if (filters.ncmCode) {
      filteredProducts = filteredProducts.filter(p =>
        p.ncm.includes(filters.ncmCode)
      );
    }

    if (filters.state !== 'todos') {
      const stateICMS = getStateICMS(filters.state);
      filteredProducts = filteredProducts.map(product => ({
        ...product,
        margin: Math.max(product.margin - (stateICMS - 17), 15),
        marketplaceComparison: product.marketplaceComparison.map(comparison => ({
          ...comparison,
          price: comparison.price * (1 + (stateICMS - 17) / 100)
        }))
      }));
    }

    if (filters.period) {
      const periodMultiplier = getPeriodMultiplier(filters.period);
      filteredProducts = filteredProducts.map(product => ({
        ...product,
        trendPercentage: Math.round(product.trendPercentage * periodMultiplier),
        demand: Math.min(Math.round(product.demand * periodMultiplier), 100)
      }));
    }

    filteredProducts.sort((a, b) => {
      const aViable = isProductViable(a, filters.state);
      const bViable = isProductViable(b, filters.state);

      if (aViable && !bViable) return -1;
      if (!aViable && bViable) return 1;

      switch (sortBy) {
        case 'margin':
          return b.margin - a.margin;
        case 'demand':
          return b.demand - a.demand;
        case 'trend':
          return b.trendPercentage - a.trendPercentage;
        case 'price':
          return a.avgPrice - b.avgPrice;
        default:
          return 0;
      }
    });

    setTimeout(() => {
      setProducts(filteredProducts);
      setLoading(false);
    }, 800);
  };

  const getStateICMS = (stateCode: string): number => {
    const stateICMSMap: { [key: string]: number } = {
      'AC': 17, 'AL': 17, 'AP': 18, 'AM': 18, 'BA': 18, 'CE': 18,
      'DF': 18, 'ES': 17, 'GO': 17, 'MA': 18, 'MT': 17, 'MS': 17,
      'MG': 18, 'PA': 17, 'PB': 18, 'PR': 18, 'PE': 18, 'PI': 18,
      'RJ': 20, 'RN': 18, 'RS': 18, 'RO': 17.5, 'RR': 17, 'SC': 17,
      'SP': 18, 'SE': 18, 'TO': 18
    };
    return stateICMSMap[stateCode] || 18;
  };

  const getPeriodMultiplier = (period: string): number => {
    switch (period) {
      case '7':
        return 1.2;
      case '30':
        return 1.0;
      case '90':
        return 0.8;
      case '180':
        return 0.6;
      case '365':
        return 0.4;
      default:
        return 1.0;
    }
  };

  const calculateTotalCost = (fobPrice: number, stateICMS?: number): number => {
    const dolarRate = 5.2;
    const importTax = 0.20;
    const ipi = 0.10;
    const pisCofinsTax = 0.0975;
    const icms = (stateICMS || 18) / 100;
    const adminCosts = 0.15;

    const costBRL = fobPrice * dolarRate;
    const totalCost = costBRL * (1 + importTax + ipi + pisCofinsTax + icms + adminCosts);

    return totalCost;
  };

  const isProductViable = (product: TrendingProduct, stateFilter: string): boolean => {
    const stateICMS = stateFilter !== 'todos' ? getStateICMS(stateFilter) : 18;
    const totalCost = calculateTotalCost(product.avgPrice, stateICMS);
    const marketPrice = product.marketplaceComparison[0]?.price || 0;
    return marketPrice > totalCost && product.margin > 30;
  };

  const calculateTargetPrice = (product: TrendingProduct, quantity: number): number => {
    const stateICMS = filters.state !== 'todos' ? getStateICMS(filters.state) : 18;
    const unitCost = calculateTotalCost(product.avgPrice, stateICMS);
    const averageMarketPrice = product.marketplaceComparison.reduce((sum, item) => sum + item.price, 0) / product.marketplaceComparison.length;

    const targetUnitPrice = averageMarketPrice * 0.6;
    const targetTotalPrice = targetUnitPrice * quantity;

    return targetTotalPrice;
  };

  const handleCreateRequest = (product: TrendingProduct) => {
    try {
      const stateICMS = filters.state !== 'todos' ? getStateICMS(filters.state) : 18;
      const totalCost = calculateTotalCost(product.avgPrice, stateICMS);
      const averageMarketPrice = product.marketplaceComparison.reduce((sum, item) => sum + item.price, 0) / product.marketplaceComparison.length;
      const quantity = product.moq || 100;
      const targetPrice = calculateTargetPrice(product, quantity);

      const context = {
        tipo: 'produto_tendencia',
        timestamp: Date.now(),
        produto: product.name,
        categoria: product.category,
        ncm: product.ncm,
        precoFOB: `US$ ${product.avgPrice.toFixed(2)}`,
        precoMedio: `R$ ${averageMarketPrice.toFixed(2)}`,
        custoTotal: `R$ ${totalCost.toFixed(2)}`,
        margem: `${product.margin}%`,
        fornecedor: product.supplier,
        pais: product.country,
        demanda: product.demand,
        tendencia: `${product.trendPercentage > 0 ? '+' : ''}${product.trendPercentage}%`,
        competicao: product.competition,
        sazonalidade: product.seasonality,
        licencas: product.requiredLicenses.map(l => `${l.organ}: ${l.name}`).join(', '),
        barreiraEntrada: product.entryBarrier,
        estado: filters.state !== 'todos' ? filters.state : 'Nacional',
        icms: stateICMS,
        supplierLink: product.supplierLink || '',
        moq: product.moq || 0,
        unitPrice: product.unitPrice || product.avgPrice,
        targetPrice: targetPrice,
        quantity: quantity,
        description: `${product.name} - ${product.category}\n\n**Especificações:**\n• Origem: ${product.supplier}, ${product.country}\n• NCM: ${product.ncm}\n• Preço FOB: US$ ${product.avgPrice.toFixed(2)}\n• MOQ: ${product.moq || 'Não informado'} unidades\n• Preço unitário: US$ ${(product.unitPrice || product.avgPrice).toFixed(2)}\n\n**Análise de Mercado:**\n• Demanda atual: ${product.demand}/100\n• Tendência: ${product.trendPercentage > 0 ? '+' : ''}${product.trendPercentage}% (${product.trend === 'up' ? 'Alta' : product.trend === 'down' ? 'Baixa' : 'Estável'})\n• Competição: ${product.competition === 'low' ? 'Baixa' : product.competition === 'medium' ? 'Média' : 'Alta'}\n• Sazonalidade: ${product.seasonality}\n• Tamanho do mercado: ${product.marketSize.toLocaleString()} unidades/mês\n\n**Viabilidade Comercial:**\n• Custo total estimado: R$ ${totalCost.toFixed(2)} por unidade\n• Preço médio no marketplace: R$ ${averageMarketPrice.toFixed(2)}\n• Margem potencial: ${product.margin}%\n• Barreira de entrada: ${product.entryBarrier === 'baixa' ? 'Baixa' : product.entryBarrier === 'media' ? 'Média' : 'Alta'}\n\n${product.requiredLicenses.length > 0 ? `**Licenças Necessárias:**\n${product.requiredLicenses.map(l => `• ${l.organ}: ${l.name} (${l.timeframe}, ${l.cost})`).join('\\n')}` : '**Licenças:** Não requer licenças especiais'}\n\n**Dados de Origem:** ${product.source}\n**Análise gerada em:** ${new Date().toLocaleDateString('pt-BR')}\n\nEste produto foi identificado como uma oportunidade de importação através da análise de Market Intelligence da plataforma.`,
      };

      localStorage.setItem('market_intelligence_context', JSON.stringify(context));
      router.push('/nova-solicitacao');

    } catch (error) {
      console.error('Erro ao criar solicitação:', error);
      alert('Erro ao processar solicitação. Tente novamente.');
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'ri-arrow-up-line text-green-500';
      case 'down':
        return 'ri-arrow-down-line text-red-500';
      default:
        return 'ri-subtract-line text-gray-500';
    }
  };

  const getCompetitionColor = (competition: string) => {
    switch (competition) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getBarrierColor = (barrier: string) => {
    switch (barrier) {
      case 'baixa':
        return 'bg-green-100 text-green-800';
      case 'media':
        return 'bg-yellow-100 text-yellow-800';
      case 'alta':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'baixa':
        return 'ri-checkbox-circle-line text-green-500';
      case 'media':
        return 'ri-error-warning-line text-yellow-500';
      case 'alta':
        return 'ri-close-circle-line text-red-500';
      default:
        return 'ri-question-line text-gray-500';
    }
  };

  const handleAddToWatchlist = (product: TrendingProduct) => {
    console.log(`Adicionando à lista de observação: ${product.name}`);
    alert(`${product.name} adicionado à lista de observação!`);
  };

  const handleRequestLicenseSupport = (product: TrendingProduct) => {
    const stateICMS = filters.state !== 'todos' ? getStateICMS(filters.state) : 18;
    const message = `Olá! Tenho interesse em importar *${product.name}* (NCM: ${product.ncm}) e gostaria de mais informações sobre o processo de certificação e licenças necessárias.\\n\\n*Filtros aplicados:*\\n• Estado: ${filters.state !== 'todos' ? filters.state : 'Nacional'} (ICMS: ${stateICMS}%)\\n• Indústria: ${filters.industry !== 'todos' ? filters.industry : 'Geral'}\\n• Margem mínima: ${filters.marginMin}%\\n\\n*Licenças identificadas:*\\n${product.requiredLicenses.map(license => `• ${license.organ}: ${license.name}`).join('\\n')}\\n\\n*Detalhes do produto:*\\n• Fornecedor: ${product.supplier} (${product.country})\\n• Preço médio: US$ ${product.avgPrice.toFixed(2)}\\n• Margem estimada: ${product.margin}%\\n• Demanda atual: ${product.demand}/100\\n\\nPodem me ajudar com todo o processo de certificação para importar este produto?`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/8613481694048?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
  };

  const ProductDetailsModal = ({ product, onClose }: { product: TrendingProduct; onClose: () => void }) => {
    const stateICMS = filters.state !== 'todos' ? getStateICMS(filters.state) : 18;
    const totalCost = calculateTotalCost(product.avgPrice, stateICMS);
    const averageMarketPrice = product.marketplaceComparison.reduce((sum, item) => sum + item.price, 0) / product.marketplaceComparison.length;
    const realMargin = ((averageMarketPrice - totalCost) / averageMarketPrice * 100);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{product.name}</h2>
              <p className="text-sm text-gray-600">Análise completa de licenças e mercado</p>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600">
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          <div className="p-6">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Barreira de Entrada</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getBarrierColor(product.entryBarrier)}`}>
                  {product.entryBarrier === 'baixa' ? 'Baixa Complexidade' :
                    product.entryBarrier === 'media' ? 'Média Complexidade' : 'Alta Complexidade'}
                </span>
              </div>

              {product.entryBarrier !== 'baixa' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <i className="ri-information-line text-blue-500 text-xl mr-3 mt-1"></i>
                    <div>
                      <h4 className="font-medium text-blue-800 mb-2">Nós podemos ajudar!</h4>
                      <p className="text-blue-700 text-sm mb-3">
                        Nossa equipe especializada pode assessorar todo o processo de certificação e licenças necessárias para importar este produto.
                      </p>
                      <Button
                        size="sm"
                        onClick={() => handleRequestLicenseSupport(product)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <i className="ri-whatsapp-line mr-2"></i>
                        Solicitar Assessoria
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Licenças Necessárias</h3>
              <div className="space-y-4">
                {product.requiredLicenses.map((license, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <i className={getDifficultyIcon(license.difficulty)}></i>
                        <h4 className="font-medium text-gray-900">{license.organ}</h4>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${license.difficulty === 'baixa' ? 'bg-green-100 text-green-800' : license.difficulty === 'media' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                        {license.difficulty === 'baixa' ? 'Fácil' : license.difficulty === 'media' ? 'Médio' : 'Difícil'}
                      </span>
                    </div>

                    <h5 className="font-medium text-gray-800 mb-2">{license.name}</h5>
                    <p className="text-sm text-gray-600 mb-3">{license.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center text-green-600">
                        <i className="ri-money-dollar-circle-line mr-2"></i>
                        <span>Custo: {license.cost}</span>
                      </div>
                      <div className="flex items-center text-blue-600">
                        <i className="ri-time-line mr-2"></i>
                        <span>Prazo: {license.timeframe}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Comparativo de Preços no Brasil</h3>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-sm text-gray-600">Seu Custo Total (FOB + Impostos)</p>
                    <p className="text-2xl font-bold text-red-600">R$ {totalCost.toFixed(2)}</p>
                    <p className="text-xs text-gray-500 mt-1">FOB: US$ {product.avgPrice.toFixed(2)}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600">Preço Médio Marketplace</p>
                    <p className="text-2xl font-bold text-green-600">
                      R$ {averageMarketPrice.toFixed(2)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600">Margem Potencial Real</p>
                    <p className={`text-2xl font-bold ${realMargin > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {realMargin.toFixed(1)}%
                    </p>
                  </div>
                </div>

                <div className={`mt-4 p-3 rounded-lg border-l-4 ${realMargin > 0 ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
                  <p className={`text-sm ${realMargin > 0 ? 'text-green-700' : 'text-red-700'}`}>
                    {realMargin > 0 ?
                      `✅ Produto viável com margem de R$ ${(averageMarketPrice - totalCost).toFixed(2)} por unidade` :
                      `❌ Produto inviável - prejuízo de R$ ${Math.abs(averageMarketPrice - totalCost).toFixed(2)} por unidade`}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {product.marketplaceComparison.map((comparison, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{comparison.platform}</h4>
                      <span className="text-lg font-bold text-green-600">R$ {comparison.price.toFixed(2)}</span>
                    </div>

                    <p className="text-sm text-gray-600 mb-2">{comparison.seller}</p>

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                      <div className="flex items-center">
                        <i className="ri-star-fill text-yellow-400 mr-1"></i>
                        <span>{comparison.rating}</span>
                      </div>
                      <div className="flex items-center">
                        <i className="ri-shopping-cart-line mr-1"></i>
                        <span>{comparison.sales} vendidos</span>
                      </div>
                    </div>

                    <div className="text-xs">
                      <span className={`px-2 py-1 rounded ${((comparison.price - totalCost) / comparison.price * 100) > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        Margem: {((comparison.price - totalCost) / comparison.price * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <Card key={i} className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-20 bg-gray-200 rounded mb-4"></div>
              <div className="h-8 bg-gray-200 rounded"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Produtos em Tendência ({products.length})
          </h2>
          <div className="flex items-center space-x-2">
            <i className="ri-information-line text-gray-400"></i>
            <span className="text-sm text-gray-600">
              Priorizando produtos viáveis
              {filters.state !== 'todos' && (
                <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  ICMS {filters.state}: {getStateICMS(filters.state)}%
                </span>
              )}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-sm text-gray-600">Ordenar por:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded text-sm pr-8"
          >
            <option value="margin">Maior Margem</option>
            <option value="demand">Maior Demanda</option>
            <option value="trend">Tendência</option>
            <option value="price">Menor Preço</option>
          </select>
        </div>
      </div>

      {(filters.state !== 'todos' || filters.industry !== 'todos' || filters.marginMin > 0 || filters.ncmCode) && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center text-sm text-blue-800">
            <i className="ri-filter-line mr-2"></i>
            <span className="font-medium">Filtros aplicados:</span>
            <div className="flex items-center space-x-2 ml-2">
              {filters.state !== 'todos' && (
                <span className="px-2 py-1 bg-blue-100 rounded text-xs">
                  {filters.state} (ICMS: {getStateICMS(filters.state)}%)
                </span>
              )}
              {filters.industry !== 'todos' && (
                <span className="px-2 py-1 bg-blue-100 rounded text-xs">
                  {filters.industry}
                </span>
              )}
              {filters.marginMin > 0 && (
                <span className="px-2 py-1 bg-blue-100 rounded text-xs">
                  Margem ≥ {filters.marginMin}%
                </span>
              )}
              {filters.ncmCode && (
                <span className="px-2 py-1 bg-blue-100 rounded text-xs">
                  NCM: {filters.ncmCode}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => {
          const stateICMS = filters.state !== 'todos' ? getStateICMS(filters.state) : 18;
          const totalCost = calculateTotalCost(product.avgPrice, stateICMS);
          const marketPrice = product.marketplaceComparison[0]?.price || 0;
          const isViable = marketPrice > totalCost && product.margin > 30;

          return (
            <Card key={product.id} className={`p-6 hover:shadow-lg transition-shadow ${isViable ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-red-500'}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{product.category}</p>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span>NCM: {product.ncm}</span>
                    <span>•</span>
                    <span>{product.country}</span>
                    {product.moq && (
                      <>
                        <span>•</span>
                        <span className="text-blue-600 font-medium">MOQ: {product.moq}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center text-sm">
                  <i className={getTrendIcon(product.trend)}></i>
                  <span className={`ml-1 font-medium ${product.trend === 'up' ? 'text-green-600' : product.trend === 'down' ? 'text-red-600' : 'text-gray-600'}`}>
                    {product.trendPercentage > 0 ? '+' : ''}{product.trendPercentage}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-600">Preço FOB</p>
                  <p className="font-semibold text-lg text-blue-600">
                    US$ {product.avgPrice.toFixed(2)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-600">
                    Viabilidade {filters.state !== 'todos' ? `(${filters.state})` : ''}
                  </p>
                  <p className={`font-semibold text-lg ${isViable ? 'text-green-600' : 'text-red-600'}`}>
                    {isViable ? '✅ Viável' : '❌ Inviável'}
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-gray-600">
                    Demanda ({filters.period ? `${filters.period} dias` : 'atual'})
                  </span>
                  <span className="font-medium">{product.demand}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${product.demand}%` }}
                  ></div>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-600">Barreira de Entrada</span>
                  <span className={`px-2 py-1 text-xs rounded-full ${getBarrierColor(product.entryBarrier)}`}>
                    {product.entryBarrier === 'baixa' ? 'Baixa' : product.entryBarrier === 'media' ? 'Média' : 'Alta'}
                  </span>
                </div>

                <div className="text-xs text-gray-500">
                  <p>{product.requiredLicenses.length} licença(s) necessária(s)</p>
                  <p>Custo estimado: R$ {product.requiredLicenses.reduce((sum, license) => {
                    const cost = parseInt(license.cost.split('R$ ')[1]?.split('.')[0] || '5000');
                    return sum + cost;
                  }, 0).toLocaleString('pt-BR')}</p>
                </div>
              </div>

              <div className="mb-4">
                <div className="text-xs text-gray-600 mb-1">Seu Custo vs Preço Marketplace</div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-red-600 font-medium">
                    R$ {totalCost.toFixed(0)}
                  </span>
                  <i className="ri-arrow-right-line text-gray-400"></i>
                  <span className="text-sm text-green-600 font-medium">
                    R$ {marketPrice.toFixed(0)}
                  </span>
                </div>
                <div className="text-xs text-center mt-1">
                  <span className={`font-medium ${isViable ? 'text-green-600' : 'text-red-600'}`}>
                    {isViable ? '✅ Margem Positiva' : '❌ Margem Negativa'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 mb-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Mercado:</span>
                  <span className="font-medium">{product.marketSize.toLocaleString('pt-BR')} unidades/mês</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Competição:</span>
                  <span className={`px-2 py-1 rounded-full text-xs ${getCompetitionColor(product.competition)}`}>
                    {product.competition === 'low' ? 'Baixa' : product.competition === 'medium' ? 'Média' : 'Alta'}
                  </span>
                </div>

                <div className="flex items-start justify-between">
                  <span className="text-gray-600">Sazonalidade:</span>
                  <span className="font-medium text-right flex-1 ml-2">{product.seasonality}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Fonte:</span>
                  <span className="text-blue-600 font-medium">{product.source}</span>
                </div>

                {product.supplierLink && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Fornecedor:</span>
                    <span className="text-green-600 font-medium">Link disponível</span>
                  </div>
                )}
              </div>

              <div className="flex space-x-2">
                <Button
                  size="sm"
                  onClick={() => handleCreateRequest(product)}
                  className="flex-1"
                >
                  <i className="ri-add-line mr-2"></i>
                  Solicitar
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedProduct(product)}
                >
                  <i className="ri-eye-line"></i>
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAddToWatchlist(product)}
                >
                  <i className="ri-bookmark-line"></i>
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {products.length === 0 && !loading && (
        <div className="text-center py-12">
          <i className="ri-search-line text-6xl text-gray-300 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhum produto encontrado
          </h3>
          <p className="text-gray-600">
            Tente ajustar os filtros para encontrar produtos em tendência
          </p>
          <div className="mt-4 text-sm text-gray-500">
            <p>Filtros ativos:</p>
            <div className="flex justify-center space-x-2 mt-2">
              {filters.state !== 'todos' && <span className="px-2 py-1 bg-gray-100 rounded">Estado: {filters.state}</span>}
              {filters.industry !== 'todos' && <span className="px-2 py-1 bg-gray-100 rounded">Indústria: {filters.industry}</span>}
              {filters.marginMin > 0 && <span className="px-2 py-1 bg-gray-100 rounded">Margem: {filters.marginMin}%+</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
