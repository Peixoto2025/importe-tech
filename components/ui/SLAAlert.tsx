'use client';

import { PlanKey, PLAN_META, addBusinessDays, getBusinessDaysBetween } from '../../lib/plans';

interface SLAAlertProps {
  createdAt: string;
  clientPlan: PlanKey;
  status: string;
  size?: 'sm' | 'md';
}

export default function SLAAlert({ createdAt, clientPlan, status, size = 'md' }: SLAAlertProps) {
  const plan = PLAN_META[clientPlan];
  const createdDate = new Date(createdAt);
  const deadline = addBusinessDays(createdDate, plan.slaDays);
  const today = new Date();
  
  // Calcular dias úteis restantes
  const businessDaysLeft = getBusinessDaysBetween(today, deadline);
  const calendarDaysLeft = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  
  // Não mostrar alerta para itens concluídos ou rejeitados
  if (status === 'concluido' || status === 'rejeitado') {
    return null;
  }
  
  // Determinar tipo de alerta
  let alertType: 'overdue' | 'urgent' | 'warning' | 'normal';
  let icon: string;
  let bgColor: string;
  let textColor: string;
  let borderColor: string;
  
  if (businessDaysLeft < 0) {
    // Atrasado
    alertType = 'overdue';
    icon = 'ri-alarm-warning-line';
    bgColor = 'bg-red-50';
    textColor = 'text-red-700';
    borderColor = 'border-red-200';
  } else if (businessDaysLeft === 0) {
    // Vence hoje
    alertType = 'urgent';
    icon = 'ri-time-line';
    bgColor = 'bg-orange-50';
    textColor = 'text-orange-700';
    borderColor = 'border-orange-200';
  } else if (businessDaysLeft <= 1) {
    // Vence em 1 dia útil
    alertType = 'warning';
    icon = 'ri-timer-line';
    bgColor = 'bg-yellow-50';
    textColor = 'text-yellow-700';
    borderColor = 'border-yellow-200';
  } else {
    // Normal - ainda tem tempo
    alertType = 'normal';
    icon = 'ri-calendar-check-line';
    bgColor = 'bg-green-50';
    textColor = 'text-green-700';
    borderColor = 'border-green-200';
  }
  
  const isSmall = size === 'sm';
  
  const getMessage = () => {
    if (businessDaysLeft < 0) {
      const daysOverdue = Math.abs(businessDaysLeft);
      return `Atrasado ${daysOverdue}d útil${daysOverdue > 1 ? 'is' : ''}`;
    } else if (businessDaysLeft === 0) {
      return 'Vence hoje';
    } else if (businessDaysLeft === 1) {
      return 'Vence amanhã';
    } else {
      return `${businessDaysLeft}d úteis restantes`;
    }
  };
  
  const getDeadlineText = () => {
    return `Prazo: ${deadline.toLocaleDateString('pt-BR')}`;
  };
  
  if (isSmall) {
    return (
      <div 
        className={`inline-flex items-center px-2 py-1 rounded text-xs ${bgColor} ${textColor} ${borderColor} border`}
        title={`${getMessage()} - ${getDeadlineText()} - SLA: ${plan.slaDays} dias úteis (${plan.name})`}
      >
        <i className={`${icon} mr-1 ${isSmall ? 'text-xs' : 'text-sm'}`}></i>
        <span className="font-medium">
          {businessDaysLeft < 0 
            ? `${Math.abs(businessDaysLeft)}d atraso`
            : businessDaysLeft === 0 
            ? 'Vence hoje'
            : `${businessDaysLeft}d`
          }
        </span>
      </div>
    );
  }
  
  return (
    <div className={`rounded-lg border p-3 ${bgColor} ${borderColor}`}>
      <div className="flex items-start space-x-2">
        <div className={`flex-shrink-0 w-5 h-5 flex items-center justify-center`}>
          <i className={`${icon} ${textColor} text-sm`}></i>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className={`text-sm font-medium ${textColor}`}>
            {getMessage()}
          </div>
          
          <div className={`text-xs ${textColor} opacity-80 mt-1`}>
            {getDeadlineText()}
          </div>
          
          <div className={`text-xs ${textColor} opacity-60 mt-1`}>
            SLA: {plan.slaDays}d úteis ({plan.name})
            {calendarDaysLeft >= 0 && (
              <span className="ml-1">
                • {calendarDaysLeft}d corridos
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}