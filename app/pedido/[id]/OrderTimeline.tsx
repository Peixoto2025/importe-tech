
'use client';

import { useState } from 'react';
import Card from '../../../components/ui/Card';

interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  type: 'info' | 'success' | 'warning' | 'error';
  user: string;
}

interface OrderTimelineProps {
  orderId: string;
}

export default function OrderTimeline({ orderId }: OrderTimelineProps) {
  const [events] = useState<TimelineEvent[]>([
    {
      id: '1',
      title: 'Pedido Criado',
      description: 'Solicitação de cotação criada pelo cliente',
      date: '2024-01-10 14:30',
      type: 'info',
      user: 'João Silva'
    },
    {
      id: '2',
      title: 'Em Análise',
      description: 'Pedido sendo analisado pela equipe técnica',
      date: '2024-01-11 09:15',
      type: 'warning',
      user: 'Sistema'
    },
    {
      id: '3',
      title: 'Fornecedores Contatados',
      description: 'Solicitação enviada para 5 fornecedores na China',
      date: '2024-01-12 16:45',
      type: 'info',
      user: 'Maria Santos'
    },
    {
      id: '4',
      title: 'Primeira Cotação Recebida',
      description: 'Cotação recebida do fornecedor Shenzhen Electronics',
      date: '2024-01-13 11:20',
      type: 'success',
      user: 'Carlos Lima'
    }
  ]);

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'success': return 'ri-check-line text-green-600';
      case 'warning': return 'ri-time-line text-yellow-600';
      case 'error': return 'ri-error-warning-line text-red-600';
      default: return 'ri-information-line text-blue-600';
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-100';
      case 'warning': return 'bg-yellow-100';
      case 'error': return 'bg-red-100';
      default: return 'bg-blue-100';
    }
  };

  return (
    <Card>
      <div className="flow-root">
        <ul className="space-y-6">
          {events.map((event, index) => (
            <li key={event.id} className="relative flex gap-x-4">
              <div className={`relative flex h-10 w-10 flex-none items-center justify-center rounded-full ${getEventColor(event.type)}`}>
                <i className={`${getEventIcon(event.type)} text-lg`}></i>
              </div>
              <div className="flex-auto">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">{event.title}</h3>
                  <time className="text-xs text-gray-500">{event.date}</time>
                </div>
                <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                <p className="text-xs text-gray-500 mt-2">Por: {event.user}</p>
              </div>
              {index < events.length - 1 && (
                <div className="absolute left-5 top-10 -bottom-6 w-px bg-gray-200"></div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
