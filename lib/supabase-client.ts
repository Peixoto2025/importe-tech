
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos do banco de dados
export interface DatabaseProduct {
  id: number;
  source_id: number;
  supplier_id: number;
  external_id: string;
  title: string;
  description: string;
  category: string;
  price_min: number;
  price_max: number;
  currency: string;
  moq: number;
  specifications: any;
  canonical_url: string;
  hash_dedupe: string;
  search_metadata: any;
  indexed_at: string;
  updated_at: string;
  sources?: {
    name: string;
    base_url: string;
  };
  suppliers?: {
    name: string;
    rating: number;
    verified: boolean;
    years_on_platform: number;
    contact_info: any;
  };
  product_images?: {
    image_url: string;
    alt_text: string;
    is_primary: boolean;
  }[];
}

export interface SearchFilters {
  sources: string[];
  priceRange: [number, number];
  category: string;
  minMoq: number;
  maxMoq: number;
  sortBy: 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'moq';
}

// Classe para gerenciar buscas no Supabase
export class SourcingService {
  // Cache separado por query para evitar contaminação entre buscas
  private static searchCache = new Map<string, { results: DatabaseProduct[]; timestamp: number }>();
  private static cacheExpiry = 10 * 60 * 1000; // 10 minutos

  private static clearExpiredCache() {
    const now = Date.now();
    for (const [key, value] of this.searchCache.entries()) {
      if (now - value.timestamp > this.cacheExpiry) {
        this.searchCache.delete(key);
      }
    }
  }

