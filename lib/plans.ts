export type PlanKey = 'bronze'|'prata'|'ouro';

export const PAY_LINKS: Record<PlanKey,string> = {
  bronze: 'https://invoice.infinitepay.io/plans/importedachina/3uSud3G7l',
  prata:  'https://invoice.infinitepay.io/plans/importedachina/31iPq0epYz',
  ouro:   'https://invoice.infinitepay.io/plans/importedachina/63Qwo9qztN',
};

export const PLAN_META: Record<PlanKey, {
  name:string; price:string; sla:string; slaDays:number; perks:string[];
}> = {
  bronze:{ name:'Importador Bronze', price:'R$ 5.997 / ano', sla:'Retorno de sourcing em até 7 dias úteis', slaDays:7, perks:[
    'Assessoria Anual','Container Compartilhado','Pesquisa de Fornecedores','Negociações com Fornecedores'
  ]},
  prata:{ name:'Importador Prata', price:'R$ 7.987 / ano', sla:'Retorno de sourcing em até 5 dias úteis', slaDays:5, perks:[
    'Assessoria Anual','RADAR SISCOMEX','Container Compartilhado','Sourcing — Pesquisa de produtos',
    'Consolidação de Mercadoria','Negociações com Fornecedores','Estudo de Viabilidade','Acesso ao Trello'
  ]},
  ouro:{ name:'Importador Ouro', price:'R$ 14.985 / ano', sla:'Retorno de sourcing em até 2 dias úteis', slaDays:2, perks:[
    'Assessoria Anual','RADAR SISCOMEX','Container Compartilhado','Sourcing — Pesquisa de produtos',
    'Consolidação de Mercadoria','Negociações com Fornecedores','Estudo de Viabilidade','Acesso ao Trello',
    'Auditoria de Fábrica','Acompanhamento de Embarque','Reunião com especialista (1h)','Assessoria Marca Própria'
  ]}
};

// Utility function to calculate business days
export function addBusinessDays(startDate: Date, businessDaysToAdd: number): Date {
  let currentDate = new Date(startDate);
  let daysAdded = 0;
  
  while (daysAdded < businessDaysToAdd) {
    currentDate.setDate(currentDate.getDate() + 1);
    // Check if it's not a weekend (0 = Sunday, 6 = Saturday)
    if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
      daysAdded++;
    }
  }
  
  return currentDate;
}

// Calculate business days between two dates
export function getBusinessDaysBetween(startDate: Date, endDate: Date): number {
  let count = 0;
  let currentDate = new Date(startDate);
  
  while (currentDate < endDate) {
    currentDate.setDate(currentDate.getDate() + 1);
    if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
      count++;
    }
  }
  
  return count;
}

// Check if a date is a business day
export function isBusinessDay(date: Date): boolean {
  const dayOfWeek = date.getDay();
  return dayOfWeek !== 0 && dayOfWeek !== 6; // Not Sunday (0) or Saturday (6)
}

// Get next business day
export function getNextBusinessDay(date: Date): Date {
  const nextDay = new Date(date);
  do {
    nextDay.setDate(nextDay.getDate() + 1);
  } while (!isBusinessDay(nextDay));
  
  return nextDay;
}

// Format date for display
export function formatDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

// Get SLA deadline based on plan
export function getSLADeadline(planKey: PlanKey, startDate: Date = new Date()): Date {
  const plan = PLAN_META[planKey];
  return addBusinessDays(startDate, plan.slaDays);
}