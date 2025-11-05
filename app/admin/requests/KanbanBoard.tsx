'use client';

import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface TeamMember {
  id: string;
  name: string;
  avatar: string;
}

interface Request {
  id: string;
  title: string;
  client: string;
  priority: 'alta' | 'media' | 'baixa' | 'urgente';
  dueDate: string;
  analyst: string;
  cost: number;
  description: string;
  status: 'nova' | 'em_pesquisa' | 'cotacao' | 'aprovacao' | 'concluida';
  teamMembers: TeamMember[];
  comments: number;
  attachments: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

const mockRequests: Request[] = [
  {
    id: '1',
    title: 'Pesquisa de fornecedores - Eletrônicos',
    client: 'Tech Solutions',
    priority: 'alta',
    dueDate: '2024-01-15',
    analyst: 'Ana Silva',
    cost: 15000,
    description: 'Pesquisa de fornecedores para componentes eletrônicos na China',
    status: 'nova',
    teamMembers: [
      { id: '1', name: 'Ana Silva', avatar: 'AS' },
      { id: '2', name: 'Pedro Costa', avatar: 'PC' }
    ],
    comments: 3,
    attachments: 2,
    tags: ['Eletrônicos', 'China', 'Urgente'],
    createdAt: '2024-01-10',
    updatedAt: '2024-01-12'
  },
  {
    id: '2',
    title: 'Cotação - Máquinas industriais',
    client: 'Indústria ABC',
    priority: 'media',
    dueDate: '2024-01-20',
    analyst: 'João Santos',
    cost: 25000,
    description: 'Cotação para máquinas de produção industrial',
    status: 'em_pesquisa',
    teamMembers: [
      { id: '3', name: 'João Santos', avatar: 'JS' }
    ],
    comments: 1,
    attachments: 5,
    tags: ['Industrial', 'Máquinas'],
    createdAt: '2024-01-08',
    updatedAt: '2024-01-13'
  },
  {
    id: '3',
    title: 'Sourcing - Matéria prima têxtil',
    client: 'Fashion Corp',
    priority: 'baixa',
    dueDate: '2024-01-25',
    analyst: 'Maria Costa',
    cost: 8000,
    description: 'Busca por fornecedores de tecidos e materiais têxteis',
    status: 'cotacao',
    teamMembers: [
      { id: '4', name: 'Maria Costa', avatar: 'MC' },
      { id: '5', name: 'Lucas Ferreira', avatar: 'LF' }
    ],
    comments: 7,
    attachments: 3,
    tags: ['Têxtil', 'Moda'],
    createdAt: '2024-01-05',
    updatedAt: '2024-01-14'
  }
];

const columns = [
  { id: 'nova', title: 'Nova', color: 'bg-blue-100 border-blue-300', count: 0 },
  { id: 'em_pesquisa', title: 'Em Pesquisa', color: 'bg-yellow-100 border-yellow-300', count: 0 },
  { id: 'cotacao', title: 'Cotação', color: 'bg-orange-100 border-orange-300', count: 0 },
  { id: 'aprovacao', title: 'Aprovação', color: 'bg-purple-100 border-purple-300', count: 0 },
  { id: 'concluida', title: 'Concluída', color: 'bg-green-100 border-green-300', count: 0 }
];

const priorityColors = {
  urgente: 'bg-red-500 text-white',
  alta: 'bg-red-100 text-red-800',
  media: 'bg-yellow-100 text-yellow-800',
  baixa: 'bg-green-100 text-green-800'
};

interface SortableRequestCardProps {
  request: Request;
  onEdit: (request: Request) => void;
}

function SortableRequestCard({ request, onEdit }: SortableRequestCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: request.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgente': return 'ri-alarm-warning-line';
      case 'alta': return 'ri-arrow-up-circle-line';
      case 'media': return 'ri-arrow-right-circle-line';
      case 'baixa': return 'ri-arrow-down-circle-line';
      default: return 'ri-circle-line';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const isOverdue = () => {
    return new Date(request.dueDate) < new Date();
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white p-4 rounded-lg shadow-sm border cursor-grab active:cursor-grabbing hover:shadow-md transition-all ${
        isOverdue() ? 'border-red-300 bg-red-50' : 'border-gray-200'
      }`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 text-xs rounded-full font-medium ${priorityColors[request.priority]}`}>
            <i className={`${getPriorityIcon(request.priority)} mr-1`}></i>
            {request.priority.toUpperCase()}
          </span>
          {isOverdue() && (
            <span className="px-2 py-1 text-xs rounded-full bg-red-500 text-white font-medium">
              <i className="ri-time-line mr-1"></i>
              ATRASADO
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-1">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onEdit(request);
            }}
            className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
            title="Editar"
          >
            <i className="ri-edit-line text-sm"></i>
          </button>
          <button 
            className="p-1 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
            title="Comentários"
          >
            <i className="ri-message-3-line text-sm"></i>
          </button>
          <button 
            className="p-1 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
            title="Mais opções"
          >
            <i className="ri-more-2-line text-sm"></i>
          </button>
        </div>
      </div>

      {/* Title */}
      <h4 className="font-semibold text-sm text-gray-900 mb-2 line-clamp-2">
        {request.title}
      </h4>

      {/* Client & Info */}
      <div className="space-y-2 text-sm text-gray-600 mb-3">
        <div className="flex items-center space-x-2">
          <i className="ri-building-line text-gray-400 w-4 h-4 flex items-center justify-center"></i>
          <span className="truncate font-medium">{request.client}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <i className="ri-user-line text-gray-400 w-4 h-4 flex items-center justify-center"></i>
          <span className="truncate">{request.analyst}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <i className={`ri-calendar-line text-gray-400 w-4 h-4 flex items-center justify-center ${isOverdue() ? 'text-red-500' : ''}`}></i>
          <span className={isOverdue() ? 'text-red-600 font-medium' : ''}>
            {formatDate(request.dueDate)}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <i className="ri-money-dollar-circle-line text-gray-400 w-4 h-4 flex items-center justify-center"></i>
          <span className="font-medium">R$ {request.cost.toLocaleString('pt-BR')}</span>
        </div>
      </div>

      {/* Tags */}
      {request.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {request.tags.slice(0, 2).map((tag, index) => (
            <span 
              key={index}
              className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full"
            >
              {tag}
            </span>
          ))}
          {request.tags.length > 2 && (
            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-500 rounded-full">
              +{request.tags.length - 2}
            </span>
          )}
        </div>
      )}

