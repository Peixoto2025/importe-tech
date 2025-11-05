
'use client'
export const BRL=(n:number)=>`R$ ${Number(n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}`
export function Card({t,v}:{t:string;v:any}){return <div className="rounded-xl border p-4"><div className="text-slate-500 text-sm">{t}</div><div className="text-xl font-semibold">{typeof v==='number'?BRL(v):String(v)}</div></div>}
export function Section({t,c}:{t:string;c:any}){return <div><h2 className="font-semibold mb-2">{t}</h2><div className="space-y-1">{c}</div></div>}
export function Row({cols}:{cols:any[]}){return <div className="grid grid-cols-4 gap-2 text-sm border-b py-1">{cols.map((x,i)=><div key={i}>{x}</div>)}</div>}
