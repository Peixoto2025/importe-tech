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

  // Por enquanto, usando dados mockados para Yiwugo
  // Futuramente pode ser integrado com TMAPI se disponível
  console.log(`Searching Yiwugo for: ${keyword}`);

  try {
    const mockProducts = [
      {
        id: `yiwugo-${Date.now()}-1`,
        title: `${keyword} - Yiwu Market Special`,
        price: '$8.50 - $25.80',
        minPrice: '$8.50',
        maxPrice: '$25.80',
        minOrder: '200 pieces',
        moq: '200 pieces',
        supplier: 'Yiwu Small Commodities',
        location: 'Yiwu, Zhejiang',
        rating: 4.5,
        verified: true,
        image: `https://readdy.ai/api/search-image?query=yiwu%20market%20$%7Bkeyword%7D%20small%20commodities%20with%20colorful%20variety%2C%20wholesale%20market%20setting%2C%20clean%20product%20photography&width=400&height=400&seq=yiwu1&orientation=squarish`,
        imageUrl: `https://readdy.ai/api/search-image?query=yiwu%20market%20$%7Bkeyword%7D%20small%20commodities%20with%20colorful%20variety%2C%20wholesale%20market%20setting%2C%20clean%20product%20photography&width=400&height=400&seq=yiwu1&orientation=squarish`,
        url: 'https://yiwugo.com/product/mock-product-1',
        productUrl: 'https://yiwugo.com/product/mock-product-1',
        marketplace: 'Yiwugo',
        platform: 'Yiwugo'
      },
      {
        id: `yiwugo-${Date.now()}-2`,
        title: `Wholesale ${keyword} - Bulk Order`,
        price: '$6.20 - $18.90',
        minPrice: '$6.20',
        maxPrice: '$18.90',
        minOrder: '500 pieces',
        moq: '500 pieces',
        supplier: 'Yiwu Wholesale Center',
        location: 'Yiwu, Zhejiang',
        rating: 4.4,
        verified: true,
        image: `https://readdy.ai/api/search-image?query=wholesale%20$%7Bkeyword%7D%20bulk%20order%20with%20packaging%20boxes%2C%20yiwu%20market%20style%2C%20professional%20commercial%20photography&width=400&height=400&seq=yiwu2&orientation=squarish`,
        imageUrl: `https://readdy.ai/api/search-image?query=wholesale%20$%7Bkeyword%7D%20bulk%20order%20with%20packaging%20boxes%2C%20yiwu%20market%20style%2C%20professional%20commercial%20photography&width=400&height=400&seq=yiwu2&orientation=squarish`,
        url: 'https://yiwugo.com/product/mock-product-2',
        productUrl: 'https://yiwugo.com/product/mock-product-2',
        marketplace: 'Yiwugo',
        platform: 'Yiwugo'
      },
      {
        id: `yiwugo-${Date.now()}-3`,
        title: `${keyword} - Small Order Welcome`,
        price: '$12.30 - $32.50',
        minPrice: '$12.30',
        maxPrice: '$32.50',
        minOrder: '100 pieces',
        moq: '100 pieces',
        supplier: 'Yiwu Trading Company',
        location: 'Yiwu, Zhejiang',
        rating: 4.6,
        verified: true,
        image: `https://readdy.ai/api/search-image?query=small%20order%20$%7Bkeyword%7D%20yiwu%20trading%20with%20flexible%20quantities%2C%20market%20display%2C%20clean%20background&width=400&height=400&seq=yiwu3&orientation=squarish`,
        imageUrl: `https://readdy.ai/api/search-image?query=small%20order%20$%7Bkeyword%7D%20yiwu%20trading%20with%20flexible%20quantities%2C%20market%20display%2C%20clean%20background&width=400&height=400&seq=yiwu3&orientation=squarish`,
        url: 'https://yiwugo.com/product/mock-product-3',
        productUrl: 'https://yiwugo.com/product/mock-product-3',
        marketplace: 'Yiwugo',
        platform: 'Yiwugo'
      }
    ];

    return res.status(200).json({
      items: mockProducts,
      total: mockProducts.length,
      page: parseInt(page),
      limit: parseInt(limit),
      source: 'mock'
    });
  } catch (err: any) {
    console.error('Yiwugo search error:', err.message);
    return res.status(500).json({ error: 'Failed to search Yiwugo' });
  }
}