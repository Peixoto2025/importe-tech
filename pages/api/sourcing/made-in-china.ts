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

  // Por enquanto, usando dados mockados para Made-in-China
  // Futuramente pode ser integrado com TMAPI se disponível
  console.log(`Searching Made-in-China for: ${keyword}`);

  try {
    const mockProducts = [
      {
        id: `mic-${Date.now()}-1`,
        title: `Industrial ${keyword} - Heavy Duty`,
        price: '$120.00 - $280.00',
        minPrice: '$120.00',
        maxPrice: '$280.00',
        minOrder: '10 pieces',
        moq: '10 pieces',
        supplier: 'Shanghai Industrial Machinery Co.',
        location: 'Shanghai, China',
        rating: 4.6,
        verified: true,
        image: `https://readdy.ai/api/search-image?query=industrial%20$%7Bkeyword%7D%20heavy%20duty%20machinery%20with%20professional%20manufacturing%20quality%2C%20factory%20setting%2C%20clean%20background&width=400&height=400&seq=mic1&orientation=squarish`,
        imageUrl: `https://readdy.ai/api/search-image?query=industrial%20$%7Bkeyword%7D%20heavy%20duty%20machinery%20with%20professional%20manufacturing%20quality%2C%20factory%20setting%2C%20clean%20background&width=400&height=400&seq=mic1&orientation=squarish`,
        url: 'https://made-in-china.com/product/mock-product-1',
        productUrl: 'https://made-in-china.com/product/mock-product-1',
        marketplace: 'Made-in-China',
        platform: 'Made-in-China'
      },
      {
        id: `mic-${Date.now()}-2`,
        title: `Professional ${keyword} Equipment`,
        price: '$85.50 - $165.00',
        minPrice: '$85.50',
        maxPrice: '$165.00',
        minOrder: '20 pieces',
        moq: '20 pieces',
        supplier: 'Beijing Equipment Manufacturing',
        location: 'Beijing, China',
        rating: 4.8,
        verified: true,
        image: `https://readdy.ai/api/search-image?query=professional%20$%7Bkeyword%7D%20equipment%20with%20modern%20industrial%20design%2C%20high%20quality%20manufacturing%2C%20clean%20studio%20photography&width=400&height=400&seq=mic2&orientation=squarish`,
        imageUrl: `https://readdy.ai/api/search-image?query=professional%20$%7Bkeyword%7D%20equipment%20with%20modern%20industrial%20design%2C%20high%20quality%20manufacturing%2C%20clean%20studio%20photography&width=400&height=400&seq=mic2&orientation=squarish`,
        url: 'https://made-in-china.com/product/mock-product-2',
        productUrl: 'https://made-in-china.com/product/mock-product-2',
        marketplace: 'Made-in-China',
        platform: 'Made-in-China'
      },
      {
        id: `mic-${Date.now()}-3`,
        title: `${keyword} - Export Quality`,
        price: '$95.00 - $190.00',
        minPrice: '$95.00',
        maxPrice: '$190.00',
        minOrder: '15 pieces',
        moq: '15 pieces',
        supplier: 'Tianjin Export Co., Ltd.',
        location: 'Tianjin, China',
        rating: 4.7,
        verified: true,
        image: `https://readdy.ai/api/search-image?query=export%20quality%20$%7Bkeyword%7D%20with%20international%20standards%2C%20professional%20manufacturing%2C%20clean%20white%20background&width=400&height=400&seq=mic3&orientation=squarish`,
        imageUrl: `https://readdy.ai/api/search-image?query=export%20quality%20$%7Bkeyword%7D%20with%20international%20standards%2C%20professional%20manufacturing%2C%20clean%20white%20background&width=400&height=400&seq=mic3&orientation=squarish`,
        url: 'https://made-in-china.com/product/mock-product-3',
        productUrl: 'https://made-in-china.com/product/mock-product-3',
        marketplace: 'Made-in-China',
        platform: 'Made-in-China'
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
    console.error('Made-in-China search error:', err.message);
    return res.status(500).json({ error: 'Failed to search Made-in-China' });
  }
}