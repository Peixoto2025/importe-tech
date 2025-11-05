'use client'
import {useEffect,useState} from'react'
import{supabase}from'@/lib/supabase-client'
import Acoes from '@/components/financeiro/AcoesRapidas'
type Inv={id:string,total:number,status:string,created_at:string}
type AR={id:string,invoice_id:string,amount:number,paid_amount:number,status:string,due_date:string}
type AP={id:string,kind:string,amount:number,status:string,due_date:string}
const BRL=(n:number)=>`R$ ${Number(n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}`
function Card({t,v}:{t:string;v:any}){return<div className="rounded-xl border p-4"><div className="text-slate-500 text-sm">{t}</div><div className="text-xl font-semibold">{typeof v==='number'?BRL(v):String(v)}</div></div>}
function Section({t,c}:{t:string;c:any}){return<div><h2 className="font-semibold mb-2">{t}</h2><div className="space-y-1">{c}</div></div>}
function Row({cols}:{cols:any[]}){return<div className="grid grid-cols-4 gap-2 text-sm border-b py-1">{cols.map((x,i)=><div key={i}>{x}</div>)}</div>}
export default function Page(){
 const[i,setI]=useState<Inv[]>([]),[ar,setAR]=useState<AR[]>([]),[ap,setAP]=useState<AP[]>([])
 useEffect(()=>{let ok=true;(async()=>{
  const a=await supabase.from('finance_invoice').select('*').order('created_at',{ascending:false})
  const b=await supabase.from('finance_ar').select('*').order('due_date',{ascending:true})
  const c=await supabase.from('finance_ap').select('*').order('due_date',{ascending:true})
  if(ok){if(!a.error)setI(a.data||[]);if(!b.error)setAR(b.data||[]);if(!c.error)setAP(c.data||[])}
 })();return()=>{ok=false}},[])
 const arOpen=ar.filter(x=>x.status!=='paid').reduce((s,x)=>s+(x.amount-(x.paid_amount||0)),0)
 const apOpen=ap.filter(x=>x.status!=='paid').reduce((s,x)=>s+(x.amount||0),0)
 const totalInvoices=i.reduce((s,x)=>s+(x.total||0),0)
 const paidAR=ar.filter(x=>x.status==='paid').reduce((s,x)=>s+(x.amount||0),0)
 return <div className="max-w-7xl mx-auto p-4 space-y-6">
  <h1 className="text-2xl font-bold">Financeiro</h1>
  <Acoes/>
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
   <Card t="AR em aberto" v={arOpen}/>
   <Card t="AP em aberto" v={apOpen}/>
   <Card t="Total Faturado" v={totalInvoices}/>
   <Card t="Total Recebido" v={paidAR}/>
  </div>
  
  <div className="grid lg:grid-cols-3 gap-6">
   <Section t="Faturas Recentes" c={i.slice(0,8).map(x=>
    <Row key={x.id} cols={[`#${x.id.slice(-6)}`,BRL(x.total),x.status,new Date(x.created_at).toLocaleDateString('pt-BR')]}/>
   )}/>
   <Section t="Contas a Receber" c={ar.filter(x=>x.status!=='paid').slice(0,8).map(x=>
    <Row key={x.id} cols={[BRL(x.amount-(x.paid_amount||0)),x.status,new Date(x.due_date).toLocaleDateString('pt-BR'),`#${x.invoice_id?.slice(-6)||'N/A'}`]}/>
   )}/>
   <Section t="Contas a Pagar" c={ap.filter(x=>x.status!=='paid').slice(0,8).map(x=>
    <Row key={x.id} cols={[x.kind||'N/A',BRL(x.amount),x.status,new Date(x.due_date).toLocaleDateString('pt-BR')]}/>
   )}/>
  </div>
 </div>
}
