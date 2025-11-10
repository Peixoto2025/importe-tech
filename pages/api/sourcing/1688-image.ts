import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { imageUrl, page = '1', limit = '20' } = req.body;

  if (!imageUrl) {
    return res.status(400).json({ error: 'imageUrl is required' });
  }

  const token = process.env.TMAPI_TOKEN;
  
  if (!token) {
    console.log('TMAPI_TOKEN not configured, using mock data for 1688 image search');
    
    const mockProducts = [
      {
        id: `1688-image-${Date.now()}-1`,
        title: '相似产品 - Similar Product Found',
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
      },
      {
        id: `1688-image-${Date.now()}-2`,
        title: '图片搜索结果 - Image Search Result',
        price: '¥18.60 - ¥42.80',
        minPrice: '¥18.60',
        maxPrice: '¥42.80',
        minOrder: '50 pieces',
        moq: '50 pieces',
        supplier: '广州图像识别厂',
        location: 'Guangzhou, Guangdong',
        rating: 4.7,
        verified: true,
        image: 'https://readdy.ai/api/search-image?query=image%20recognition%20product%20match%2C%20chinese%20factory%20manufacturing%2C%20professional%20studio%20lighting%2C%20clean%20background&width=400&height=400&seq=1688img2&orientation=squarish',
        imageUrl: 'https://readdy.ai/api/search-image?query=image%20recognition%20product%20match%2C%20chinese%20factory%20manufacturing%2C%20professional%20studio%20lighting%2C%20clean%20background&width=400&height=400&seq=1688img2&orientation=squarish',
        url: 'https://detail.1688.com/offer/mock-image-product-2.html',
        productUrl: 'https://detail.1688.com/offer/mock-image-product-2.html',
        marketplace: '1688',
        platform: '1688'
      },
      {
        id: `1688-image-${Date.now()}-3`,
        title: '视觉搜索匹配 - Visual Search Match',
        price: '¥15.40 - ¥35.20',
        minPrice: '¥15.40',
        maxPrice: '¥35.20',
        minOrder: '100 pieces',
        moq: '100 pieces',
        supplier: '义乌视觉识别公司',
        location: 'Yiwu, Zhejiang',
        rating: 4.6,
        verified: true,
        image: 'https://readdy.ai/api/search-image?query=visual%20search%20matching%20product%2C%20yiwu%20market%20quality%2C%20bulk%20manufacturing%2C%20clean%20product%20photography&width=400&height=400&seq=1688img3&orientation=squarish',
        imageUrl: 'https://readdy.ai/api/search-image?query=visual%20search%20matching%20product%2C%20yiwu%20market%20quality%2C%20bulk%20manufacturing%2C%20clean%20product%20photography&width=400&height=400&seq=1688img3&orientation=squarish',
        url: 'https://detail.1688.com/offer/mock-image-product-3.html',
        productUrl: 'https://detail.1688.com/offer/mock-image-product-3.html',
        marketplace: '1688',
        platform: '1688'
      }
    ];

    return res.status(200).json({
      items: mockProducts,
      total: mockProducts.length,
      page: parseInt(page),
      limit: parseInt(limit),
      source: 'mock'
    });
  }

  try {
    console.log('Searching 1688 by image using TMAPI');
    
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
        })
      }
    );

    if (!apiRes.ok) {
      throw new Error(`TMAPI returned ${apiRes.status}`);
    }

    const contentType = apiRes.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Invalid response format from TMAPI');
    }

    const text = await apiRes.text();
    if (!text.trim()) {
      throw new Error('Empty response from TMAPI');
    }

    const data = JSON.parse(text);
    console.log('1688 image search API response received');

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
    
    // Fallback para dados mockados
    const mockProducts = [
      {
        id: `1688-image-fallback-${Date.now()}-1`,
        title: '相似产品 - Similar Product (Fallback)',
        price: '¥22.30 - ¥38.90',
        minPrice: '¥22.30',
        maxPrice: '¥38.90',
        minOrder: '30 pieces',
        moq: '30 pieces',
        supplier: '深圳相似产品厂',
        location: 'Shenzhen, Guangdong',
        rating: 4.8,
        verified: true,
        image: 'https://readdy.ai/api/search-image?query=similar%20product%20found%20by%20image%20search%20fallback%2C%20factory%20direct%20manufacturing%2C%20clean%20white%20background%2C%20professional%20product%20photography&width=400&height=400&seq=1688imgfb&orientation=squarish',
        imageUrl: 'https://readdy.ai/api/search-image?query=similar%20product%20found%20by%20image%20search%20fallback%2C%20factory%20direct%20manufacturing%2C%20clean%20white%20background%2C%20professional%20product%20photography&width=400&height=400&seq=1688imgfb&orientation=squarish',
        url: 'https://detail.1688.com/offer/mock-image-product-fallback.html',
        productUrl: 'https://detail.1688.com/offer/mock-image-product-fallback.html',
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