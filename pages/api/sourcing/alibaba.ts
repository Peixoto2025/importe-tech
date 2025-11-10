import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyword = req.query.q as string;
  const page = req.query.page as string || '1';
  const limit = req.query.limit as string || '20';

  if (!keyword) {
    return res.status(400).json({ error: 'q (keyword) is required' });
  }

  const token = process.env.TMAPI_TOKEN;
  if (!token) {
    console.log('TMAPI_TOKEN not configured, using mock data');
    
    // Dados mockados para fallback
    const mockProducts = [
      {
        id: `alibaba-${Date.now()}-1`,
        title: `${keyword} - Professional Grade`,
        price: '$45.00 - $85.00',
        minPrice: '$45.00',
        maxPrice: '$85.00',
        minOrder: '100 pieces',
        moq: '100 pieces',
        supplier: 'Guangzhou Tech Co., Ltd.',
        location: 'Guangzhou, China',
        rating: 4.8,
        verified: true,
        image: `https://readdy.ai/api/search-image?query=professional%20$%7Bkeyword%7D%20product%20with%20clean%20white%20background%2C%20high%20quality%20commercial%20photography&width=400&height=400&seq=alibaba1&orientation=squarish`,
        imageUrl: `https://readdy.ai/api/search-image?query=professional%20$%7Bkeyword%7D%20product%20with%20clean%20white%20background%2C%20high%20quality%20commercial%20photography&width=400&height=400&seq=alibaba1&orientation=squarish`,
        url: 'https://alibaba.com/product/mock-product-1',
        productUrl: 'https://alibaba.com/product/mock-product-1',
        marketplace: 'Alibaba',
        platform: 'Alibaba'
      },
      {
        id: `alibaba-${Date.now()}-2`,
        title: `High Quality ${keyword} - Export Standard`,
        price: '$32.50 - $67.80',
        minPrice: '$32.50',
        maxPrice: '$67.80',
        minOrder: '500 pieces',
        moq: '500 pieces',
        supplier: 'Shenzhen Manufacturing Ltd.',
        location: 'Shenzhen, China',
        rating: 4.6,
        verified: true,
        image: `https://readdy.ai/api/search-image?query=premium%20$%7Bkeyword%7D%20industrial%20product%20with%20modern%20design%2C%20clean%20background%2C%20professional%20lighting&width=400&height=400&seq=alibaba2&orientation=squarish`,
        imageUrl: `https://readdy.ai/api/search-image?query=premium%20$%7Bkeyword%7D%20industrial%20product%20with%20modern%20design%2C%20clean%20background%2C%20professional%20lighting&width=400&height=400&seq=alibaba2&orientation=squarish`,
        url: 'https://alibaba.com/product/mock-product-2',
        productUrl: 'https://alibaba.com/product/mock-product-2',
        marketplace: 'Alibaba',
        platform: 'Alibaba'
      },
      {
        id: `alibaba-${Date.now()}-3`,
        title: `${keyword} - Customizable OEM/ODM`,
        price: '$28.90 - $55.00',
        minPrice: '$28.90',
        maxPrice: '$55.00',
        minOrder: '1000 pieces',
        moq: '1000 pieces',
        supplier: 'Dongguan Export Co.',
        location: 'Dongguan, China',
        rating: 4.7,
        verified: true,
        image: `https://readdy.ai/api/search-image?query=customizable%20$%7Bkeyword%7D%20product%20with%20multiple%20variants%2C%20clean%20studio%20photography%2C%20white%20background&width=400&height=400&seq=alibaba3&orientation=squarish`,
        imageUrl: `https://readdy.ai/api/search-image?query=customizable%20$%7Bkeyword%7D%20product%20with%20multiple%20variants%2C%20clean%20studio%20photography%2C%20white%20background&width=400&height=400&seq=alibaba3&orientation=squarish`,
        url: 'https://alibaba.com/product/mock-product-3',
        productUrl: 'https://alibaba.com/product/mock-product-3',
        marketplace: 'Alibaba',
        platform: 'Alibaba'
      }
    ];

    return res.status(200).json({
      items: mockProducts,
      total: mockProducts.length,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  }

  try {
    console.log(`Searching Alibaba for: ${keyword}`);
    
    const apiRes = await fetch(
      `https://tmapi.top/alibaba/search/items?keyword=${encodeURIComponent(keyword)}&page=${page}&limit=${limit}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000
      }
    );

    if (!apiRes.ok) {
      throw new Error(`TMAPI returned ${apiRes.status}`);
    }

    const data = await apiRes.json();
    console.log('Alibaba API response received');

    // Normalizar dados da resposta
    if (data.items && Array.isArray(data.items)) {
      const normalizedItems = data.items.map((item: any) => ({
        ...item,
        marketplace: 'Alibaba',
        platform: 'Alibaba',
        imageUrl: item.image || item.imageUrl,
        productUrl: item.url || item.productUrl,
        moq: item.minOrder || item.moq || 'Consultar'
      }));

      return res.status(200).json({
        ...data,
        items: normalizedItems
      });
    }

    return res.status(200).json(data);
  } catch (err: any) {
    console.error('Alibaba API error:', err.message);
    
    // Fallback para dados mockados
    const mockProducts = [
      {
        id: `alibaba-fallback-${Date.now()}-1`,
        title: `${keyword} - Professional Grade`,
        price: '$45.00 - $85.00',
        minPrice: '$45.00',
        maxPrice: '$85.00',
        minOrder: '100 pieces',
        moq: '100 pieces',
        supplier: 'Guangzhou Tech Co., Ltd.',
        location: 'Guangzhou, China',
        rating: 4.8,
        verified: true,
        image: `https://readdy.ai/api/search-image?query=professional%20$%7Bkeyword%7D%20product%20with%20clean%20white%20background%2C%20high%20quality%20commercial%20photography&width=400&height=400&seq=alibaba1&orientation=squarish`,
        imageUrl: `https://readdy.ai/api/search-image?query=professional%20$%7Bkeyword%7D%20product%20with%20clean%20white%20background%2C%20high%20quality%20commercial%20photography&width=400&height=400&seq=alibaba1&orientation=squarish`,
        url: 'https://alibaba.com/product/mock-product-1',
        productUrl: 'https://alibaba.com/product/mock-product-1',
        marketplace: 'Alibaba',
        platform: 'Alibaba'
      }
    ];

    return res.status(200).json({
      items: mockProducts,
      total: mockProducts.length,
      page: parseInt(page),
      limit: parseInt(limit),
      fallback: true
    });
  }
}