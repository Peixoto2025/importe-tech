-- Migração para Sistema de Chat Unificado
-- Data: 2024-01-15
-- Descrição: Criação das tabelas para chat unificado (cliente, consultores, IA)

-- Tabela de conversas de chat
CREATE TABLE IF NOT EXISTS chat_conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('client', 'consultor', 'ia')),
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'closed')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  closed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de mensagens de chat
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL, -- Pode ser UUID do usuário ou 'ia-assistant'
  sender_type TEXT NOT NULL CHECK (sender_type IN ('client', 'consultor', 'admin', 'ia', 'system')),
  message TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'file', 'system')),
  file_url TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de metadados de documentos para chat
CREATE TABLE IF NOT EXISTS documents_meta (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID REFERENCES chat_conversations(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_chat_conversations_client_id ON chat_conversations(client_id);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_user_id ON chat_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_type ON chat_conversations(type);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_status ON chat_conversations(status);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_updated_at ON chat_conversations(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation_id ON chat_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_sender_id ON chat_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_chat_messages_read_at ON chat_messages(read_at);

CREATE INDEX IF NOT EXISTS idx_documents_meta_conversation_id ON documents_meta(conversation_id);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_chat_conversations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_chat_conversations_updated_at
  BEFORE UPDATE ON chat_conversations
  FOR EACH ROW
  EXECUTE FUNCTION update_chat_conversations_updated_at();

-- RLS (Row Level Security)
ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents_meta ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para chat_conversations
CREATE POLICY "Users can view their own conversations" ON chat_conversations
  FOR SELECT USING (
    auth.uid() = client_id OR 
    auth.uid() = user_id OR
    auth.uid() IN (
      SELECT id FROM profiles 
      WHERE role IN ('admin', 'consultor') AND id = auth.uid()
    )
  );

CREATE POLICY "Users can create conversations" ON chat_conversations
  FOR INSERT WITH CHECK (
    auth.uid() = client_id OR 
    auth.uid() = user_id
  );

CREATE POLICY "Admins can update conversations" ON chat_conversations
  FOR UPDATE USING (
    auth.uid() IN (
      SELECT id FROM profiles 
      WHERE role IN ('admin', 'consultor') AND id = auth.uid()
    ) OR
    auth.uid() = client_id OR 
    auth.uid() = user_id
  );

-- Políticas RLS para chat_messages
CREATE POLICY "Users can view messages from their conversations" ON chat_messages
  FOR SELECT USING (
    conversation_id IN (
      SELECT id FROM chat_conversations 
      WHERE client_id = auth.uid() OR 
            user_id = auth.uid() OR
            auth.uid() IN (
              SELECT id FROM profiles 
              WHERE role IN ('admin', 'consultor') AND id = auth.uid()
            )
    )
  );

CREATE POLICY "Users can send messages to their conversations" ON chat_messages
  FOR INSERT WITH CHECK (
    conversation_id IN (
      SELECT id FROM chat_conversations 
      WHERE client_id = auth.uid() OR 
            user_id = auth.uid() OR
            auth.uid() IN (
              SELECT id FROM profiles 
              WHERE role IN ('admin', 'consultor') AND id = auth.uid()
            )
    )
  );

CREATE POLICY "Users can update their own messages" ON chat_messages
  FOR UPDATE USING (
    sender_id::uuid = auth.uid() OR
    auth.uid() IN (
      SELECT id FROM profiles 
      WHERE role IN ('admin', 'consultor') AND id = auth.uid()
    )
  );

-- Políticas RLS para documents_meta
CREATE POLICY "Users can view documents from their conversations" ON documents_meta
  FOR SELECT USING (
    conversation_id IN (
      SELECT id FROM chat_conversations 
      WHERE client_id = auth.uid() OR 
            user_id = auth.uid() OR
            auth.uid() IN (
              SELECT id FROM profiles 
              WHERE role IN ('admin', 'consultor') AND id = auth.uid()
            )
    )
  );

CREATE POLICY "Users can upload documents to their conversations" ON documents_meta
  FOR INSERT WITH CHECK (
    conversation_id IN (
      SELECT id FROM chat_conversations 
      WHERE client_id = auth.uid() OR 
            user_id = auth.uid() OR
            auth.uid() IN (
              SELECT id FROM profiles 
              WHERE role IN ('admin', 'consultor') AND id = auth.uid()
            )
    )
  );

-- Comentários para documentação
COMMENT ON TABLE chat_conversations IS 'Conversas de chat unificado para clientes, consultores e IA';
COMMENT ON TABLE chat_messages IS 'Mensagens das conversas de chat';
COMMENT ON TABLE documents_meta IS 'Metadados de arquivos enviados no chat';

COMMENT ON COLUMN chat_conversations.type IS 'Tipo de conversa: client (suporte), consultor (consultoria), ia (assistente)';
COMMENT ON COLUMN chat_conversations.status IS 'Status: waiting (aguardando), active (ativo), closed (fechado)';
COMMENT ON COLUMN chat_conversations.priority IS 'Prioridade: low, normal, high, urgent';

COMMENT ON COLUMN chat_messages.sender_id IS 'ID do remetente (UUID) ou ia-assistant para IA';
COMMENT ON COLUMN chat_messages.sender_type IS 'Tipo do remetente: client, consultor, admin, ia, system';
COMMENT ON COLUMN chat_messages.message_type IS 'Tipo da mensagem: text, file, system';