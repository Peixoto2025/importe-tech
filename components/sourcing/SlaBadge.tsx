'use client';
import clsx from 'clsx';
import { workdaysLeft } from '@/lib/utils/workdays';

export default function SlaBadge({ createdAt, slaDays }:{ createdAt:string; slaDays:number }){
  const { deadline, daysLeftCalendar, daysLeftWork, elapsedWork, totalWork } = workdaysLeft(createdAt, slaDays);
  const level = daysLeftWork<=0 ? 'bad' : daysLeftWork<=2 ? 'warn' : 'ok';
  const color = level==='bad' ? 'text-red-600' : level==='warn' ? 'text-amber-600' : 'text-emerald-600';
  return (
    <div className={clsx('text-sm', color)} data-testid="sla-badge">
      SLA: {totalWork}d úteis • Restam {daysLeftWork}d úteis ({daysLeftCalendar} corridos) • prazo {deadline.toLocaleDateString('pt-BR')}
      <span className="ml-2 text-slate-400">({elapsedWork}d úteis decorridos)</span>
    </div>
  );
}