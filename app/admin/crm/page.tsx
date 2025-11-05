
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase-client';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  CSS,
} from '@dnd-kit/utilities';

interface Deal {
  id: string;
  title: string;
  client_id: string;
  client_name: string;
  client_email: string;
  client_company: string;
  owner: string;
  value: number;
  probability: number;
  expected_close_date: string;
  description: string;
  next_action: string;
  next_action_date: string;
  source: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  stage_id: string;
}

interface Stage {
  id: string;
  title: string;
  color: string;
  deals: Deal[];
}

interface Client {
  id: string;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  created_at: string;
}

const consultants = [
  'Ana Costa',
  'Pedro Silva',
  'Mariana Lima',
  'Carlos Santos',
  'Julia Ferreira',
  'Roberto Oliveira'
];

const initialStages: Stage[] = [
  {
    id: 'lead',
    title: 'Lead',
    color: 'bg-gray-100 border-gray-200',
    deals: []
  },
  {
    id: 'qualified',
    title: 'Qualificado',
    color: 'bg-blue-100 border-blue-200',
    deals: []
  },
  {
    id: 'proposal',
    title: 'Proposta',
    color: 'bg-yellow-100 border-yellow-200',
    deals: []
  },
  {
    id: 'negotiation',
    title: 'Negociação',
    color: 'bg-orange-100 border-orange-200',
    deals: []
  },
  {
    id: 'closed_won',
    title: 'Fechado - Ganho',
    color: 'bg-green-100 border-green-200',
    deals: []
  },
  {
    id: 'closed_lost',
    title: 'Fechado - Perdido',
    color: 'bg-red-100 border-red-200',
    deals: []
  }
];

interface SortableDealCardProps {
  deal: Deal;
  onEdit: (deal: Deal) => void;
  isDragging?: boolean;
}

