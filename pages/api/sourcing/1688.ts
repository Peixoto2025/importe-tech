import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = process.env.TMAPI_TOKEN;
  
  // Busca por texto (GET)
  if (req.method === 'GET') {
    const keyword = req.query.q as string;
    const page = req.query.page as string || '1';
    const limit = req.query.limit as string || '20';

    if (!keyword) {
      return res.status(400).json({ error: 'q (keyword) is required' });
    }

    if (!token) {
      console.log('TMAPI_TOKEN not configured, using mock data for 1688');
      
      const mockProducts = [
        {
          id: `1688-${Date.now()}-1`,
          title: `${keyword} 工厂直销 - Factory Direct`,
          price: '¥25.80 - ¥45.60',
          minPrice: '¥25.80',
          maxPrice: '¥45.60',
          minOrder: '50 pieces',
          moq: '50 pieces',
          supplier: '义乌市工厂',
          location: 'Yiwu, Zhejiang',
          rating: 4.9,
          verified: true,
          image: `https://readdy.ai/api/search-image?query=factory%20direct%20$%7Bkeyword%7D%20product%20with%20Chinese%20manufacturing%20quality%2C%20clean%20background%2C%20professional%20product%20photography&width=400&height=400&seq=1688a&orientation=squarish`,
          imageUrl: `https://readdy.ai/api/search-image?query=factory%20direct%20$%7Bkeyword%7D%20product%20with%20Chinese%20manufacturing%20quality%2C%20clean%20background%2C%20professional%20product%20photography&width=400&height=400&seq=1688a&orientation=squarish`,
          url: 'https://detail.1688.com/offer/mock-product-1.html',
          productUrl: 'https://detail.1688.com/offer/mock-product-1.html',
          marketplace: '1688',
          platform: '1688'
        },
        {
          id: `1688-${Date.now()}-2`,
          title: `批发 ${keyword} - Wholesale Price`,
          price: '¥18.50 - ¥32.00',
          minPrice: '¥18.50',
          maxPrice: '¥32.00',
          minOrder: '100 pieces',
          moq: '100 pieces',
          supplier: '广州制造商',
          location: 'Guangzhou, Guangdong',
          rating: 4.7,
          verified: true,
          image: `https://readdy.ai/api/search-image?query=wholesale%20$%7Bkeyword%7D%20product%20with%20bulk%20packaging%2C%20factory%20setting%2C%20professional%20commercial%20photography&width=400&height=400&seq=1688b&orientation=squarish`,
          imageUrl: `https://readdy.ai/api/search-image?query=wholesale%20$%7Bkeyword%7D%20product%20with%20bulk%20packaging%2C%20factory%20setting%2C%20professional%20commercial%20photography&width=400&height=400&seq=1688b&orientation=squarish`,
          url: 'https://detail.1688.com/offer/mock-product-2.html',
          productUrl: 'https://detail.1688.com/offer/mock-product-2.html',
          marketplace: '1688',
          platform: '1688'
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
      console.log(`Searching 1688 for: ${keyword}`);
      
      const apiRes = await fetch(
        `https://tmapi.top/ali/search/searchItemsByKeyword?keyword=${encodeURIComponent(keyword)}&page=${page}&limit=${limit}`,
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
      console.log('1688 API response received');

      if (data.items && Array.isArray(data.items)) {
        const normalizedItems = data.items.map((item: any) => ({
          ...item,
          marketplace: '1688',
          platform: '1688',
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
      console.error('1688 API error:', err.message);
      
      const mockProducts = [
        {
          id: `1688-fallback-${Date.now()}-1`,
          title: `${keyword} 工厂直销 - Factory Direct`,
          price: '¥25.80 - ¥45.60',
          minPrice: '¥25.80',
          maxPrice: '¥45.60',
          minOrder: '50 pieces',
          moq: '50 pieces',
          supplier: '义乌市工厂',
          location: 'Yiwu, Zhejiang',
          rating: 4.9,
          verified: true,
          image: `https://readdy.ai/api/search-image?query=factory%20direct%20$%7Bkeyword%7D%20product%20with%20Chinese%20manufacturing%20quality%2C%20clean%20background%2C%20professional%20product%20photography&width=400&height=400&seq=1688a&orientation=squarish`,
          imageUrl: `https://readdy.ai/api/search-image?query=factory%20direct%20$%7Bkeyword%7D%20product%20with%20Chinese%20manufacturing%20quality%2C%20clean%20background%2C%20professional%20product%20photography&width=400&height=400&seq=1688a&orientation=squarish`,
          url: 'https://detail.1688.com/offer/mock-product-1.html',
          productUrl: 'https://detail.1688.com/offer/mock-product-1.html',
          marketplace: '1688',
          platform: '1688'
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

  // Busca por imagem (POST)
  if (req.method === 'POST') {
    const { imageUrl, page = '1', limit = '20' } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: 'imageUrl is required' });
    }

    if (!token) {
      console.log('TMAPI_TOKEN not configured, using mock data for image search');
      
      const mockProducts = [
        {
          id: `1688-image-${Date.now()}-1`,
          title: '相似产品 - Similar Product',
          price: '¥22.30 - ¥38.90',
          minPrice: '¥22.30',
          maxPrice: '¥38.90',
          minOrder: '30 pieces',
          moq: '30 pieces',
          supplier: '深圳相似产品厂',
          location: 'Shenzhen, Guangdong',
          rating: 4.8,
          verified: true,
          image: 'https://readdy.ai/api/search-image?query=similar%20product%20found%20by%20image%20search%2C%20factory%20direct%20manufacturing%2C%20clean%20white%20background%2C%20professional%20product%20photography&width=400&height=400&seq=1688img1&orientation=squarish',
          imageUrl: 'https://readdy.ai/api/search-image?query=similar%20product%20found%20by%20image%20search%2C%20factory%20direct%20manufacturing%2C%20clean%20white%20background%2C%20professional%20product%20photography&width=400&height=400&seq=1688img1&orientation=squarish',
          url: 'https://detail.1688.com/offer/mock-image-product-1.html',
          productUrl: 'https://detail.1688.com/offer/mock-image-product-1.html',
          marketplace: '1688',
          platform: '1688'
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
      console.log('Searching 1688 by image');
      
      const apiRes = await fetch(
        'https://tmapi.top/ali/search/searchItemsByImageUrl',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            imageUrl,
            page: parseInt(page),
            limit: parseInt(limit)
          }),
          timeout: 15000
        }
      );

      if (!apiRes.ok) {
        throw new Error(`TMAPI returned ${apiRes.status}`);
      }

      const data = await apiRes.json();
      console.log('1688 image search response received');

      if (data.items && Array.isArray(data.items)) {
        const normalizedItems = data.items.map((item: any) => ({
          ...item,
          marketplace: '1688',
          platform: '1688',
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
      console.error('1688 image search error:', err.message);
      
      const mockProducts = [
        {
          id: `1688-image-fallback-${Date.now()}-1`,
          title: '相似产品 - Similar Product',
          price: '¥22.30 - ¥38.90',
          minPrice: '¥22.30',
          maxPrice: '¥38.90',
          minOrder: '30 pieces',
          moq: '30 pieces',
          supplier: '深圳相似产品厂',
          location: 'Shenzhen, Guangdong',
          rating: 4.8,
          verified: true,
          image: 'https://readdy.ai/api/search-image?query=similar%20product%20found%20by%20image%20search%2C%20factory%20direct%20manufacturing%2C%20clean%20white%20background%2C%20professional%20product%20photography&width=400&height=400&seq=1688img1&orientation=squarish',
          imageUrl: 'https://readdy.ai/api/search-image?query=similar%20product%20found%20by%20image%20search%2C%20factory%20direct%20manufacturing%2C%20clean%20white%20background%2C%20professional%20product%20photography&width=400&height=400&seq=1688img1&orientation=squarish',
          url: 'https://detail.1688.com/offer/mock-image-product-1.html',
          productUrl: 'https://detail.1688.com/offer/mock-image-product-1.html',
          marketplace: '1688',
          platform: '1688'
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
}