      {/* Team Members & Stats */}
      <div className="flex items-center justify-between">
        {/* Team Members */}
        <div className="flex items-center space-x-1">
          {request.teamMembers.slice(0, 3).map((member) => (
            <div 
              key={member.id}
              className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-semibold"
              title={member.name}
            >
              {member.avatar}
            </div>
          ))}
          {request.teamMembers.length > 3 && (
            <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 text-xs font-semibold">
              +{request.teamMembers.length - 3}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center space-x-3 text-xs text-gray-500">
          {request.comments > 0 && (
            <div className="flex items-center space-x-1">
              <i className="ri-message-3-line"></i>
              <span>{request.comments}</span>
            </div>
          )}
          {request.attachments > 0 && (
            <div className="flex items-center space-x-1">
              <i className="ri-attachment-line"></i>
              <span>{request.attachments}</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onEdit(request);
          }}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          Ver detalhes
        </button>
        
        <div className="text-xs text-gray-400">
          Atualizado {formatDate(request.updatedAt)}
        </div>
      </div>
    </div>
  );
}

interface KanbanBoardProps {
  onRequestEdit: (request: Request) => void;
}

export default function KanbanBoard({ onRequestEdit }: KanbanBoardProps) {
  const [requests, setRequests] = useState<Request[]>(mockRequests);
  const [activeId, setActiveId] = useState<string | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;
    
    const activeId = active.id as string;
    const overId = over.id as string;
    
    // Se foi solto em uma coluna
    if (columns.find(col => col.id === overId)) {
      const newStatus = overId as Request['status'];
      setRequests(prev => 
        prev.map(req => 
          req.id === activeId ? { 
            ...req, 
            status: newStatus,
            updatedAt: new Date().toISOString().split('T')[0]
          } : req
        )
      );
      
      // Mostrar feedback visual
      const message = document.createElement('div');
      message.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      message.innerHTML = `
        <div class="flex items-center">
          <i class="ri-check-line mr-2"></i>
          <span>Solicitação movida para ${columns.find(c => c.id === newStatus)?.title}!</span>
        </div>
      `;
      document.body.appendChild(message);
      
      setTimeout(() => {
        if (document.body.contains(message)) {
          document.body.removeChild(message);
        }
      }, 3000);
    }
    
    setActiveId(null);
  };

  const getRequestsByStatus = (status: string) => {
    return requests.filter(req => req.status === status);
  };

  const activeRequest = requests.find(req => req.id === activeId);

  // Atualizar contadores das colunas
  const columnsWithCount = columns.map(column => ({
    ...column,
    count: getRequestsByStatus(column.id).length
  }));

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 overflow-x-auto min-h-[700px] pb-4">
        {columnsWithCount.map(column => {
          const columnRequests = getRequestsByStatus(column.id);
          const totalValue = columnRequests.reduce((sum, req) => sum + req.cost, 0);
          
          return (
            <div
              key={column.id}
              className={`flex-shrink-0 w-80 rounded-lg border-2 border-dashed p-4 ${column.color} min-h-[600px]`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-gray-900">{column.title}</h3>
                    <span className="bg-white px-2 py-1 rounded-full text-sm font-medium text-gray-600">
                      {column.count}
                    </span>
                  </div>
                  {totalValue > 0 && (
                    <div className="text-xs text-gray-600 mt-1">
                      R$ {totalValue.toLocaleString('pt-BR')}
                    </div>
                  )}
                </div>
                
                <button 
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-white hover:bg-opacity-50 rounded transition-colors"
                  title="Adicionar nova solicitação"
                >
                  <i className="ri-add-line"></i>
                </button>
              </div>
              
              {/* Drop Zone */}
              <SortableContext
                items={columnRequests.map(req => req.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3 min-h-[500px]">
                  {columnRequests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                      <i className="ri-inbox-line text-3xl mb-2"></i>
                      <p className="text-sm">Arraste solicitações aqui</p>
                    </div>
                  ) : (
                    columnRequests.map(request => (
                      <SortableRequestCard 
                        key={request.id} 
                        request={request}
                        onEdit={onRequestEdit}
                      />
                    ))
                  )}
                </div>
              </SortableContext>
            </div>
          );
        })}
      </div>
      
      {/* Drag Overlay */}
      <DragOverlay>
        {activeRequest ? (
          <div className="bg-white p-4 rounded-lg shadow-xl border border-gray-200 rotate-2 opacity-95">
            <div className="flex items-center space-x-2 mb-2">
              <span className={`px-2 py-1 text-xs rounded-full font-medium ${priorityColors[activeRequest.priority]}`}>
                {activeRequest.priority.toUpperCase()}
              </span>
            </div>
            <h4 className="font-semibold text-sm text-gray-900 mb-1">
              {activeRequest.title}
            </h4>
            <div className="text-sm text-gray-600">
              {activeRequest.client}
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}