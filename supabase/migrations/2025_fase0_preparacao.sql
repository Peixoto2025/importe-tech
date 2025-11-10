-- Fase 0 - SQL Unificado para preparação
-- Execute este arquivo no SQL Editor do Supabase

-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de administradores
CREATE TABLE IF NOT EXISTS user_admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) DEFAULT 'admin',
  permissions JSONB DEFAULT '',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Tabela de metadados de documentos
CREATE TABLE IF NOT EXISTS documents_meta (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  file_size INTEGER NOT NULL,
  storage_path VARCHAR(500) NOT NULL,
  extracted_data JSONB,
  processing_status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de solicitações RFQ
CREATE TABLE IF NOT EXISTS rfq_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  product_specifications JSONB,
  quantity INTEGER,
  target_price DECIMAL(10,2),
  currency VARCHAR(3) DEFAULT 'USD',
  delivery_date DATE,
  status VARCHAR(50) DEFAULT 'draft',
  suppliers_contacted INTEGER DEFAULT 0,
  responses_received INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de solicitações de sourcing
CREATE TABLE IF NOT EXISTS sourcing_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  budget_min DECIMAL(10,2),
  budget_max DECIMAL(10,2),
  currency VARCHAR(3) DEFAULT 'USD',
  deadline DATE,
  priority VARCHAR(20) DEFAULT 'medium',
  status VARCHAR(50) DEFAULT 'open',
  assigned_to UUID REFERENCES auth.users(id),
  requirements JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de notificações do sistema
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  target_users UUID[],
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Tabela de notificações por usuário
CREATE TABLE IF NOT EXISTS user_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_id UUID REFERENCES notifications(id) ON DELETE CASCADE,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, notification_id)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_user_admins_user_id ON user_admins(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_meta_user_id ON documents_meta(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_meta_status ON documents_meta(processing_status);
CREATE INDEX IF NOT EXISTS idx_rfq_requests_user_id ON rfq_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_rfq_requests_status ON rfq_requests(status);
CREATE INDEX IF NOT EXISTS idx_sourcing_requests_user_id ON sourcing_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_sourcing_requests_status ON sourcing_requests(status);
CREATE INDEX IF NOT EXISTS idx_sourcing_requests_assigned ON sourcing_requests(assigned_to);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user_id ON user_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_read ON user_notifications(read_at);

-- Habilitar RLS
ALTER TABLE user_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE rfq_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE sourcing_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notifications ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para user_admins
CREATE POLICY IF NOT EXISTS "Admins can view all admin users" ON user_admins
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM user_admins WHERE user_id = auth.uid())
  );

CREATE POLICY IF NOT EXISTS "Super admins can manage admin users" ON user_admins
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_admins 
      WHERE user_id = auth.uid() 
      AND (permissions->>'super_admin')::boolean = true
    )
  );

-- Políticas RLS para documents_meta
CREATE POLICY IF NOT EXISTS "Users can view own documents" ON documents_meta
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert own documents" ON documents_meta
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update own documents" ON documents_meta
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Admins can view all documents" ON documents_meta
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM user_admins WHERE user_id = auth.uid())
  );

-- Políticas RLS para rfq_requests
CREATE POLICY IF NOT EXISTS "Users can view own RFQ requests" ON rfq_requests
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert own RFQ requests" ON rfq_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update own RFQ requests" ON rfq_requests
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Admins can view all RFQ requests" ON rfq_requests
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM user_admins WHERE user_id = auth.uid())
  );

-- Políticas RLS para sourcing_requests
CREATE POLICY IF NOT EXISTS "Users can view own sourcing requests" ON sourcing_requests
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert own sourcing requests" ON sourcing_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update own sourcing requests" ON sourcing_requests
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Assigned users can view sourcing requests" ON sourcing_requests
  FOR SELECT USING (auth.uid() = assigned_to);

CREATE POLICY IF NOT EXISTS "Admins can view all sourcing requests" ON sourcing_requests
  FOR ALL USING (
    EXISTS (SELECT 1 FROM user_admins WHERE user_id = auth.uid())
  );

-- Políticas RLS para notifications
CREATE POLICY IF NOT EXISTS "Users can view targeted notifications" ON notifications
  FOR SELECT USING (
    auth.uid() = ANY(target_users) OR 
    target_users IS NULL OR
    EXISTS (SELECT 1 FROM user_admins WHERE user_id = auth.uid())
  );

CREATE POLICY IF NOT EXISTS "Admins can manage notifications" ON notifications
  FOR ALL USING (
    EXISTS (SELECT 1 FROM user_admins WHERE user_id = auth.uid())
  );

-- Políticas RLS para user_notifications
CREATE POLICY IF NOT EXISTS "Users can view own notifications" ON user_notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update own notifications" ON user_notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "System can insert user notifications" ON user_notifications
  FOR INSERT WITH CHECK (true);

-- Triggers para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_admins_updated_at BEFORE UPDATE ON user_admins
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_meta_updated_at BEFORE UPDATE ON documents_meta
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rfq_requests_updated_at BEFORE UPDATE ON rfq_requests
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sourcing_requests_updated_at BEFORE UPDATE ON sourcing_requests
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Habilitar Realtime para as tabelas necessárias
ALTER PUBLICATION supabase_realtime ADD TABLE sourcing_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE user_notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE rfq_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- Comentários para documentação
COMMENT ON TABLE user_admins IS 'Tabela de usuários administradores do sistema';
COMMENT ON TABLE documents_meta IS 'Metadados dos documentos enviados pelos usuários';
COMMENT ON TABLE rfq_requests IS 'Solicitações de cotação (Request for Quote)';
COMMENT ON TABLE sourcing_requests IS 'Solicitações de sourcing/fornecimento';
COMMENT ON TABLE notifications IS 'Notificações do sistema';
COMMENT ON TABLE user_notifications IS 'Notificações específicas por usuário';