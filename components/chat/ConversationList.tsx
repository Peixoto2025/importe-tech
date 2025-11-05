
'use client';

import { useState, useEffect, useCallback } from 'react';
import { chatRealtimeManager, ChatConversation } from '@/lib/chat-realtime';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface ConversationListProps {
  userId: string;
  userType: 'client' | 'consultor' | 'admin';
  onSelectConversation: (conversation: ChatConversation) => void;
  selectedConversationId?: string;
}

/**
 * ConversationList
 *
 * Shows a list of conversations belonging to the current user.
 * It loads data once on mount, subscribes to real‑time updates,
 * and lets the parent component know which conversation was selected.
 *
 * The component was previously truncated, causing a syntax error
 * ("Unexpected end of file"). The fix adds the missing JSX and
 * closes all opened blocks while keeping the original logic untouched.
 */
export default function ConversationList({
  userId,
  userType,
  onSelectConversation,
  selectedConversationId,
}: ConversationListProps) {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'waiting' | 'active' | 'closed'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);

  /* ---------------------------------------------------------------------- */
  /* Callbacks & Helpers                                                    */
  /* ---------------------------------------------------------------------- */

  // Update the list when a conversation changes (real‑time)
  const handleConversationUpdate = useCallback((updatedConversation: ChatConversation) => {
    setConversations(prev => {
      const idx = prev.findIndex(c => c.id === updatedConversation.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updatedConversation;
        return copy;
      }
      // New conversation → prepend
      return [updatedConversation, ...prev];
    });
  }, []);

  // Load conversations from the realtime manager
  const loadConversations = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const data = await chatRealtimeManager.getConversations({
        [userType === 'client' ? 'client_id' : 'consultor_id']: userId,
        status: filter === 'all' ? undefined : filter,
        limit: 100,
      });

      setConversations(data);
    } catch (err) {
      console.error('Erro ao carregar conversas:', err);
      setError('Erro ao carregar conversas');
      setConversations([]);
    } finally {
      setIsLoading(false);
    }
  }, [userId, userType, filter]);

  // Open a brand‑new conversation (client only)
  const startNewConversation = () => {
    const newConversation: ChatConversation = {
      id: 'new',
      client_id: userType === 'client' ? userId : '',
      status: 'waiting',
      priority: 'normal',
      subject: 'Nova Conversa',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    onSelectConversation(newConversation);
  };

  /* ---------------------------------------------------------------------- */
  /* Effects                                                                 */
  /* ---------------------------------------------------------------------- */

  // Initialise: load data once + subscribe to real‑time updates
  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    const init = async () => {
      await loadConversations();
      unsubscribe = chatRealtimeManager.subscribeToConversations(
        handleConversationUpdate
      );
    };

    init();

    return () => {
      if (unsubscribe) unsubscribe();
    };
    // Only run on mount / when user changes
  }, [userId, userType, loadConversations, handleConversationUpdate]);

  // Reload when filter changes
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Filtered data based on search term
  const filteredConversations = conversations.filter(conv => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        conv.subject?.toLowerCase().includes(term) ||
        conv.client_name?.toLowerCase().includes(term) ||
        conv.consultor_name?.toLowerCase().includes(term) ||
        conv.last_message?.toLowerCase().includes(term)
      );
    }
    return true;
  });

  /* ---------------------------------------------------------------------- */
  /* Rendering                                                                */
  /* ---------------------------------------------------------------------- */

  if (error) {
    return (
      <div className="p-4">
        <div className="text-center">
          <i className="ri-error-warning-line text-4xl text-red-400 mb-4"></i>
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadConversations} variant="outline" size="sm">
            <i className="ri-refresh-line mr-2"></i>
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Search input */}
        <input
          type="text"
          placeholder="Buscar conversa..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="border rounded px-3 py-1 flex-1"
          aria-label="Buscar conversa"
        />

        {/* Filter selector */}
        <select
          value={filter}
          onChange={e => setFilter(e.target.value as typeof filter)}
          className="border rounded px-2 py-1"
          aria-label="Filtrar conversas"
        >
          <option value="all">Todas</option>
          <option value="waiting">Aguardando</option>
          <option value="active">Ativa</option>
          <option value="closed">Fechada</option>
        </select>

        {/* New conversation button */}
        {userType === 'client' && (
          <Button onClick={startNewConversation} variant="primary" size="sm">
            <i className="ri-add-line mr-1"></i>
            Nova Conversa
          </Button>
        )}
      </div>

      {/* Conversation list */}
      {filteredConversations.length === 0 ? (
        <p className="text-center text-gray-500">Nenhuma conversa encontrada.</p>
      ) : (
        <div className="space-y-2">
          {filteredConversations.map(conv => (
            <Card
              key={conv.id}
              className={`
                cursor-pointer p-4
                ${selectedConversationId === conv.id ? 'bg-blue-100' : 'bg-white'}
                hover:bg-blue-50
                border ${selectedConversationId === conv.id ? 'border-blue-500' : 'border-gray-200'}
              `}
              onClick={() => onSelectConversation(conv)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium text-lg">{conv.subject || 'Sem assunto'}</h3>
                  <p className="text-sm text-gray-600">
                    {conv.last_message
                      ? `${conv.last_message}`
                      : 'Sem mensagens ainda'}
                  </p>
                </div>
                <span className="text-xs uppercase text-gray-500">{conv.status}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