function SortableDealCard({ deal, onEdit, isDragging }: SortableDealCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: deal.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getDaysUntilClose = (date: string) => {
    const today = new Date();
    const closeDate = new Date(date);
    const diffTime = closeDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntilClose = getDaysUntilClose(deal.expected_close_date);
  const isOverdue = daysUntilClose < 0;
  const isDueSoon = daysUntilClose <= 7 && daysUntilClose >= 0;

  const handleCardClick = (e: React.MouseEvent) => {
    if (!isDragging) {
      e.stopPropagation();
      onEdit(deal);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={`bg-white rounded-lg p-4 mb-3 shadow-sm border border-gray-200 hover:shadow-md transition-all cursor-pointer select-none ${
        isDragging ? 'shadow-lg rotate-2 scale-105' : ''
      }`}
    >
      {/* Drag Handle */}
      <div
        {...listeners}
        className="flex items-center justify-between mb-3 cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center space-x-2">
          <i className="ri-drag-move-line text-gray-400"></i>
          <span className="text-xs text-gray-500">Arrastar</span>
        </div>
        <button
          onClick={handleCardClick}
          className="text-xs text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-2 py-1 rounded"
        >
          <i className="ri-eye-line mr-1"></i>
          Ver detalhes
        </button>
      </div>

      {/* Conteúdo do Card */}
      <div onClick={handleCardClick}>
        {/* Cabeçalho */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">
              {deal.title}
            </h4>
            <p className="text-xs text-gray-600">{deal.client_company || deal.client_name}</p>
            <p className="text-xs text-gray-500">{deal.client_email}</p>
          </div>
        </div>

        {/* Valor e Probabilidade */}
        <div className="flex items-center justify-between mb-3">
          <div className="text-lg font-bold text-green-600">
            ${deal.value.toLocaleString()}
          </div>
          <div className="flex items-center space-x-2">
            <div
              className={`w-2 h-2 rounded-full ${
                deal.probability >= 75 ? 'bg-green-500' :
                  deal.probability >= 50 ? 'bg-yellow-500' :
                    deal.probability >= 25 ? 'bg-orange-500' : 'bg-red-500'
              }`}
            ></div>
            <span className="text-xs text-gray-600">{deal.probability}%</span>
          </div>
        </div>

        {/* Owner */}
        <div className="flex items-center mb-3">
          <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
            {deal.owner.split(' ').map(n => n[0]).join('')}
          </div>
          <span className="text-xs text-gray-600 ml-2">{deal.owner}</span>
        </div>

        {/* Tags */}
        {deal.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {deal.tags.slice(0, 2).map((tag, i) => (
              <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                {tag}
              </span>
            ))}
            {deal.tags.length > 2 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-full">
                +{deal.tags.length - 2}
              </span>
            )}
          </div>
        )}

        {/* Próxima Ação */}
        <div className="mb-3">
          <p className="text-xs text-gray-600 mb-1">Próxima ação:</p>
          <p className="text-xs font-medium text-gray-900">{deal.next_action}</p>
          <p className="text-xs text-gray-500">{new Date(deal.next_action_date).toLocaleDateString('pt-BR')}</p>
        </div>

        {/* Data de Fechamento */}
        <div className="flex items-center justify-between">
          <div
            className={`text-xs px-2 py-1 rounded-full ${
              isOverdue
                ? 'bg-red-100 text-red-800'
                : isDueSoon
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-gray-100 text-gray-700'
            }`}
          >
            {isOverdue
              ? `${Math.abs(daysUntilClose)} dias atrasado`
              : daysUntilClose === 0
                ? 'Fecha hoje'
                : `${daysUntilClose} dias`
            }
          </div>
          <span className="text-xs text-gray-500">{deal.source}</span>
        </div>
      </div>
    </div>
  );
}

interface DroppableStageProps {
  stage: Stage;
  onDealEdit: (deal: Deal) => void;
  activeId?: string | null;
}

function DroppableStage({ stage, onDealEdit, activeId }: DroppableStageProps) {
  return (
    <div className="flex flex-col">
      {/* Cabeçalho da Stage */}
      <div className={`rounded-lg p-3 mb-4 ${stage.color}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 text-sm">
            {stage.title}
          </h3>
          <span className="bg-white text-gray-700 text-xs px-2 py-1 rounded-full font-medium">
            {stage.deals.length}
          </span>
        </div>
        <div className="text-xs text-gray-600 mt-2">
          ${stage.deals.reduce((sum, deal) => sum + deal.value, 0).toLocaleString()}
        </div>
      </div>

      {/* Lista de Negócios */}
      <SortableContext items={stage.deals.map(deal => deal.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 min-h-[200px] space-y-0" id={stage.id}>
          {stage.deals.length === 0 ? (
            <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
              <i className="ri-inbox-line text-2xl mb-2"></i>
              <p className="text-sm">Arraste negócios aqui</p>
            </div>
          ) : (
            stage.deals.map((deal) => (
              <SortableDealCard
                key={deal.id}
                deal={deal}
                onEdit={onDealEdit}
                isDragging={activeId === deal.id}
              />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  );
}

interface CRMPipelineProps {
  onDealEdit: (deal: Deal) => void;
  deals: Deal[];
  onStageChange: (dealId: string, newStageId: string) => void;
  clients: Client[];
  proposalLoading: boolean;
  setProposalLoading: (loading: boolean) => void;
  setShowNewDealModal: (show: boolean) => void;
}

function CRMPipeline({ onDealEdit, deals, onStageChange, clients, proposalLoading, setProposalLoading, setShowNewDealModal }: CRMPipelineProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const overStage = initialStages.find(stage => stage.id === overId);
    if (overStage) {
      setIsLoading(true);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) {
      setIsLoading(false);
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    const targetStage = initialStages.find(stage =>
      stage.id === overId || stage.deals.some(deal => deal.id === overId)
    );

    if (!targetStage) {
      setIsLoading(false);
      return;
    }

    const targetStageId = targetStage.id;

    setTimeout(() => {
      onStageChange(activeId, targetStageId);
      setIsLoading(false);
    }, 300);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <div className="flex-shrink-0 p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">CRM - Pipeline de Vendas</h1>
            <p className="text-gray-600 mt-1">
              Gerencie negócios baseados nos {clients?.length || 0} clientes cadastrados
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                setProposalLoading(true);
                setTimeout(() => {
                  alert('Proposta modelo gerada com sucesso!');
                  setProposalLoading(false);
                }, 2000);
              }}
              disabled={proposalLoading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium whitespace-nowrap disabled:opacity-50 flex items-center"
            >
              {proposalLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Gerando...
                </>
              ) : (
                <>
                  <i className="ri-file-text-line mr-2"></i>
                  Gerar Proposta
                </>
              )}
            </button>
            <button
              onClick={() => setShowNewDealModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
            >
              <i className="ri-add-line mr-2"></i>
              Novo Negócio
            </button>
          </div>
        </div>

        {/* Informação sobre clientes */}
        {(!clients || clients.length === 0) && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center">
              <i className="ri-information-line text-yellow-600 mr-3"></i>
              <div>
                <h3 className="text-yellow-800 font-medium">Nenhum cliente cadastrado</h3>
                <p className="text-yellow-700 text-sm mt-1">
                  Cadastre clientes primeiro para que apareçam automaticamente no CRM.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Métricas do Pipeline */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">
              {deals?.length || 0}
            </div>
            <div className="text-sm text-gray-600">Total de Negócios</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-green-600">
              ${(deals || []).reduce((total, deal) => total + deal.value, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Valor Total</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-blue-600">
              ${(deals || []).reduce((total, deal) => {
                return total + (deal.value * deal.probability / 100);
              }, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Valor Ponderado</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-purple-600">
              {(deals || []).filter(deal => deal.stage_id === 'closed_won').length}
            </div>
            <div className="text-sm text-gray-600">Fechados</div>
          </div>
        </div>
      </div>

      {/* Pipeline Kanban - Área com scroll */}
      <div className="flex-1 min-h-0 px-6 pb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
          <div className="flex-1 min-h-0 p-6">
            <div className="h-full overflow-x-auto overflow-y-hidden">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
              >
                <div className="flex gap-6 h-full" style={{ minWidth: '1280px' }}>
                  {initialStages.map(stage => {
                    const stageDeals = (deals || []).filter(deal => deal.stage_id === stage.id);
                    return (
                      <div key={stage.id} className="flex-shrink-0 w-80 flex flex-col h-full">
                        {/* Cabeçalho da Stage */}
                        <div className={`rounded-lg p-3 mb-4 ${stage.color} flex-shrink-0`}>
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900 text-sm">
                              {stage.title}
                            </h3>
                            <span className="bg-white text-gray-700 text-xs px-2 py-1 rounded-full font-medium">
                              {stageDeals.length}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600 mt-2">
                            ${stageDeals.reduce((sum, deal) => sum + deal.value, 0).toLocaleString()}
                          </div>
                        </div>

                        {/* Lista de Negócios - Com scroll vertical */}
                        <SortableContext items={stageDeals.map(deal => deal.id)} strategy={verticalListSortingStrategy}>
                          <div className="flex-1 min-h-0 overflow-y-auto" id={stage.id}>
                            {stageDeals.length === 0 ? (
                              <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg h-32 flex flex-col items-center justify-center">
                                <i className="ri-inbox-line text-2xl mb-2"></i>
                                <p className="text-sm">Arraste negócios aqui</p>
                              </div>
                            ) : (
                              <div className="space-y-3 pr-2">
                                {stageDeals.map((deal) => (
                                  <SortableDealCard
                                    key={deal.id}
                                    deal={deal}
                                    onEdit={onDealEdit}
                                    isDragging={activeId === deal.id}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        </SortableContext>
                      </div>
                    );
                  })}
                </div>
              </DndContext>
            </div>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-20 flex items-center justify-center z-40">
          <div className="bg-white rounded-lg p-4 shadow-lg flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-gray-700">Movendo negócio...</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CRMPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showNewDealModal, setShowNewDealModal] = useState(false);
  const [proposalLoading, setProposalLoading] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [loading, setLoading] = useState(true);
  const [newDeal, setNewDeal] = useState<Partial<Deal>>({
    title: '',
    client_id: '',
    owner: consultants[0],
    value: 0,
    probability: 50,
    expected_close_date: '',
    description: '',
    next_action: '',
    next_action_date: '',
    source: 'Website',
    tags: [],
    stage_id: 'lead'
  });

  // Carregar clientes do Supabase
  const loadClients = async () => {
    let cancel = false;
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro no Supabase:', error);
        if (!cancel) return [];
      }
      
      if (!cancel) return data || [];
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      if (!cancel) return [];
    }
    return [];
  };

  // Carregar deals baseados nos clientes reais
  const loadDeals = async () => {
    let cancel = false;
    try {
      setLoading(true);
      
      // Carregar clientes primeiro
      const clientsData = await loadClients();
      if (!cancel) {
        setClients(clientsData || []);
        
        if (!clientsData || clientsData.length === 0) {
          setDeals([]);
          return;
        }
        
        // Criar deals mock baseados nos clientes reais
        const mockDeals: Deal[] = clientsData.slice(0, 8).map((client, index) => {
          const stages = ['lead', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost'];
          const sources = ['Website', 'Indicação', 'LinkedIn', 'Cold Call', 'Evento', 'Parceiro'];
          const titles = [
            'Importação Smartphones Premium',
            'Notebooks Corporativos', 
            'Equipamentos Médicos',
            'Componentes Eletrônicos',
            'Máquinas Industriais',
            'Produtos Químicos',
            'Cosméticos Importados',
            'Peças Automotivas'
          ];
          
          return {
            id: `deal_${client.id}`,
            title: titles[index] || 'Projeto de Importação',
            client_id: client.id,
            client_name: client.name || client.email.split('@')[0],
            client_email: client.email,
            client_company: client.company || `${client.name || client.email.split('@')[0]} Ltda`,
            owner: consultants[index % consultants.length],
            value: Math.floor(Math.random() * 500000) + 50000,
            probability: Math.floor(Math.random() * 100),
            expected_close_date: new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            description: `Projeto de importação para ${client.company || client.name || client.email.split('@')[0]}`,
            next_action: 'Enviar proposta comercial',
            next_action_date: new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            source: sources[index % sources.length],
            tags: ['importação', 'b2b', 'comércio exterior'],
            created_at: client.created_at,
            updated_at: new Date().toISOString(),
            stage_id: stages[index % stages.length]
          };
        });

        if (!cancel) setDeals(mockDeals);
      }
    } catch (error) {
      console.error('Erro ao carregar deals:', error);
      if (!cancel) {
        setClients([]);
        setDeals([]);
      }
    } finally {
      if (!cancel) setLoading(false);
    }
  };

  useEffect(() => {
    let cancel = false;
    loadDeals();
    return () => { cancel = true; };
  }, []);

  const handleDealEdit = (deal: Deal) => {
    setSelectedDeal(deal);
    setShowModal(true);
  };

  const handleCloseDealModal = () => {
    setShowModal(false);
    setSelectedDeal(null);
    setEditingDeal(null);
  };

  const handleStageChange = (dealId: string, newStageId: string) => {
    setDeals(prevDeals => 
      prevDeals.map(deal => 
        deal.id === dealId 
          ? { ...deal, stage_id: newStageId, updated_at: new Date().toISOString() }
          : deal
      )
    );
  };

  const handleGenerateProposal = async () => {
    if (!selectedDeal) return;

    setProposalLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert(`Proposta gerada com sucesso para ${selectedDeal.client_name}! O documento será enviado por email.`);
    } catch (error) {
      console.error('Erro ao gerar proposta:', error);
      alert('Erro ao gerar proposta. Tente novamente.');
    } finally {
      setProposalLoading(false);
    }
  };

  const handleEditDeal = () => {
    if (selectedDeal) {
      setEditingDeal({ ...selectedDeal });
    }
  };

  const handleSaveDeal = () => {
    if (editingDeal) {
      setDeals(prevDeals =>
        prevDeals.map(deal =>
          deal.id === editingDeal.id ? { ...editingDeal, updated_at: new Date().toISOString() } : deal
        )
      );
      alert('Negócio atualizado com sucesso!');
      setEditingDeal(null);
      setShowModal(false);
    }
  };

  const handleCreateNewDeal = () => {
    if (!newDeal.title || !newDeal.client_id || !newDeal.value) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const client = clients.find(c => c.id === newDeal.client_id);
    if (!client) {
      alert('Cliente não encontrado.');
      return;
    }

    const dealToCreate: Deal = {
      id: `deal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: newDeal.title!,
      client_id: client.id,
      client_name: client.name || client.email.split('@')[0],
      client_email: client.email,
      client_company: client.company || `${client.name || client.email.split('@')[0]} Ltda`,
      owner: newDeal.owner || consultants[0],
      value: newDeal.value || 0,
      probability: newDeal.probability || 50,
      expected_close_date: newDeal.expected_close_date!,
      description: newDeal.description || '',
      next_action: newDeal.next_action || 'Primeira reunião',
      next_action_date: newDeal.next_action_date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      source: newDeal.source || 'Website',
      tags: newDeal.tags || ['importação'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      stage_id: newDeal.stage_id || 'lead'
    };

    setDeals(prevDeals => [...prevDeals, dealToCreate]);
    
    // Reset form
    setNewDeal({
      title: '',
      client_id: '',
      owner: consultants[0],
      value: 0,
      probability: 50,
      expected_close_date: '',
      description: '',
      next_action: '',
      next_action_date: '',
      source: 'Website',
      tags: [],
      stage_id: 'lead'
    });
    
    setShowNewDealModal(false);
    alert('Novo negócio criado com sucesso!');
  };

  const handleCloseNewDealModal = () => {
    setShowNewDealModal(false);
    setNewDeal({
      title: '',
      client_id: '',
      owner: consultants[0],
      value: 0,
      probability: 50,
      expected_close_date: '',
      description: '',
      next_action: '',
      next_action_date: '',
      source: 'Website',
      tags: [],
      stage_id: 'lead'
    });
  };

  const handleDeleteDeal = (dealId: string) => {
    if (confirm('Tem certeza que deseja excluir este negócio?')) {
      setDeals(prevDeals => prevDeals.filter(deal => deal.id !== dealId));
      setShowModal(false);
      alert('Negócio excluído com sucesso!');
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="text-gray-700">Carregando CRM...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* CRM Pipeline */}
      <CRMPipeline 
        onDealEdit={handleDealEdit} 
        deals={deals}
        onStageChange={handleStageChange}
        clients={clients}
        proposalLoading={proposalLoading}
        setProposalLoading={setProposalLoading}
        setShowNewDealModal={setShowNewDealModal}
      />

      {/* Deal Modal */}
      {showModal && selectedDeal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                {editingDeal ? 'Editar Negócio' : selectedDeal.title}
              </h2>
              <button
                onClick={handleCloseDealModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="p-6 space-y-4">
              {editingDeal ? (
                // Modo de edição
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Título *</label>
                      <input
                        type="text"
                        value={editingDeal.title}
                        onChange={(e) => setEditingDeal({ ...editingDeal, title: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Cliente *</label>
                      <select
                        value={editingDeal.client_id}
                        onChange={(e) => {
                          const client = clients.find(c => c.id === e.target.value);
                          if (client) {
                            setEditingDeal({ 
                              ...editingDeal, 
                              client_id: client.id,
                              client_name: client.name || client.email.split('@')[0],
                              client_email: client.email,
                              client_company: client.company || ''
                            });
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                      >
                        {clients.map(client => (
                          <option key={client.id} value={client.id}>
                            {client.company || client.name || client.email}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Responsável</label>
                      <select
                        value={editingDeal.owner}
                        onChange={(e) => setEditingDeal({ ...editingDeal, owner: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                      >
                        {consultants.map(consultant => (
                          <option key={consultant} value={consultant}>{consultant}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Valor (USD) *</label>
                      <input
                        type="number"
                        value={editingDeal.value}
                        onChange={(e) => setEditingDeal({ ...editingDeal, value: Number(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Probabilidade (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={editingDeal.probability}
                        onChange={(e) => setEditingDeal({ ...editingDeal, probability: Number(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Data Esperada de Fechamento</label>
                      <input
                        type="date"
                        value={editingDeal.expected_close_date}
                        onChange={(e) => setEditingDeal({ ...editingDeal, expected_close_date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
                    <textarea
                      value={editingDeal.description}
                      onChange={(e) => setEditingDeal({ ...editingDeal, description: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Próxima Ação</label>
                      <input
                        type="text"
                        value={editingDeal.next_action}
                        onChange={(e) => setEditingDeal({ ...editingDeal, next_action: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Data da Próxima Ação</label>
                      <input
                        type="date"
                        value={editingDeal.next_action_date}
                        onChange={(e) => setEditingDeal({ ...editingDeal, next_action_date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Fonte</label>
                      <select
                        value={editingDeal.source}
                        onChange={(e) => setEditingDeal({ ...editingDeal, source: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                      >
                        <option value="Website">Website</option>
                        <option value="Indicação">Indicação</option>
                        <option value="LinkedIn">LinkedIn</option>
                        <option value="Cold Call">Cold Call</option>
                        <option value="Evento">Evento</option>
                        <option value="Parceiro">Parceiro</option>
                        <option value="Marketing">Marketing</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Estágio</label>
                      <select
                        value={editingDeal.stage_id}
                        onChange={(e) => setEditingDeal({ ...editingDeal, stage_id: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                      >
                        {initialStages.map(stage => (
                          <option key={stage.id} value={stage.id}>{stage.title}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              ) : (
                // Modo de visualização
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Cliente</label>
                      <p className="text-gray-900">{selectedDeal.client_company || selectedDeal.client_name}</p>
                      <p className="text-sm text-gray-600">{selectedDeal.client_email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Responsável</label>
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                          {selectedDeal.owner.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="text-gray-900">{selectedDeal.owner}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Valor (USD)</label>
                      <p className="text-2xl font-bold text-green-600">${selectedDeal.value.toLocaleString()}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Probabilidade</label>
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              selectedDeal.probability >= 75 ? 'bg-green-500' :
                                selectedDeal.probability >= 50 ? 'bg-yellow-500' :
                                  selectedDeal.probability >= 25 ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${selectedDeal.probability}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-900">{selectedDeal.probability}%</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
                    <p className="text-gray-900">{selectedDeal.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Próxima Ação</label>
                      <p className="text-gray-900">{selectedDeal.next_action}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Data da Próxima Ação</label>
                      <p className="text-gray-900">{new Date(selectedDeal.next_action_date).toLocaleDateString('pt-BR')}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                    <div className="flex flex-wrap gap-2">
                      {selectedDeal.tags.map((tag, i) => (
                        <span key={i} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
              <div className="text-sm text-gray-600">
                {editingDeal ? 'Editando negócio' : `Criado em: ${new Date(selectedDeal.created_at).toLocaleDateString('pt-BR')}`}
              </div>

              <div className="flex items-center space-x-3">
                {editingDeal ? (
                  <>
                    <button
                      onClick={() => setEditingDeal(null)}
                      className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSaveDeal}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                    >
                      <i className="ri-save-line mr-2"></i>
                      Salvar
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleDeleteDeal(selectedDeal.id)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap"
                    >
                      <i className="ri-delete-bin-line mr-2"></i>
                      Excluir
                    </button>
                    <button
                      onClick={handleCloseDealModal}
                      className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
                    >
                      Fechar
                    </button>
                    <button
                      onClick={handleGenerateProposal}
                      disabled={proposalLoading}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap disabled:opacity-50 flex items-center"
                    >
                      {proposalLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Gerando...
                        </>
                      ) : (
                        <>
                          <i className="ri-file-text-line mr-2"></i>
                          Gerar Proposta
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleEditDeal}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                    >
                      <i className="ri-edit-line mr-2"></i>
                      Editar
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Deal Modal */}
      {showNewDealModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Criar Novo Negócio</h2>
              <button
                onClick={handleCloseNewDealModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Título *</label>
                  <input
                    type="text"
                    value={newDeal.title}
                    onChange={(e) => setNewDeal({ ...newDeal, title: e.target.value })}
                    placeholder="Ex: Importação de Smartphones"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cliente *</label>
                  <select
                    value={newDeal.client_id}
                    onChange={(e) => setNewDeal({ ...newDeal, client_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                  >
                    <option value="">Selecione um cliente</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.company || client.name || client.email}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Responsável</label>
                  <select
                    value={newDeal.owner}
                    onChange={(e) => setNewDeal({ ...newDeal, owner: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                  >
                    {consultants.map(consultant => (
                      <option key={consultant} value={consultant}>{consultant}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Valor (USD) *</label>
                  <input
                    type="number"
                    value={newDeal.value}
                    onChange={(e) => setNewDeal({ ...newDeal, value: Number(e.target.value) })}
                    placeholder="50000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Probabilidade (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newDeal.probability}
                    onChange={(e) => setNewDeal({ ...newDeal, probability: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Data Esperada de Fechamento</label>
                  <input
                    type="date"
                    value={newDeal.expected_close_date}
                    onChange={(e) => setNewDeal({ ...newDeal, expected_close_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
                <textarea
                  value={newDeal.description}
                  onChange={(e) => setNewDeal({ ...newDeal, description: e.target.value })}
                  rows={3}
                  placeholder="Descreva os detalhes do negócio..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Próxima Ação</label>
                  <input
                    type="text"
                    value={newDeal.next_action}
                    onChange={(e) => setNewDeal({ ...newDeal, next_action: e.target.value })}
                    placeholder="Ex: Primeira reunião"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Data da Próxima Ação</label>
                  <input
                    type="date"
                    value={newDeal.next_action_date}
                    onChange={(e) => setNewDeal({ ...newDeal, next_action_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Fonte</label>
                  <select
                    value={newDeal.source}
                    onChange={(e) => setNewDeal({ ...newDeal, source: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                  >
                    <option value="Website">Website</option>
                    <option value="Indicação">Indicação</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Cold Call">Cold Call</option>
                    <option value="Evento">Evento</option>
                    <option value="Parceiro">Parceiro</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estágio Inicial</label>
                  <select
                    value={newDeal.stage_id}
                    onChange={(e) => setNewDeal({ ...newDeal, stage_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                  >
                    {initialStages.map(stage => (
                      <option key={stage.id} value={stage.id}>{stage.title}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
              <div className="text-sm text-gray-600">
                Campos marcados com * são obrigatórios
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={handleCloseNewDealModal}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreateNewDeal}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  <i className="ri-add-line mr-2"></i>
                  Criar Negócio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
