import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const url = req.query.url as string;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'url is required' });
  }

  const token = process.env.TMAPI_TOKEN;
  if (!token) {
    console.log('TMAPI_TOKEN not configured, using mock detail data');
    
    // Dados mockados para detalhes do produto
    const mockDetail = {
      id: 'alibaba-detail-mock',
      title: 'Professional Product - Detailed View',
      description: 'High quality product with detailed specifications and professional manufacturing standards.',
      price: '$45.00 - $85.00',
      minPrice: '$45.00',
      maxPrice: '$85.00',
      minOrder: '100 pieces',
      moq: '100 pieces',
      supplier: {
        name: 'Guangzhou Tech Co., Ltd.',
        location: 'Guangzhou, China',
        rating: 4.8,
        verified: true,
        yearsInBusiness: 8,
        responseRate: '95%',
        responseTime: '< 24 hours'
      },
      images: [
        'https://readdy.ai/api/search-image?query=professional%20product%20main%20view%20with%20clean%20white%20background%2C%20high%20quality%20commercial%20photography&width=600&height=600&seq=detail1&orientation=squarish',
        'https://readdy.ai/api/search-image?query=product%20side%20view%20with%20detailed%20features%2C%20professional%20lighting%2C%20clean%20background&width=600&height=600&seq=detail2&orientation=squarish',
        'https://readdy.ai/api/search-image?query=product%20packaging%20and%20accessories%2C%20commercial%20photography%2C%20white%20background&width=600&height=600&seq=detail3&orientation=squarish'
      ],
      specifications: {
        material: 'High-grade materials',
        dimensions: 'Customizable',
        weight: 'Varies by model',
        certification: 'CE, RoHS, FCC',
        warranty: '1 year'
      },
      shipping: {
        leadTime: '7-15 days',
        shippingMethods: ['Sea freight', 'Air freight', 'Express'],
        packaging: 'Standard export packaging'
      },
      url: url,
      marketplace: 'Alibaba',
      platform: 'Alibaba'
    };

    return res.status(200).json(mockDetail);
  }

  try {
    console.log(`Getting Alibaba product detail for: ${url}`);
    
    const apiRes = await fetch(
      `https://tmapi.top/alibaba/item/getItemDetailByUrl?itemUrl=${encodeURIComponent(url)}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000
      }
    );

    if (!apiRes.ok) {
      throw new Error(`TMAPI returned ${apiRes.status}`);
    }

    const data = await apiRes.json();
    console.log('Alibaba detail API response received');

    // Normalizar dados da resposta
    const normalizedData = {
      ...data,
      marketplace: 'Alibaba',
      platform: 'Alibaba',
      imageUrl: data.image || data.imageUrl,
      productUrl: data.url || data.productUrl || url
    };

    return res.status(200).json(normalizedData);
  } catch (err: any) {
    console.error('Alibaba detail API error:', err.message);
    
    // Fallback para dados mockados
    const mockDetail = {
      id: 'alibaba-detail-fallback',
      title: 'Professional Product - Detailed View',
      description: 'High quality product with detailed specifications and professional manufacturing standards.',
      price: '$45.00 - $85.00',
      minPrice: '$45.00',
      maxPrice: '$85.00',
      minOrder: '100 pieces',
      moq: '100 pieces',
      supplier: {
        name: 'Guangzhou Tech Co., Ltd.',
        location: 'Guangzhou, China',
        rating: 4.8,
        verified: true,
        yearsInBusiness: 8,
        responseRate: '95%',
        responseTime: '< 24 hours'
      },
      images: [
        'https://readdy.ai/api/search-image?query=professional%20product%20main%20view%20with%20clean%20white%20background%2C%20high%20quality%20commercial%20photography&width=600&height=600&seq=detail1&orientation=squarish'
      ],
      specifications: {
        material: 'High-grade materials',
        dimensions: 'Customizable',
        weight: 'Varies by model',
        certification: 'CE, RoHS, FCC',
        warranty: '1 year'
      },
      shipping: {
        leadTime: '7-15 days',
        shippingMethods: ['Sea freight', 'Air freight', 'Express'],
        packaging: 'Standard export packaging'
      },
      url: url,
      marketplace: 'Alibaba',
      platform: 'Alibaba',
      fallback: true
    };

    return res.status(200).json(mockDetail);
  }
}