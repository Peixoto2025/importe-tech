-- Migração para tabela de tracking de embarques
-- Executar no Supabase Dashboard > SQL Editor

-- Criar tabela logistics_shipments
CREATE TABLE IF NOT EXISTS logistics_shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL DEFAULT 'shipsgo',
  code text NOT NULL,
  by text NOT NULL CHECK (by IN ('container','bl')),
  request_id text,
  last_status text,
  last_update timestamptz,
  payload jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Criar índice para busca por código
CREATE INDEX IF NOT EXISTS idx_logistics_shipments_code ON logistics_shipments(code);

-- Criar índice composto para upsert
CREATE UNIQUE INDEX IF NOT EXISTS idx_logistics_shipments_unique ON logistics_shipments(provider, code, by);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_logistics_shipments_updated_at 
    BEFORE UPDATE ON logistics_shipments 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Habilitar RLS
ALTER TABLE logistics_shipments ENABLE ROW LEVEL SECURITY;

-- Política RLS para usuários autenticados
CREATE POLICY "Users can manage their own shipments" ON logistics_shipments
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Comentários para documentação
COMMENT ON TABLE logistics_shipments IS 'Tabela para armazenar dados de tracking de embarques';
COMMENT ON COLUMN logistics_shipments.provider IS 'Provedor de logística (shipsgo, etc)';
COMMENT ON COLUMN logistics_shipments.code IS 'Código do container ou BL';
COMMENT ON COLUMN logistics_shipments.by IS 'Tipo de busca: container ou bl';
COMMENT ON COLUMN logistics_shipments.request_id IS 'ID da requisição no provedor';
COMMENT ON COLUMN logistics_shipments.last_status IS 'Último status conhecido';
COMMENT ON COLUMN logistics_shipments.payload IS 'Dados completos da resposta da API';