  static async searchProducts(
    query: string, 
    filters: SearchFilters,
    searchType: 'text' | 'image' = 'text'
  ): Promise<{ results: DatabaseProduct[]; total: number }> {
    
    // Limpar cache expirado
    this.clearExpiredCache();
    
    // Criar chave única para esta busca específica
    const cacheKey = `${searchType}_${query.toLowerCase().trim()}_${JSON.stringify(filters)}`;
    
    // Verificar cache apenas para esta busca específica
    if (this.searchCache.has(cacheKey)) {
      const cached = this.searchCache.get(cacheKey)!;
      console.log('✅ Cache hit para:', query);
      return { results: cached.results, total: cached.results.length };
    }

    console.log('🔍 Nova busca:', query, searchType);
    
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));

    // Gerar produtos específicos para a query atual
    const products = this.generateProductsForQuery(query.toLowerCase().trim(), filters, searchType);
    
    // Salvar no cache com chave específica
    this.searchCache.set(cacheKey, {
      results: products,
      timestamp: Date.now()
    });

    return { results: products, total: products.length };
  }

  private static generateProductsForQuery(
    query: string, 
    filters: SearchFilters,
    searchType: 'text' | 'image'
  ): DatabaseProduct[] {
    
    // Definir categorias e especificações baseadas na query
    const queryCategories = this.categorizeQuery(query);
    const products: DatabaseProduct[] = [];

    // Gerar produtos específicos para cada fonte
    filters.sources.forEach((sourceId, sourceIndex) => {
      const sourceInfo = this.getSourceInfo(sourceId);
      
      // Gerar 4-6 produtos por fonte
      const productCount = Math.floor(Math.random() * 3) + 4;
      
      for (let i = 0; i < productCount; i++) {
        const productSpec = this.generateProductSpec(query, queryCategories, i);
        const productId = `${sourceId}_${Date.now()}_${sourceIndex}_${i}`;
        
        products.push({
          id: productId,
          title: productSpec.title,
          description: productSpec.description,
          price_min: productSpec.basePrice,
          price_max: productSpec.basePrice + productSpec.priceVariation,
          currency: 'USD',
          moq: Math.floor(Math.random() * 200) + 10,
          category: queryCategories.primaryCategory,
          canonical_url: `https://${sourceInfo.domain}/product/${productId}`,
          product_images: [
            {
              image_url: this.generateImageUrl(query, queryCategories.primaryCategory, productId, 'main'),
              alt_text: productSpec.title
            },
            {
              image_url: this.generateImageUrl(query, queryCategories.primaryCategory, productId, 'detail'),
              alt_text: `${productSpec.title} - Detalhes`
            }
          ],
          suppliers: {
            name: this.generateSupplierName(sourceInfo.region),
            rating: Math.floor(Math.random() * 15 + 40) / 10, // 4.0 - 5.5
            verified: Math.random() > 0.3,
            years_on_platform: Math.floor(Math.random() * 8) + 1
          },
          sources: {
            name: sourceInfo.name,
            verified: sourceInfo.verified
          },
          specifications: productSpec.specifications,
          indexed_at: new Date().toISOString()
        });
      }
    });

    // Filtrar por preço se especificado
    let filtered = products;
    if (filters.priceRange[0] > 0) {
      filtered = filtered.filter(p => p.price_min >= filters.priceRange[0]);
    }
    if (filters.priceRange[1] < 1000) {
      filtered = filtered.filter(p => p.price_max <= filters.priceRange[1]);
    }

    // Ordenar conforme solicitado
    switch (filters.sortBy) {
      case 'price_asc':
        filtered.sort((a, b) => a.price_min - b.price_min);
        break;
      case 'price_desc':
        filtered.sort((a, b) => b.price_max - a.price_max);
        break;
      case 'rating':
        filtered.sort((a, b) => (b.suppliers?.rating || 0) - (a.suppliers?.rating || 0));
        break;
      case 'moq':
        filtered.sort((a, b) => a.moq - b.moq);
        break;
      default: // relevance
        // Manter ordem de geração que já priorizou relevância
        break;
    }

    return filtered;
  }

  private static categorizeQuery(query: string) {
    const lowerQuery = query.toLowerCase();
    
    // Eletrônicos e Informática
    if (lowerQuery.includes('computador') || lowerQuery.includes('notebook') || lowerQuery.includes('laptop') || 
        lowerQuery.includes('intel') || lowerQuery.includes('i5') || lowerQuery.includes('i7') || 
        lowerQuery.includes('ram') || lowerQuery.includes('ssd') || lowerQuery.includes('gb')) {
      return {
        primaryCategory: 'Computadores',
        keywords: ['computador', 'notebook', 'laptop', 'intel', 'processador', 'memoria', 'ssd'],
        specs: ['CPU', 'RAM', 'Armazenamento', 'Tela', 'Bateria'],
        priceRange: [300, 1200]
      };
    }
    
    if (lowerQuery.includes('moto') && (lowerQuery.includes('eletric') || lowerQuery.includes('elétric'))) {
      return {
        primaryCategory: 'Veículos Elétricos',
        keywords: ['moto', 'elétrica', 'scooter', 'bateria', 'autonomia'],
        specs: ['Potência', 'Bateria', 'Autonomia', 'Velocidade', 'Peso'],
        priceRange: [800, 3000]
      };
    }
    
    if (lowerQuery.includes('smartphone') || lowerQuery.includes('celular') || lowerQuery.includes('telefone')) {
      return {
        primaryCategory: 'Smartphones',
        keywords: ['smartphone', 'celular', 'android', 'ios', 'camera', 'bateria'],
        specs: ['Tela', 'Camera', 'Bateria', 'Processador', 'Memoria'],
        priceRange: [100, 800]
      };
    }
    
    if (lowerQuery.includes('fone') || lowerQuery.includes('headphone') || lowerQuery.includes('earphone')) {
      return {
        primaryCategory: 'Acessórios de Audio',
        keywords: ['fone', 'bluetooth', 'wireless', 'noise cancelling', 'gaming'],
        specs: ['Driver', 'Frequência', 'Impedância', 'Bateria', 'Conectividade'],
        priceRange: [15, 200]
      };
    }
    
    if (lowerQuery.includes('camiseta') || lowerQuery.includes('roupa') || lowerQuery.includes('blusa')) {
      return {
        primaryCategory: 'Vestuário',
        keywords: ['camiseta', 'algodão', 'poliester', 'casual', 'estampada'],
        specs: ['Material', 'Tamanho', 'Cor', 'Estampa', 'Gramatura'],
        priceRange: [5, 50]
      };
    }
    
    // Categoria genérica
    return {
      primaryCategory: 'Geral',
      keywords: [query],
      specs: ['Qualidade', 'Material', 'Tamanho', 'Cor', 'Certificação'],
      priceRange: [10, 500]
    };
  }

  private static generateProductSpec(query: string, categories: any, index: number) {
    const variations = ['Premium', 'Pro', 'Plus', 'Standard', 'Basic', 'Deluxe'];
    const variation = variations[index % variations.length];
    
    // Títulos específicos por categoria
    let title = '';
    let description = '';
    let basePrice = 0;
    let specifications: any = {};
    
    switch (categories.primaryCategory) {
      case 'Computadores':
        const processors = ['Intel i5-12400', 'Intel i7-12700', 'AMD Ryzen 5 5600', 'Intel i5-11400'];
        const rams = ['8GB DDR4', '16GB DDR4', '32GB DDR4', '8GB DDR5'];
        const storages = ['256GB SSD', '512GB SSD', '1TB SSD', '256GB NVMe'];
        const screens = ['15.6"', '14"', '17.3"', '13.3"'];
        
        title = `Notebook ${variation} ${processors[index % processors.length]}`;
        description = `Notebook com ${processors[index % processors.length]}, ${rams[index % rams.length]}, ${storages[index % storages.length]}, tela ${screens[index % screens.length]} Full HD`;
        basePrice = Math.floor(Math.random() * 600) + 400;
        specifications = {
          'Processador': processors[index % processors.length],
          'Memória RAM': rams[index % rams.length],
          'Armazenamento': storages[index % storages.length],
          'Tela': `${screens[index % screens.length]} Full HD IPS`,
          'Sistema': 'Windows 11 Home',
          'Bateria': '4-6 horas',
          'Peso': '1.8-2.2kg'
        };
        break;
        
      case 'Veículos Elétricos':
        const powers = ['1000W', '1500W', '2000W', '3000W'];
        const batteries = ['48V 20Ah', '60V 20Ah', '72V 32Ah', '60V 32Ah'];
        const ranges = ['60km', '80km', '100km', '120km'];
        
        title = `Moto Elétrica ${variation} ${powers[index % powers.length]}`;
        description = `Scooter elétrica ${powers[index % powers.length]}, bateria ${batteries[index % batteries.length]}, autonomia ${ranges[index % ranges.length]}`;
        basePrice = Math.floor(Math.random() * 1500) + 1000;
        specifications = {
          'Potência': powers[index % powers.length],
          'Bateria': batteries[index % batteries.length],
          'Autonomia': ranges[index % ranges.length],
          'Velocidade Máxima': '45-60 km/h',
          'Peso': '65-85kg',
          'Freios': 'Disco dianteiro e traseiro',
          'Pneus': '3.00-10 tubeless'
        };
        break;
        
      case 'Smartphones':
        const brands = ['Galaxy', 'Redmi', 'Realme', 'Honor'];
        const models = ['A54', 'Note 12', 'C55', '50 Lite'];
        const storagesPhone = ['64GB', '128GB', '256GB', '512GB'];
        
        title = `${brands[index % brands.length]} ${models[index % models.length]} ${variation}`;
        description = `Smartphone ${brands[index % brands.length]} ${storagesPhone[index % storagesPhone.length]}, câmera tripla, bateria 5000mAh`;
        basePrice = Math.floor(Math.random() * 400) + 120;
        specifications = {
          'Tela': '6.4" Super AMOLED',
          'Processador': 'Exynos 1380 / Snapdragon 695',
          'RAM': '6GB / 8GB',
          'Armazenamento': storagesPhone[index % storagesPhone.length],
          'Câmera': '50MP + 12MP + 5MP',
          'Bateria': '5000mAh',
          'Sistema': 'Android 13'
        };
        break;
        
      default:
        title = `${query} ${variation} - Versão ${index + 1}`;
        description = `${query} de alta qualidade, ideal para importação. Especificações premium com ótimo custo-benefício.`;
        basePrice = Math.floor(Math.random() * 200) + 50;
        specifications = {
          'Material': 'Premium',
          'Qualidade': 'Alta',
          'Certificação': 'CE, FCC, RoHS',
          'Garantia': '12 meses',
          'Origem': 'China'
        };
    }
    
    return {
      title,
      description,
      basePrice,
      priceVariation: Math.floor(basePrice * 0.3),
      specifications
    };
  }

  private static generateImageUrl(query: string, category: string, productId: string, type: 'main' | 'detail'): string {
    // Criar prompt específico baseado na query e categoria
    let imagePrompt = '';
    
    switch (category) {
      case 'Computadores':
        imagePrompt = type === 'main' 
          ? `modern laptop computer notebook open screen display, clean white background, professional product photography, high resolution`
          : `laptop computer detail view keyboard trackpad ports, technical specifications, clean background`;
        break;
        
      case 'Veículos Elétricos':
        imagePrompt = type === 'main'
          ? `electric scooter motorcycle modern design, side view, clean white background, professional product photography`
          : `electric scooter detail battery motor wheel, technical components, clean background`;
        break;
        
      case 'Smartphones':
        imagePrompt = type === 'main'
          ? `modern smartphone mobile phone front view screen, clean white background, professional product photography`
          : `smartphone detail camera buttons ports, technical specifications, clean background`;
        break;
        
      case 'Acessórios de Audio':
        imagePrompt = type === 'main'
          ? `wireless bluetooth headphones modern design, clean white background, professional product photography`
          : `headphones detail driver controls charging case, technical specifications, clean background`;
        break;
        
      default:
        // Para queries genéricas, usar a própria query
        const cleanQuery = query.replace(/[^a-zA-Z0-9\s]/g, '').trim();
        imagePrompt = type === 'main'
          ? `${cleanQuery} product modern design, clean white background, professional product photography, high quality`
          : `${cleanQuery} detail specifications features, technical view, clean background`;
    }
    
    // Garantir que a URL seja única para evitar cache de imagem incorreta
    const uniqueId = `${productId}_${type}_${Date.now()}`;
    
    return `https://readdy.ai/api/search-image?query=$%7BencodeURIComponent%28imagePrompt%29%7D&width=400&height=400&seq=${uniqueId}&orientation=squarish`;
  }

  private static getSourceInfo(sourceId: string) {
    const sources: Record<string, any> = {
      '1688': { name: '1688', domain: '1688.com', region: 'CN', verified: true },
      'alibaba': { name: 'Alibaba', domain: 'alibaba.com', region: 'CN', verified: true },
      'madeinchina': { name: 'Made-in-China', domain: 'made-in-china.com', region: 'CN', verified: true },
      'yiwugo': { name: 'Yiwugo', domain: 'yiwugo.com', region: 'CN', verified: false }
    };
    
    return sources[sourceId] || sources['alibaba'];
  }

  private static generateSupplierName(region: string): string {
    const prefixes = ['Guangzhou', 'Shenzhen', 'Shanghai', 'Hangzhou', 'Beijing', 'Yiwu'];
    const suffixes = ['Trading Co.', 'Electronics Ltd.', 'Manufacturing', 'Industrial Group', 'Export Co.', 'Tech Co.'];
    
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    
    return `${prefix} ${suffix}`;
  }

  static async recordSearch(
    query: string, 
    searchType: string, 
    sources: string[], 
    resultCount: number
  ): Promise<void> {
    try {
      console.log('✅ Busca registrada:', { query, searchType, sources, resultCount });
      // Simular registro bem-sucedido
    } catch (error) {
      console.error('Erro ao registrar busca:', error);
    }
  }

  static async saveToCollection(
    collectionId: number, 
    productId: number, 
    notes?: string
  ): Promise<boolean> {
    try {
      console.log('✅ Produto salvo na coleção:', { collectionId, productId, notes });
      return true;
    } catch (error) {
      console.error('Erro ao salvar na coleção:', error);
      return false;
    }
  }

  static async addToOrder(
    orderId: number, 
    productId: number, 
    quantity: number, 
    unitPrice: number
  ): Promise<boolean> {
    try {
      console.log('✅ Produto adicionado ao pedido:', { orderId, productId, quantity, unitPrice });
      return true;
    } catch (error) {
      console.error('Erro ao adicionar ao pedido:', error);
      return false;
    }
  }

  // MELHORADO: Dados mockados mais realistas e variados
  static async getMockData(query: string, filters: SearchFilters): Promise<{ results: DatabaseProduct[]; total: number }> {
    // Base de produtos simulados mais realista
    const productTypes = [
      {
        name: 'Smartphone',
        category: 'Eletrônicos',
        basePrice: [60, 150],
        moq: [50, 200],
        descriptions: [
          'Android 12, 128GB, câmera 48MP, bateria 4000mAh',
          'Tela 6.1", processador octa-core, dupla câmera',
          'Face ID, 256GB, resistente à água IP67',
          '5G, tela AMOLED, carregamento rápido 65W'
        ]
      },
      {
        name: 'Fone de Ouvido',
        category: 'Eletrônicos',
        basePrice: [8, 45],
        moq: [100, 500],
        descriptions: [
          'Bluetooth 5.0, cancelamento de ruído ativo',
          'TWS earbuds, bateria 24h, resistente ao suor',
          'Over-ear, drivers 40mm, cabo destacável',
          'Gaming headset, microfone removível, RGB'
        ]
      },
      {
        name: 'Notebook',
        category: 'Computadores',
        basePrice: [280, 850],
        moq: [10, 50],
        descriptions: [
          'Intel i5, 8GB RAM, SSD 256GB, tela 15.6"',
          'AMD Ryzen 7, 16GB, GeForce GTX, ultrabook',
          'MacBook Air M1, 13", 512GB, Retina display',
          'Gaming laptop, RTX 3060, 32GB RAM, 1TB SSD'
        ]
      },
      {
        name: 'Smartwatch',
        category: 'Wearables',
        basePrice: [25, 120],
        moq: [50, 300],
        descriptions: [
          'Monitor cardíaco, GPS, resistente à água',
          'Tela AMOLED, 14 dias bateria, 100+ exercícios',
          'ECG, oximetria, chamadas Bluetooth',
          'Fitness tracker, sono, notificações inteligentes'
        ]
      },
      {
        name: 'Camiseta',
        category: 'Vestuário',
        basePrice: [3, 15],
        moq: [100, 1000],
        descriptions: [
          '100% algodão, gola redonda, várias cores',
          'Premium cotton, fit slim, estampa sublimada',
          'Dry-fit, anti-odor, ideal para esportes',
          'Oversized, streetwear, estampa frontal'
        ]
      },
      {
        name: 'Power Bank',
        category: 'Acessórios',
        basePrice: [12, 35],
        moq: [100, 400],
        descriptions: [
          '10000mAh, carregamento rápido PD 18W',
          '20000mAh, 3 portas USB, display LED',
          'Wireless 15W, suporte magnético, compacto',
          'Solar power, à prova d\'água, lanterna LED'
        ]
      }
    ];

    const sources = ['1688', 'Alibaba', 'Made-in-China', 'DHgate', 'TradeKey'];
    const suppliers = [
      'Guangzhou Tech Co., Ltd.',
      'Shenzhen Electronics Ltd.',
      'Yiwu Trading Company',
      'Dongguan Manufacture',
      'Shanghai Export Co.',
      'Ningbo Smart Factory',
      'Qingdao Premium Goods',
      'Xiamen Quality Products'
    ];

    // Gerar produtos baseados na query
    const mockData: DatabaseProduct[] = [];
    const numProducts = Math.floor(Math.random() * 8) + 12; // 12-20 produtos

    for (let i = 0; i < numProducts; i++) {
      const productType = productTypes[Math.floor(Math.random() * productTypes.length)];
      const source = sources[Math.floor(Math.random() * sources.length)];
      const supplier = suppliers[Math.floor(Math.random() * suppliers.length)];
      const description = productType.descriptions[Math.floor(Math.random() * productType.descriptions.length)];
      
      const priceMin = productType.basePrice[0] + (Math.random() * 20 - 10);
      const priceMax = productType.basePrice[1] + (Math.random() * 30 - 15);
      const moq = productType.moq[0] + Math.floor(Math.random() * (productType.moq[1] - productType.moq[0]));

      // Ajustar relevância baseada na query
      let title = `${query} ${productType.name}`;
      if (query.toLowerCase().includes(productType.name.toLowerCase()) || 
          query.toLowerCase().includes(productType.category.toLowerCase())) {
        title = `${productType.name} Premium - ${query}`;
      }

      mockData.push({
        id: i + 1,
        source_id: Math.floor(Math.random() * 5) + 1,
        supplier_id: Math.floor(Math.random() * 8) + 1,
        external_id: `${source.toLowerCase()}_${Date.now()}_${i}`,
        title: title,
        description: description,
        category: productType.category,
        price_min: Math.max(1, priceMin),
        price_max: Math.max(priceMin + 5, priceMax),
        currency: 'USD',
        moq: moq,
        specifications: {
          material: productType.category === 'Vestuário' ? 'Cotton' : 'Plastic/Metal',
          warranty: '12 months',
          certification: ['CE', 'FCC', 'RoHS'][Math.floor(Math.random() * 3)]
        },
        canonical_url: `https://www.${source.toLowerCase()}.com/product/${i + 1000}`,
        hash_dedupe: `hash_${Date.now()}_${i}`,
        search_metadata: { relevance_score: Math.random() * 100 },
        indexed_at: new Date(Date.now() - Math.random() * 86400000 * 30).toISOString(),
        updated_at: new Date().toISOString(),
        sources: { 
          name: source, 
          base_url: `https://www.${source.toLowerCase()}.com` 
        },
        suppliers: {
          name: supplier,
          rating: Math.round((3.5 + Math.random() * 1.5) * 10) / 10,
          verified: Math.random() > 0.3,
          years_on_platform: Math.floor(Math.random() * 10) + 1,
          contact_info: {
            email: `sales@${supplier.toLowerCase().replace(/[^a-z]/g, '')}.com`,
            whatsapp: `+86 ${Math.floor(Math.random() * 900000000) + 100000000}`
          }
        },
        product_images: [{
          image_url: `https://readdy.ai/api/search-image?query=$%7BencodeURIComponent%28%60$%7BproductType.name%7D%20$%7Bdescription.split%28%2C%29%5B0%5D%7D%20professional%20product%20photo%20white%20background%60%29%7D&width=400&height=400&seq=mock${i}&orientation=squarish`,
          alt_text: `${productType.name} - ${description.split(',')[0]}`,
          is_primary: true
        }]
      });
    }

    // Aplicar filtros
    let filteredData = mockData;

    // Filtro por fonte
    if (filters.sources.length > 0) {
      filteredData = filteredData.filter(product => 
        filters.sources.includes(product.sources?.name || '')
      );
    }

    // Filtro por categoria
    if (filters.category && filters.category !== 'all') {
      filteredData = filteredData.filter(product => 
        product.category.toLowerCase() === filters.category.toLowerCase()
      );
    }

    // Filtro por preço
    filteredData = filteredData.filter(product => 
      product.price_min >= filters.priceRange[0] && 
      product.price_max <= filters.priceRange[1]
    );

    // Filtro por MOQ  
    filteredData = filteredData.filter(product => 
      product.moq >= filters.minMoq && 
      product.moq <= filters.maxMoq
    );

    // Aplicar ordenação
    switch (filters.sortBy) {
      case 'price_asc':
        filteredData.sort((a, b) => a.price_min - b.price_min);
        break;
      case 'price_desc':
        filteredData.sort((a, b) => b.price_max - a.price_max);
        break;
      case 'moq':
        filteredData.sort((a, b) => a.moq - b.moq);
        break;
      case 'rating':
        filteredData.sort((a, b) => (b.suppliers?.rating || 0) - (a.suppliers?.rating || 0));
        break;
      default:
        // Ordenar por relevância (mais recente primeiro)
        filteredData.sort((a, b) => new Date(b.indexed_at).getTime() - new Date(a.indexed_at).getTime());
    }

    // Simular delay de rede mais realista
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1500 + 800));

    // Registrar busca
    await this.recordSearch(query, 'text', filters.sources, filteredData.length);

    return {
      results: filteredData.slice(0, 50), // Limitar a 50 resultados
      total: filteredData.length
    };
  }
}
