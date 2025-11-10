-- Migração para Sistema de Notificações em Tempo Real
-- Execute este arquivo no SQL Editor do Supabase

-- Tabela principal de notificações
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de notificações por usuário (fan-out)
CREATE TABLE IF NOT EXISTS user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID REFERENCES notifications(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  read_at TIMESTAMP WITH TIME ZONE NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(notification_id, user_id)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user_id ON user_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_read_at ON user_notifications(read_at);
CREATE INDEX IF NOT EXISTS idx_user_notifications_created_at ON user_notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user_read ON user_notifications(user_id, read_at);

-- Habilitar RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notifications ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para notifications
CREATE POLICY IF NOT EXISTS "Admins can view all notifications" ON notifications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'superadmin')
    )
  );

CREATE POLICY IF NOT EXISTS "Admins can create notifications" ON notifications
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'superadmin')
    )
  );

-- Políticas RLS para user_notifications
CREATE POLICY IF NOT EXISTS "Users can view own notifications" ON user_notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update own notifications" ON user_notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Admins can create user notifications" ON user_notifications
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'superadmin')
    )
  );

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_notifications_updated_at 
  BEFORE UPDATE ON notifications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Função para criar notificação com fan-out
CREATE OR REPLACE FUNCTION create_notification_with_fanout(
  p_type VARCHAR(50),
  p_title VARCHAR(255),
  p_body TEXT,
  p_metadata JSONB DEFAULT '{}',
  p_user_ids UUID[]
)
RETURNS UUID AS $$
DECLARE
  notification_id UUID;
  user_id UUID;
BEGIN
  -- Criar notificação principal
  INSERT INTO notifications (type, title, body, metadata, created_by)
  VALUES (p_type, p_title, p_body, p_metadata, auth.uid())
  RETURNING id INTO notification_id;
  
  -- Fan-out para usuários
  FOREACH user_id IN ARRAY p_user_ids
  LOOP
    INSERT INTO user_notifications (notification_id, user_id)
    VALUES (notification_id, user_id);
  END LOOP;
  
  RETURN notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para obter contagem de não lidas
CREATE OR REPLACE FUNCTION get_unread_count(p_user_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM user_notifications
    WHERE user_id = p_user_id AND read_at IS NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para marcar todas como lidas
CREATE OR REPLACE FUNCTION mark_all_as_read(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
  updated_count INTEGER;
BEGIN
  UPDATE user_notifications
  SET read_at = NOW()
  WHERE user_id = p_user_id AND read_at IS NULL;
  
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Habilitar realtime para user_notifications
ALTER PUBLICATION supabase_realtime ADD TABLE user_notifications;

-- Inserir dados de exemplo para teste
DO $$
DECLARE
  admin_user_id UUID;
  test_user_id UUID;
  notification_id UUID;
BEGIN
  -- Buscar um usuário admin (se existir)
  SELECT id INTO admin_user_id
  FROM profiles
  WHERE role IN ('admin', 'superadmin')
  LIMIT 1;
  
  -- Buscar um usuário comum (se existir)
  SELECT id INTO test_user_id
  FROM profiles
  WHERE role = 'user'
  LIMIT 1;
  
  -- Se encontrou usuários, criar notificações de exemplo
  IF admin_user_id IS NOT NULL AND test_user_id IS NOT NULL THEN
    -- Notificação de RFQ
    SELECT create_notification_with_fanout(
      'rfq',
      'Nova solicitação RFQ',
      'Uma nova solicitação de cotação foi criada e precisa de sua atenção.',
      '{"rfq_id": "RFQ-001", "priority": "high"}',
      ARRAY[test_user_id]
    ) INTO notification_id;
    
    -- Notificação de sistema
    SELECT create_notification_with_fanout(
      'system',
      'Sistema atualizado',
      'O sistema foi atualizado com novas funcionalidades.',
      '{"version": "2.1.0", "features": ["notifications", "realtime"]}',
      ARRAY[test_user_id]
    ) INTO notification_id;
    
    -- Notificação de documento
    SELECT create_notification_with_fanout(
      'document',
      'Novo documento recebido',
      'Um novo documento foi adicionado à sua conta.',
      '{"document_id": "DOC-001", "type": "invoice"}',
      ARRAY[test_user_id]
    ) INTO notification_id;
  END IF;
END $$;

-- Comentários para documentação
COMMENT ON TABLE notifications IS 'Tabela principal de notificações do sistema';
COMMENT ON TABLE user_notifications IS 'Tabela de fan-out para notificações por usuário';
COMMENT ON COLUMN notifications.type IS 'Tipo da notificação (rfq, system, document, etc.)';
COMMENT ON COLUMN notifications.metadata IS 'Dados adicionais em formato JSON';
COMMENT ON COLUMN user_notifications.read_at IS 'Timestamp de quando foi lida (NULL = não lida)';
COMMENT ON FUNCTION create_notification_with_fanout IS 'Cria notificação e distribui para usuários especificados';
COMMENT ON FUNCTION get_unread_count IS 'Retorna quantidade de notificações não lidas do usuário';
COMMENT ON FUNCTION mark_all_as_read IS 'Marca todas as notificações do usuário como lidas';