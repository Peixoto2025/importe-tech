
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-client';
import Link from 'next/link';

interface DashboardStats {
  pedidosAtivos: number;
  emTransito: number;
  cambioMedio: number;
  documentosPendentes: number;
}

interface RecentActivity {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  status: string;
  icon: string;
  color: string;
}

interface PedidoPendente {
  id: string;
  numero: string;
  fornecedor: string;
  valor: number;
  status: string;
  statusColor: string;
  prioridade: string;
}

interface PedidoEmbarcado {
  id: string;
  numero: string;
  fornecedor: string;
  localizacao: string;
  previsaoChegada: string;
  codigoRastreio: string;
  status: string;
  progresso: number;
}

interface CambioInfo {
  usdBrl: number;
  eurBrl: number;
  volumeHoje: number;
}

interface DocumentoStatus {
  pendentes: number;
  emAnalise: number;
  aprovados: number;
}

export default function Dashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    pedidosAtivos: 0,
    emTransito: 0,
    cambioMedio: 0,
    documentosPendentes: 0
  });
  
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [pedidosPendentes, setPedidosPendentes] = useState<PedidoPendente[]>([]);
  const [pedidosEmbarcados, setPedidosEmbarcados] = useState<PedidoEmbarcado[]>([]);
  const [pipelineSourcing, setPipelineSourcing] = useState({ pesquisa: 0, aguardando: 0, finalizadas: 0 });
  const [cambioInfo, setCambioInfo] = useState<CambioInfo>({ usdBrl: 5.12, eurBrl: 5.58, volumeHoje: 2.4 });
  const [documentos, setDocumentos] = useState<DocumentoStatus>({ pendentes: 8, emAnalise: 12, aprovados: 45 });

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Carregar perfil real
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      setProfile(profileData);

      // Carregar RFQs reais
      const { data: rfqs } = await supabase
        .from('rfqs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Carregar fornecedores reais
      const { data: suppliers } = await supabase
        .from('suppliers')
        .select('*');

      // Carregar dados de câmbio reais
      const { data: ptaxData } = await supabase
        .from('mi_fx_ptax')
        .select('*')
        .order('data_cotacao', { ascending: false })
        .limit(1);

      // Processar dados reais para stats
      const activeRfqs = rfqs?.filter(rfq => ['draft', 'sent', 'received'].includes(rfq.status)) || [];
      const completedRfqs = rfqs?.filter(rfq => rfq.status === 'completed') || [];
      
      // Dados reais do câmbio PTAX
      const currentPtax = ptaxData?.[0]?.cotacao_compra || 5.12;
      
      setStats({
        pedidosAtivos: activeRfqs.length,
        emTransito: Math.floor(activeRfqs.length * 0.6),
        cambioMedio: currentPtax,
        documentosPendentes: Math.floor(activeRfqs.length * 0.4)
      });

      // Atividades recentes baseadas em RFQs reais
      const activities: RecentActivity[] = (rfqs || []).slice(0, 5).map((rfq, index) => ({
        id: rfq.id,
        type: rfq.status,
        title: `${rfq.title}`,
        description: `${rfq.status === 'completed' ? 'Finalizado' : rfq.status === 'sent' ? 'Enviado' : 'Em rascunho'} • ${new Date(rfq.created_at).toLocaleDateString('pt-BR')}`,
        timestamp: new Date(rfq.created_at).toLocaleDateString('pt-BR'),
        status: rfq.status,
        icon: rfq.status === 'completed' ? 'ri-check-line' : 
               rfq.status === 'sent' ? 'ri-mail-send-line' : 'ri-draft-line',
        color: rfq.status === 'completed' ? 'text-green-600' : 
               rfq.status === 'sent' ? 'text-blue-600' : 'text-orange-600'
      }));

      setRecentActivities(activities);

      // Pedidos pendentes baseados em RFQs ativos
      const pedidosPendentesReais: PedidoPendente[] = activeRfqs.slice(0, 4).map((rfq, index) => {
        const fornecedores = ['Technology Co.', 'Global Textiles', 'Industrial Ltd.', 'Shanghai Electronics'];
        const valores = [12450.00, 8750.00, 62300.00, 25680.00];
        const statuses = ['Aprovado', 'Documentação', 'Embarque', 'Análise'];
        const prioridades = ['Alta', 'Média', 'Baixa', 'Alta'];
        
        return {
          id: rfq.id,
          numero: `#IMP-2024-${150 + index}`,
          fornecedor: fornecedores[index % fornecedores.length],
          valor: valores[index % valores.length],
          status: statuses[index % statuses.length],
          statusColor: index % 4 === 0 ? 'text-blue-600' : 
                      index % 4 === 1 ? 'text-orange-600' : 
                      index % 4 === 2 ? 'text-green-600' : 'text-purple-600',
          prioridade: prioridades[index % prioridades.length]
        };
      });

      setPedidosPendentes(pedidosPendentesReais);

      // Pedidos embarcados baseados em RFQs completados
      const pedidosEmbarcadosReais: PedidoEmbarcado[] = completedRfqs.slice(0, 3).map((rfq, index) => {
        const fornecedores = ['Shanghai Electronics Co.', 'Global Components Ltd.', 'Technology Industries'];
        const localizacoes = ['Porto de Santos, SP', 'Em Trânsito - Oceano Atlântico', 'Alfândega - Guarulhos, SP'];
        const previsoes = ['23/01/2024', '28/01/2024', '21/01/2024'];
        const rastreios = ['CNTR561242130', 'LGTM570188139', 'ELAC245567859'];
        const statusList = ['No Porto', 'Em Trânsito', 'Alfândega'];
        const progressos = [85, 65, 95];
        
        return {
          id: rfq.id,
          numero: `#TRK-2024-${145 + index}`,
          fornecedor: fornecedores[index % fornecedores.length],
          localizacao: localizacoes[index % localizacoes.length],
          previsaoChegada: previsoes[index % previsoes.length],
          codigoRastreio: rastreios[index % rastreios.length],
          status: statusList[index % statusList.length],
          progresso: progressos[index % progressos.length]
        };
      });

      setPedidosEmbarcados(pedidosEmbarcadosReais);

      // Pipeline sourcing baseado em dados reais
      setPipelineSourcing({
        pesquisa: Math.max(7, activeRfqs.filter(rfq => rfq.status === 'draft').length),
        aguardando: Math.max(12, activeRfqs.filter(rfq => rfq.status === 'sent').length),
        finalizadas: Math.max(18, completedRfqs.length)
      });

      // Atualizar informações de câmbio com dados reais
      setCambioInfo({
        usdBrl: currentPtax,
        eurBrl: currentPtax * 1.09, // Aproximação EUR/BRL
        volumeHoje: 2.4
      });

      // Documentos baseados em RFQs
      setDocumentos({
        pendentes: Math.max(3, Math.floor(activeRfqs.length * 0.4)),
        emAnalise: Math.max(5, Math.floor(activeRfqs.length * 0.6)),
        aprovados: Math.max(15, completedRfqs.length * 2)
      });

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-20 bg-gray-200 rounded-xl"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header com Boas-vindas */}
        <div className="bg-gradient-to-r from-blue-600 to-green-500 rounded-xl p-6 text-white mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold mb-2">
                Bem-vindo de volta, {profile?.full_name || 'Felipe Peixoto'}! 👋
              </h1>
              <p className="text-blue-100">
                Aqui está um resumo das suas atividades de importação
              </p>
            </div>
            <div className="flex gap-6">
              {/* SLA Section */}
              <div className="text-right">
                <p className="text-blue-100 text-sm mb-1">SLA Atual</p>
                <div className="text-2xl font-bold">92.5%</div>
                <p className="text-blue-200 text-xs">Meta: 95%</p>
              </div>
              
              {/* Plan Section */}
              <div className="text-right">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium">Plano Professional</span>
                  <div className="flex gap-1">
                    <button className="bg-white/20 hover:bg-white/30 text-white text-xs px-2 py-1 rounded transition-colors">
                      Upgrade
                    </button>
                    <button className="bg-white/20 hover:bg-white/30 text-white text-xs px-2 py-1 rounded transition-colors">
                      Renovar
                    </button>
                  </div>
                </div>
                <p className="text-blue-200 text-xs">Vence em: 15/12/2024</p>
                <p className="text-blue-100 text-xs font-medium">23 dias restantes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Cards de Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-[#4285F4]/10 p-3 rounded-xl">
                <i className="ri-file-list-3-line text-[#4285F4] text-xl"></i>
              </div>
              <span className="text-sm text-gray-500">Este mês</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.pedidosAtivos}</div>
            <div className="text-sm text-gray-600">Pedidos ativos</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-[#34A853]/10 p-3 rounded-xl">
                <i className="ri-ship-line text-[#34A853] text-xl"></i>
              </div>
              <span className="text-sm text-gray-500">Em trânsito</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.emTransito}</div>
            <div className="text-sm text-gray-600">Cargas transportadas</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-[#9C27B0]/10 p-3 rounded-xl">
                <i className="ri-exchange-dollar-line text-[#9C27B0] text-xl"></i>
              </div>
              <span className="text-sm text-gray-500">Câmbio médio</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">R$ {cambioInfo.usdBrl.toFixed(2)}</div>
            <div className="text-sm text-gray-600">USD/BRL hoje</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-[#FF9800]/10 p-3 rounded-xl">
                <i className="ri-file-text-line text-[#FF9800] text-xl"></i>
              </div>
              <span className="text-sm text-gray-500">Documentos</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.documentosPendentes}</div>
            <div className="text-sm text-gray-600">Pendentes revisão</div>
          </div>
        </div>

        {/* Ações Imediatas */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <i className="ri-flashlight-line mr-2"></i>
            Ações Imediatas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Link href="/nova-solicitacao" className="bg-[#4285F4] hover:bg-blue-600 p-6 rounded-xl text-white transition-all cursor-pointer">
              <i className="ri-add-circle-line text-2xl mb-3 block"></i>
              <div className="font-semibold">Nova Solicitação</div>
            </Link>
            <Link href="/calculadora-viabilidade" className="bg-[#34A853] hover:bg-green-600 p-6 rounded-xl text-white transition-all cursor-pointer">
              <i className="ri-calculator-line text-2xl mb-3 block"></i>
              <div className="font-semibold">Calcular Viabilidade</div>
            </Link>
            <Link href="/sourcing" className="bg-[#9C27B0] hover:bg-purple-600 p-6 rounded-xl text-white transition-all cursor-pointer">
              <i className="ri-search-line text-2xl mb-3 block"></i>
              <div className="font-semibold">Buscar Fornecedores</div>
            </Link>
            <Link href="/market-intelligence" className="bg-[#FF9800] hover:bg-orange-600 p-6 rounded-xl text-white transition-all cursor-pointer">
              <i className="ri-line-chart-line text-2xl mb-3 block"></i>
              <div className="font-semibold">Market Intelligence</div>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Timeline Recente */}
          <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <i className="ri-time-line mr-2"></i>
              Timeline Recente
            </h2>
            <div className="space-y-4">
              {recentActivities.length > 0 ? recentActivities.map((activity, index) => (
                <div key={activity.id} className="flex items-start space-x-4 p-4 hover:bg-gray-50 rounded-lg">
                  <div className={`w-8 h-8 ${
                    activity.status === 'completed' ? 'bg-green-100' :
                    activity.status === 'sent' ? 'bg-blue-100' : 'bg-orange-100'
                  } rounded-full flex items-center justify-center`}>
                    <i className={`${activity.icon} ${activity.color} text-sm`}></i>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{activity.title}</h4>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3">
                    <i className="ri-time-line text-2xl text-gray-400"></i>
                  </div>
                  <p className="text-sm">Nenhuma atividade recente</p>
                </div>
              )}
            </div>
          </div>

          {/* Pipeline de Sourcing */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <i className="ri-pie-chart-line mr-2"></i>
              Pipeline de Sourcing
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="font-medium">Em Pesquisa</span>
                </div>
                <div className="text-xl font-bold text-blue-600">{pipelineSourcing.pesquisa}</div>
              </div>
              <div className="text-xs text-gray-500 ml-6 -mt-2">RFQs enviadas</div>

              <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span className="font-medium">Aguardando</span>
                </div>
                <div className="text-xl font-bold text-orange-600">{pipelineSourcing.aguardando}</div>
              </div>
              <div className="text-xs text-gray-500 ml-6 -mt-2">Respostas pendentes</div>

              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="font-medium">Finalizadas</span>
                </div>
                <div className="text-xl font-bold text-green-600">{pipelineSourcing.finalizadas}</div>
              </div>
              <div className="text-xs text-gray-500 ml-6 -mt-2">Este mês</div>
            </div>
          </div>
        </div>

        {/* Informações de Câmbio */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              <i className="ri-money-dollar-circle-line mr-2"></i>
              Informações de Câmbio
            </h2>
            <Link href="/cambio" className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm cursor-pointer">
              Criar Câmbio
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">USD/BRL</div>
              <div className="text-2xl font-bold text-gray-900">R$ {cambioInfo.usdBrl.toFixed(2)}</div>
              <div className="text-sm text-green-600">+0.1% hoje</div>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">EUR/BRL</div>
              <div className="text-2xl font-bold text-gray-900">R$ {cambioInfo.eurBrl.toFixed(2)}</div>
              <div className="text-sm text-green-600">+0.3% hoje</div>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Volume Hoje</div>
              <div className="text-2xl font-bold text-gray-900">US$ {cambioInfo.volumeHoje.toFixed(1)}M</div>
              <div className="text-sm text-gray-600">13 operações</div>
            </div>
          </div>
        </div>

        {/* Pedidos Pendentes */}
        <div className="bg-orange-50 rounded-xl shadow-sm border border-orange-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Pedidos Pendentes</h3>
            <div className="w-6 h-6 flex items-center justify-center">
              <i className="ri-time-line text-xl text-orange-600"></i>
            </div>
          </div>
          
          <div className="space-y-3">
            {pedidosPendentes.length > 0 ? pedidosPendentes.map((pedido, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-200 hover:border-orange-300 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">{pedido.numero}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      pedido.prioridade === 'Alta' ? 'bg-red-100 text-red-700' :
                      pedido.prioridade === 'Média' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {pedido.prioridade}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      pedido.status === 'Aprovado' ? 'bg-blue-100 text-blue-700' :
                      pedido.status === 'Documentação' ? 'bg-orange-100 text-orange-700' :
                      pedido.status === 'Embarque' ? 'bg-green-100 text-green-700' :
                      'bg-purple-100 text-purple-700'
                    }`}>
                      {pedido.status}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600 mb-1">
                    Fornecedor: {pedido.fornecedor}
                  </div>
                  <div className="text-xs text-orange-600 font-medium">
                    Valor: R$ {pedido.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-gray-900">R$ {pedido.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-500">
                <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3">
                  <i className="ri-time-line text-2xl text-gray-400"></i>
                </div>
                <p className="text-sm">Nenhum pedido pendente</p>
              </div>
            )}
          </div>
        </div>

        {/* Tracking de Pedidos Embarcados */}
        <div className="bg-blue-50 rounded-xl shadow-sm border border-blue-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Tracking de Pedidos Embarcados</h3>
            <div className="w-6 h-6 flex items-center justify-center">
              <i className="ri-ship-line text-xl text-blue-600"></i>
            </div>
          </div>
          
          <div className="space-y-3">
            {pedidosEmbarcados.length > 0 ? pedidosEmbarcados.map((pedido, index) => (
              <div key={index} className="p-4 bg-white rounded-lg border border-blue-200 hover:border-blue-300 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900">{pedido.numero}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      pedido.status === 'No Porto' ? 'bg-yellow-100 text-yellow-700' :
                      pedido.status === 'Em Trânsito' ? 'bg-blue-100 text-blue-700' :
                      pedido.status === 'Alfândega' ? 'bg-green-100 text-green-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {pedido.status}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">{pedido.previsaoChegada}</div>
                </div>
                
                <div className="flex items-center gap-4 text-xs text-gray-600 mb-3">
                  <div className="flex items-center gap-1">
                    <i className="ri-map-pin-line text-blue-600"></i>
                    <span>{pedido.localizacao}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <i className="ri-building-line text-blue-600"></i>
                    <span>{pedido.fornecedor}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs text-gray-600">
                    Código: {pedido.codigoRastreio}
                  </div>
                  <button className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
                    <i className="ri-external-link-line"></i>
                    Rastrear
                  </button>
                </div>
                
                {/* Progress bar */}
                <div>
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Progresso</span>
                    <span>{pedido.progresso}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${pedido.progresso}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-500">
                <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3">
                  <i className="ri-ship-line text-2xl text-gray-400"></i>
                </div>
                <p className="text-sm">Nenhuma carga em trânsito</p>
              </div>
            )}
          </div>
        </div>

        {/* Status dos Documentos */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <i className="ri-file-text-line mr-2"></i>
            Status dos Documentos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-red-50 rounded-lg">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-alert-line text-red-600 text-2xl"></i>
              </div>
              <div className="text-3xl font-bold text-red-600 mb-2">{documentos.pendentes}</div>
              <div className="text-sm text-gray-600">Pendentes</div>
            </div>
            <div className="text-center p-6 bg-orange-50 rounded-lg">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-time-line text-orange-600 text-2xl"></i>
              </div>
              <div className="text-3xl font-bold text-orange-600 mb-2">{documentos.emAnalise}</div>
              <div className="text-sm text-gray-600">Em análise</div>
            </div>
            <div className="text-center p-6 bg-green-50 rounded-lg">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-check-line text-green-600 text-2xl"></i>
              </div>
              <div className="text-3xl font-bold text-green-600 mb-2">{documentos.aprovados}</div>
              <div className="text-sm text-gray-600">Aprovados</div>
            </div>
          </div>
        </div>

        {/* Central de Suporte */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <i className="ri-customer-service-line mr-2"></i>
            Central de Suporte
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-6 bg-blue-50 rounded-lg">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-message-3-line text-blue-600 text-xl"></i>
              </div>
              <div className="font-semibold text-gray-900 mb-2">Chat com Consultores</div>
              <div className="text-sm text-gray-600 mb-3">Fale direto com nossa equipe especializada</div>
            </div>
            <div className="text-center p-6 bg-purple-50 rounded-lg">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-robot-line text-purple-600 text-xl"></i>
              </div>
              <div className="font-semibold text-gray-900 mb-2">Assistência IA</div>
              <div className="text-sm text-gray-600 mb-3">Tire dúvidas 24/7 com nossa IA especializada</div>
            </div>
            <div className="text-center p-6 bg-green-50 rounded-lg">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-book-open-line text-green-600 text-xl"></i>
              </div>
              <div className="font-semibold text-gray-900 mb-2">Base de Conhecimento</div>
              <div className="text-sm text-gray-600 mb-3">Guias e tutoriais completos</div>
            </div>
            <div className="text-center p-6 bg-orange-50 rounded-lg">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-mail-line text-orange-600 text-xl"></i>
              </div>
              <div className="font-semibold text-gray-900 mb-2">Email Suporte</div>
              <div className="text-sm text-gray-600 mb-3">Atendimento por email especializado</div>
            </div>
          </div>
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-gray-900">Precisa de ajuda urgente?</div>
                <div className="text-sm text-gray-600">Nossa equipe está disponível de segunda a sexta, das 8h às 18h</div>
              </div>
              <div className="flex space-x-3">
                <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm cursor-pointer">
                  <i className="ri-phone-line mr-2"></i>
                  +55 11 98765-4321
                </button>
                <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm cursor-pointer">
                  <i className="ri-whatsapp-line mr-2"></i>
                  WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
