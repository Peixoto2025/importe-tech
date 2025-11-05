-- Schema SQL para Supabase - Sistema Metabusca
-- Execute este arquivo no SQL Editor do Supabase

-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de fontes/sources
CREATE TABLE IF NOT EXISTS sources (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  base_url VARCHAR(255) NOT NULL,
  active BOOLEAN DEFAULT true,
  rate_limit_per_second DECIMAL(3,2) DEFAULT 0.2,
  cache_ttl_hours INTEGER DEFAULT 48,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de fornecedores
CREATE TABLE IF NOT EXISTS suppliers (
  id SERIAL PRIMARY KEY,
  source_id INTEGER REFERENCES sources(id),
  external_id VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  rating DECIMAL(3,2),
  verified BOOLEAN DEFAULT false,
  years_on_platform INTEGER,
  total_products INTEGER DEFAULT 0,
  profile_url VARCHAR(500),
  contact_info JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(source_id, external_id)
);

-- Tabela principal de produtos
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  source_id INTEGER REFERENCES sources(id),
  supplier_id INTEGER REFERENCES suppliers(id),
  external_id VARCHAR(255) NOT NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  category VARCHAR(255),
  price_min DECIMAL(10,2),
  price_max DECIMAL(10,2),
  currency VARCHAR(3) DEFAULT 'USD',
  moq INTEGER,
  specifications JSONB,
  canonical_url VARCHAR(500) NOT NULL,
  hash_dedupe VARCHAR(32) NOT NULL,
  search_metadata JSONB,
  indexed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(source_id, external_id),
  UNIQUE(hash_dedupe)
);

-- Tabela de imagens dos produtos
CREATE TABLE IF NOT EXISTS product_images (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  image_url VARCHAR(500) NOT NULL,
  alt_text VARCHAR(255),
  is_primary BOOLEAN DEFAULT false,
  width INTEGER,
  height INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de coleções do usuário
CREATE TABLE IF NOT EXISTS collections (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de itens das coleções
CREATE TABLE IF NOT EXISTS collection_items (
  id SERIAL PRIMARY KEY,
  collection_id INTEGER REFERENCES collections(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  notes TEXT,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(collection_id, product_id)
);

-- Tabela de pedidos
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  status VARCHAR(50) DEFAULT 'draft',
  total_amount DECIMAL(10,2),
  currency VARCHAR(3) DEFAULT 'USD',
  notes TEXT,
  supplier_contact JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de itens dos pedidos
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2),
  total_price DECIMAL(10,2),
  specifications JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de histórico de buscas (para analytics)
CREATE TABLE IF NOT EXISTS search_history (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  query TEXT NOT NULL,
  search_type VARCHAR(20) DEFAULT 'text',
  sources_used TEXT[],
  results_count INTEGER DEFAULT 0,
  execution_time_ms INTEGER,
  filters_applied JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para otimização de performance
CREATE INDEX IF NOT EXISTS idx_products_source_id ON products(source_id);
CREATE INDEX IF NOT EXISTS idx_products_supplier_id ON products(supplier_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_hash_dedupe ON products(hash_dedupe);
CREATE INDEX IF NOT EXISTS idx_products_indexed_at ON products(indexed_at);
CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_collections_user_id ON collections(user_id);
CREATE INDEX IF NOT EXISTS idx_collection_items_collection_id ON collection_items(collection_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_created_at ON search_history(created_at);

-- Busca de texto completo nos produtos
CREATE INDEX IF NOT EXISTS idx_products_text_search ON products USING gin(to_tsvector('portuguese', title || ' ' || COALESCE(description, '')));

-- Habilitar RLS (Row Level Security)
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para collections
CREATE POLICY IF NOT EXISTS "Users can view own collections" ON collections
  FOR SELECT USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY IF NOT EXISTS "Users can insert own collections" ON collections
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update own collections" ON collections
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can delete own collections" ON collections
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas RLS para collection_items
CREATE POLICY IF NOT EXISTS "Users can view own collection items" ON collection_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM collections 
      WHERE collections.id = collection_items.collection_id 
      AND (collections.user_id = auth.uid() OR collections.is_public = true)
    )
  );

CREATE POLICY IF NOT EXISTS "Users can insert own collection items" ON collection_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM collections 
      WHERE collections.id = collection_items.collection_id 
      AND collections.user_id = auth.uid()
    )
  );

CREATE POLICY IF NOT EXISTS "Users can delete own collection items" ON collection_items
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM collections 
      WHERE collections.id = collection_items.collection_id 
      AND collections.user_id = auth.uid()
    )
  );

