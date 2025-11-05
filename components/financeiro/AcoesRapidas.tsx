
'use client'
import{useState}from'react'
export default function Acoes(){
 const[s,set]=useState<any>({t:0,d:''})
 const post=async(u:string,b:any)=>{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});return r.json()}
 return(<div className="rounded-xl border p-4 space-y-3">
  <h3 className="font-semibold">Ações rápidas</h3>
  <div className="grid sm:grid-cols-3 gap-3">
   <div className="border rounded p-3 space-y-2">
    <div className="text-sm font-medium">Criar Invoice</div>
    <input className="inp" placeholder="Total R$" onChange={e=>set({...s,t:+e.target.value})}/>
    <input className="inp" placeholder="Venc. YYYY-MM-DD" onChange={e=>set({...s,d:e.target.value})}/>
    <button className="btn" onClick={()=>post('https://ymslkmecpfexzxspaljo.supabase.co/functions/v1/finance-create',{total:s.t,due_date:s.d,created_by:undefined})}>Gerar</button>
   </div>
   <div className="border rounded p-3 space-y-2">
    <div className="text-sm font-medium">Lançar AP</div>
    <input className="inp" placeholder="Tipo (afrmm...)" onChange={e=>set({...s,k:e.target.value})}/>
    <input className="inp" placeholder="Valor R$" onChange={e=>set({...s,ap:+e.target.value})}/>
    <input className="inp" placeholder="Venc. YYYY-MM-DD" onChange={e=>set({...s,ad:e.target.value})}/>
    <button className="btn" onClick={()=>post('https://ymslkmecpfexzxspaljo.supabase.co/functions/v1/finance-ap',{order_id:null,kind:s.k,amount:s.ap,due_date:s.ad})}>Lançar</button>
   </div>
   <div className="border rounded p-3 space-y-2">
    <div className="text-sm font-medium">Pagamento</div>
    <input className="inp" placeholder="AR id (opc)" onChange={e=>set({...s,ar:e.target.value})}/>
    <input className="inp" placeholder="Invoice id (opc)" onChange={e=>set({...s,iv:e.target.value})}/>
    <input className="inp" placeholder="Valor R$" onChange={e=>set({...s,p:+e.target.value})}/>
    <button className="btn" onClick={()=>post('https://ymslkmecpfexzxspaljo.supabase.co/functions/v1/finance-payment',{ar_id:s.ar||null,invoice_id:s.iv||null,amount:s.p,method:'pix'})}>Registrar</button>
   </div>
  </div>
  <style jsx>{`.inp{border:1px solid #e5e7eb;border-radius:.5rem;padding:.5rem;width:100%}.btn{background:#111;color:#fff;border-radius:.5rem;padding:.5rem 1rem}`}</style>
 </div>)
}
