
'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase-client';
import { PLAN_META, PAY_LINKS, PlanKey } from '@/lib/plans';
import SlaBadge from '@/components/sourcing/SlaBadge';

type CP = { user_id:string; plan:PlanKey; start_date:string; end_date:string };
type Req = { id:string; title:string|null; status:string; created_at:string };

export default function PlanosPage(){
  const [uid,setUid]=useState<string|null>(null);
  const [cp,setCp]=useState<CP|null>(null);
  const [openReqs,setOpenReqs]=useState<Req[]>([]);
  const [loading,setLoading]=useState(true);

  useEffect(()=>{ let alive=true;(async()=>{
    const u = await supabase.auth.getUser(); const id=u.data.user?.id||null; setUid(id);
    if(id){
      const { data: plan } = await supabase.from('client_plans').select('*').eq('user_id', id).maybeSingle();
      setCp(plan as CP|null);
      
      // Buscar solicitações abertas do usuário
      const { data: requests } = await supabase
        .from('rfqs')
        .select('id, title, status, created_at')
        .eq('user_id', id)
        .in('status', ['pending', 'in_progress', 'open'])
        .order('created_at', { ascending: false });
      
      if(alive) setOpenReqs(requests || []);
    }
    if(alive) setLoading(false);
  })(); return ()=>{alive=false}; },[]);

  const currentPlan = cp?.plan;
  const planMeta = currentPlan ? PLAN_META[currentPlan] : null;

  const otherPlans = useMemo(() => {
    const all: PlanKey[] = ['bronze', 'prata', 'ouro'];
    return all.filter(p => p !== currentPlan);
  }, [currentPlan]);

  if(loading) return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-64 mb-8"></div>
          <div className="grid md:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="bg-white rounded-lg p-6 h-96 bg-slate-200"></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Planos de Importação</h1>
          <p className="text-slate-600">Gerencie seu plano atual e explore opções de upgrade</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Plano Atual */}
        {planMeta && (
          <div className="mb-12">
            <h2 className="text-2xl font-semibold text-slate-900 mb-6">Seu Plano Atual</h2>
            <div className="bg-white rounded-xl shadow-sm border-2 border-blue-200 p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-2xl font-bold text-slate-900">{planMeta.name}</h3>
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">Ativo</span>
                  </div>
                  <p className="text-3xl font-bold text-blue-600 mb-2">{planMeta.price}</p>
                  <p className="text-slate-600 mb-4">{planMeta.sla}</p>
                  {cp && (
                    <p className="text-sm text-slate-500">
                      Válido até: {new Date(cp.end_date).toLocaleDateString('pt-BR')}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <i className="ri-vip-crown-fill text-4xl text-yellow-500"></i>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">Benefícios Inclusos:</h4>
                  <ul className="space-y-2">
                    {planMeta.perks.map((perk, i) => (
                      <li key={i} className="flex items-center gap-2 text-slate-600">
                        <i className="ri-check-line text-green-600"></i>
                        {perk}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3">Suas Solicitações em Aberto:</h4>
                  {openReqs.length === 0 ? (
                    <p className="text-slate-500 italic">Nenhuma solicitação em aberto</p>
                  ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {openReqs.map(req => (
                        <div key={req.id} className="border rounded-lg p-3 bg-slate-50">
                          <Link href={`/pedido/${req.id}`} className="block hover:bg-slate-100 rounded transition-colors">
                            <h5 className="font-medium text-slate-900 mb-1">
                              {req.title || `Solicitação #${req.id.slice(0,8)}`}
                            </h5>
                            <div className="text-xs text-slate-500 mb-2">
                              Status: <span className="capitalize">{req.status}</span>
                            </div>
                            <SlaBadge createdAt={req.created_at} slaDays={planMeta.slaDays} />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                  <Link href="/nova-solicitacao" className="inline-flex items-center gap-2 mt-4 text-blue-600 hover:text-blue-800 font-medium">
                    <i className="ri-add-line"></i>
                    Nova Solicitação
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Outros Planos */}
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-6">
            {currentPlan ? 'Faça Upgrade do Seu Plano' : 'Escolha Seu Plano'}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {otherPlans.map(planKey => {
              const meta = PLAN_META[planKey];
              const isUpgrade = currentPlan && 
                (currentPlan === 'bronze' && (planKey === 'prata' || planKey === 'ouro')) ||
                (currentPlan === 'prata' && planKey === 'ouro');
              
              return (
                <div key={planKey} className={`bg-white rounded-xl shadow-sm border p-8 relative ${
                  planKey === 'ouro' ? 'border-yellow-300 ring-2 ring-yellow-100' : 'border-slate-200'
                }`}>
                  {planKey === 'ouro' && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-yellow-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                        Mais Popular
                      </span>
                    </div>
                  )}
                  
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">{meta.name}</h3>
                    <p className="text-3xl font-bold text-blue-600 mb-2">{meta.price}</p>
                    <p className="text-slate-600">{meta.sla}</p>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {meta.perks.map((perk, i) => (
                      <li key={i} className="flex items-start gap-2 text-slate-600">
                        <i className="ri-check-line text-green-600 mt-0.5 flex-shrink-0"></i>
                        <span className="text-sm">{perk}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-3">
                    <a
                      href={PAY_LINKS[planKey]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full py-3 px-6 rounded-lg font-medium text-center block transition-colors ${
                        planKey === 'ouro' 
                          ? 'bg-yellow-500 hover:bg-yellow-600 text-white' 
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      {isUpgrade ? 'Fazer Upgrade' : 'Assinar Plano'}
                    </a>
                    
                    {isUpgrade && (
                      <div className="text-center">
                        <span className="inline-flex items-center gap-1 text-green-600 text-sm font-medium">
                          <i className="ri-arrow-up-line"></i>
                          Upgrade Disponível
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sem Plano */}
        {!currentPlan && (
          <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-8 text-center">
            <i className="ri-information-line text-4xl text-blue-600 mb-4"></i>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Você ainda não possui um plano ativo</h3>
            <p className="text-slate-600 mb-6">
              Escolha um dos nossos planos acima para começar a importar com assessoria completa e SLA garantido.
            </p>
            <Link href="/nova-solicitacao" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
              <i className="ri-rocket-line"></i>
              Começar Agora
            </Link>
          </div>
        )}

        {/* Informações Adicionais */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-6 text-center">
            <i className="ri-shield-check-line text-3xl text-green-600 mb-3"></i>
            <h4 className="font-semibold text-slate-900 mb-2">SLA Garantido</h4>
            <p className="text-slate-600 text-sm">Prazos de resposta garantidos conforme seu plano</p>
          </div>
          <div className="bg-white rounded-lg p-6 text-center">
            <i className="ri-customer-service-2-line text-3xl text-blue-600 mb-3"></i>
            <h4 className="font-semibold text-slate-900 mb-2">Suporte Especializado</h4>
            <p className="text-slate-600 text-sm">Equipe especializada em comércio exterior</p>
          </div>
          <div className="bg-white rounded-lg p-6 text-center">
            <i className="ri-global-line text-3xl text-purple-600 mb-3"></i>
            <h4 className="font-semibold text-slate-900 mb-2">Rede Global</h4>
            <p className="text-slate-600 text-sm">Fornecedores verificados ao redor do mundo</p>
          </div>
        </div>
      </div>
    </div>
  );
}