-- Políticas RLS para orders
CREATE POLICY IF NOT EXISTS "Users can view own orders" ON orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert own orders" ON orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update own orders" ON orders
  FOR UPDATE USING (auth.uid() = user_id);

-- Políticas RLS para order_items
CREATE POLICY IF NOT EXISTS "Users can view own order items" ON order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = order_items.order_id 
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY IF NOT EXISTS "Users can insert own order items" ON order_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = order_items.order_id 
      AND orders.user_id = auth.uid()
    )
  );

-- Políticas RLS para search_history
CREATE POLICY IF NOT EXISTS "Users can view own search history" ON search_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert own search history" ON search_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Inserir dados iniciais
INSERT INTO sources (name, base_url, active, rate_limit_per_second, cache_ttl_hours) VALUES
('1688', 'https://www.1688.com', true, 0.2, 48),
('alibaba', 'https://www.alibaba.com', true, 0.2, 48),
('madeinchina', 'https://www.made-in-china.com', true, 0.2, 48),
('yiwugo', 'https://www.yiwugo.com', true, 0.2, 48)
ON CONFLICT (name) DO NOTHING;

-- Inserir fornecedores de exemplo
INSERT INTO suppliers (source_id, external_id, name, rating, verified, years_on_platform, total_products) VALUES
(1, '1688_supplier_001', 'Guangzhou Tech Co.', 4.8, true, 5, 1250),
(1, '1688_supplier_002', 'Shenzhen Electronics Ltd.', 4.6, true, 3, 890),
(2, 'alibaba_supplier_001', 'Hangzhou Manufacturing', 4.9, true, 8, 2100),
(2, 'alibaba_supplier_002', 'Shanghai Export Co.', 4.5, false, 2, 450),
(3, 'mic_supplier_001', 'Beijing Industrial Group', 4.7, true, 6, 1600),
(4, 'yiwugo_supplier_001', 'Yiwu Trading Company', 4.3, false, 1, 320)
ON CONFLICT (source_id, external_id) DO NOTHING;

-- Inserir produtos de exemplo
INSERT INTO products (source_id, supplier_id, external_id, title, description, category, price_min, price_max, currency, moq, specifications, canonical_url, hash_dedupe) VALUES
(1, 1, '1688_prod_001', 'Smartphone Android 128GB', 'Smartphone premium com 128GB de armazenamento, câmera de 48MP', 'Eletrônicos', 85.50, 120.00, 'USD', 100, '{"storage": "128GB", "camera": "48MP", "battery": "4000mAh"}', 'https://www.1688.com/product/1001', MD5('1688_smartphone_001')),
(1, 1, '1688_prod_002', 'Fone Bluetooth TWS', 'Fone de ouvido sem fio com cancelamento de ruído', 'Eletrônicos', 12.50, 18.00, 'USD', 50, '{"battery": "6h", "bluetooth": "5.0", "noise_cancelling": true}', 'https://www.1688.com/product/1002', MD5('1688_fone_002')),
(2, 3, 'alibaba_prod_001', 'Tablet 10 Polegadas', 'Tablet Android com tela de 10 polegadas e 64GB', 'Eletrônicos', 65.00, 95.00, 'USD', 20, '{"screen": "10 inch", "storage": "64GB", "os": "Android 12"}', 'https://www.alibaba.com/product/2001', MD5('alibaba_tablet_001')),
(3, 5, 'mic_prod_001', 'Camiseta Algodão Premium', 'Camiseta 100% algodão com qualidade premium', 'Têxtil', 3.50, 6.00, 'USD', 200, '{"material": "100% cotton", "sizes": "S-XXL", "colors": "multiple"}', 'https://www.made-in-china.com/product/3001', MD5('mic_camiseta_001'))
ON CONFLICT (source_id, external_id) DO NOTHING;

-- Inserir imagens dos produtos
INSERT INTO product_images (product_id, image_url, alt_text, is_primary) VALUES
(1, 'https://readdy.ai/api/search-image?query=smartphone%20android%20premium&width=400&height=400&seq=prod1_main&orientation=squarish', 'Smartphone Android principal', true),
(1, 'https://readdy.ai/api/search-image?query=smartphone%20android%20detalhe&width=400&height=400&seq=prod1_detail&orientation=squarish', 'Detalhe do smartphone', false),
(2, 'https://readdy.ai/api/search-image?query=fone%20bluetooth%20tws&width=400&height=400&seq=prod2_main&orientation=squarish', 'Fone Bluetooth TWS', true),
(3, 'https://readdy.ai/api/search-image?query=tablet%20android%2010%20polegadas&width=400&height=400&seq=prod3_main&orientation=squarish', 'Tablet Android 10 polegadas', true),
(4, 'https://readdy.ai/api/search-image?query=camiseta%20algodao%20premium&width=400&height=400&seq=prod4_main&orientation=squarish', 'Camiseta algodão premium', true);

-- Funções auxiliares para estatísticas
CREATE OR REPLACE FUNCTION get_search_statistics()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_searches', COUNT(*),
    'unique_users', COUNT(DISTINCT user_id),
    'avg_results', AVG(results_count),
    'top_queries', (
      SELECT json_agg(json_build_object('query', query, 'count', cnt))
      FROM (
        SELECT query, COUNT(*) as cnt
        FROM search_history 
        WHERE created_at > NOW() - INTERVAL '30 days'
        GROUP BY query
        ORDER BY cnt DESC
        LIMIT 10
      ) top_queries
    )
  ) INTO result
  FROM search_history
  WHERE created_at > NOW() - INTERVAL '30 days';
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para cleanup de dados antigos
CREATE OR REPLACE FUNCTION cleanup_old_search_history()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM search_history 
  WHERE created_at < NOW() - INTERVAL '90 days';
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_sources_updated_at BEFORE UPDATE ON sources
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comentários nas tabelas para documentação
COMMENT ON TABLE sources IS 'Fontes de dados para busca de produtos (1688, Alibaba, etc.)';
COMMENT ON TABLE suppliers IS 'Informações dos fornecedores de cada fonte';
COMMENT ON TABLE products IS 'Produtos normalizados de todas as fontes com deduplicação';
COMMENT ON TABLE product_images IS 'Imagens dos produtos';
COMMENT ON TABLE collections IS 'Coleções pessoais dos usuários';
COMMENT ON TABLE collection_items IS 'Produtos salvos nas coleções';
COMMENT ON TABLE orders IS 'Pedidos de cotação dos usuários';
COMMENT ON TABLE order_items IS 'Itens dos pedidos';
COMMENT ON TABLE search_history IS 'Histórico de buscas para analytics';

COMMENT ON COLUMN products.hash_dedupe IS 'Hash MD5 para deduplicação baseado em canonical_url';
COMMENT ON COLUMN products.search_metadata IS 'Metadados da busca (query, relevância, etc.)';
COMMENT ON COLUMN suppliers.contact_info IS 'Informações de contato em formato JSON';
COMMENT ON COLUMN orders.supplier_contact IS 'Dados de contato dos fornecedores do pedido';