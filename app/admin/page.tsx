
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CreateUserForm from '@/components/admin/CreateUserForm';

interface KPIData {
  solicitacoesAbertas: { total: number; variacao: number };
  slaCompliance: { ultimos7: number; ultimos30: number; estouradas: number };
  backlogColaborador: { wipMedio: number; wipMaximo: number };
  pedidosAprovacao: { qtd: number; valor: number };
  fxPendente: { qtd: number; valorUSD: number };
  embarquesAtraso: { qtd: number; proximosETAs: number };
  docsPendentes: { qtd: number; porCliente: any[] };
  receitaPrevista: { fees: number; conversao: number };
}

interface FilaOperacional {
  triagem: any[];
  slaRisco: any[];
  aprovacoes: any[];
  logistica: any[];
  docs: any[];
}

interface SaudeEquipe {
  colaboradores: any[];
  slaGeral: { dentro: number; fora: number };
  timeline: any[];
}

interface DadosFinanceiros {
  pedidosAprovados: number;
  pipelineCotacao: number;
  fxExecutado: { usd: number; brl: number; spread: number };
  ptax: { valor: number; variacao: number };
}

export default function AdminDashboard() {
  const [kpis, setKpis] = useState<KPIData>({
    solicitacoesAbertas: { total: 47, variacao: 8.5 },
    slaCompliance: { ultimos7: 89.2, ultimos30: 91.8, estouradas: 6 },
    backlogColaborador: { wipMedio: 12.3, wipMaximo: 18 },
    pedidosAprovacao: { qtd: 23, valor: 1847000 },
    fxPendente: { qtd: 15, valorUSD: 284500 },
    embarquesAtraso: { qtd: 8, proximosETAs: 12 },
    docsPendentes: { qtd: 31, porCliente: [] },
    receitaPrevista: { fees: 127400, conversao: 62.3 }
  });

  const [filas, setFilas] = useState<FilaOperacional>({
    triagem: [
      { id: 'S2024-001', cliente: 'Tech Solutions Ltda', tempo: '28h', prioridade: 'alta' },
      { id: 'S2024-002', cliente: 'Industrial Corp', tempo: '31h', prioridade: 'média' },
      { id: 'S2024-003', cliente: 'Global Imports', tempo: '26h', prioridade: 'alta' }
    ],
    slaRisco: [
      { id: 'S2024-012', cliente: 'Premium Trading', diasRestantes: 1.2, plano: 'premium' },
      { id: 'S2024-015', cliente: 'Express Logistics', diasRestantes: 0.8, plano: 'standard' },
      { id: 'S2024-018', cliente: 'Fast Import', diasRestantes: 1.8, plano: 'premium' }
    ],
    aprovacoes: [
      { tipo: 'pedido', id: 'P2024-089', cliente: 'Tech Solutions', valor: 187400, dias: 3 },
      { tipo: 'fx', id: 'FX2024-045', cliente: 'Industrial Corp', valorUSD: 45000, cotacao: 5.42 },
      { tipo: 'pedido', id: 'P2024-091', cliente: 'Global Trade', valor: 298700, dias: 1 }
    ],
    logistica: [
      { tipo: 'etd', navio: 'MSC Lucinda', destino: 'Santos', data: '2024-03-15', status: 'confirmado' },
      { tipo: 'atraso', pedido: 'P2024-076', motivo: 'Documentação', dias: 5 },
      { tipo: 'desembaraco', processo: 'D2024-034', cliente: 'Premium Imports', prazo: '2 dias' }
    ],
    docs: [
      { cliente: 'New Client SA', tipo: 'onboarding', pendencias: ['Contrato Social', 'Procuração'] },
      { cliente: 'Fast Trade', tipo: 'câmbio', pendencias: ['Declaração Cambial'] },
      { cliente: 'Global Corp', tipo: 'compliance', pendencias: ['Due Diligence', 'KYC'] }
    ]
  });

  const [saudeEquipe, setSaudeEquipe] = useState<SaudeEquipe>({
    colaboradores: [
      { nome: 'Ana Silva', abertas: 14, vencidas: 2, leadTime: 3.2, sla: 91.5 },
      { nome: 'Carlos Santos', abertas: 18, vencidas: 1, leadTime: 2.8, sla: 94.2 },
      { nome: 'Marina Costa', abertas: 12, vencidas: 3, leadTime: 4.1, sla: 87.3 },
      { nome: 'Pedro Lima', abertas: 16, vencidas: 0, leadTime: 2.5, sla: 96.8 }
    ],
    slaGeral: { dentro: 91.2, fora: 8.8 },
    timeline: [
      { hora: '14:32', colaborador: 'Ana Silva', acao: 'Atualizou cotação', cliente: 'Tech Solutions' },
      { hora: '14:18', colaborador: 'Carlos Santos', acao: 'Aprovou documentação', cliente: 'Global Trade' },
      { hora: '13:45', colaborador: 'Marina Costa', acao: 'Enviou proposta', cliente: 'Premium Imports' }
    ]
  });

  const [financeiro, setFinanceiro] = useState<DadosFinanceiros>({
    pedidosAprovados: 2847300,
    pipelineCotacao: 1923400,
    fxExecutado: { usd: 187500, brl: 1014750, spread: 2.8 },
    ptax: { valor: 5.4127, variacao: -0.35 }
  });

  return (
    <div className="p-6 space-y-6">
      {/* KPIs Críticos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Solicitações Abertas</p>
              <p className="text-2xl font-bold text-gray-900">{kpis.solicitacoesAbertas.total}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">vs. semana passada</p>
              <p className={`text-sm font-medium ${kpis.solicitacoesAbertas.variacao > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {kpis.solicitacoesAbertas.variacao > 0 ? '+' : ''}{kpis.solicitacoesAbertas.variacao}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">SLA Compliance</p>
              <div className="flex items-center space-x-2">
                <p className="text-xl font-bold text-green-600">{kpis.slaCompliance.ultimos7}%</p>
                <span className="text-xs text-gray-400">7d</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Estouradas</p>
              <p className="text-lg font-bold text-red-600">{kpis.slaCompliance.estouradas}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Backlog/Colaborador</p>
              <p className="text-xl font-bold text-blue-600">{kpis.backlogColaborador.wipMedio}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Máximo</p>
              <p className="text-sm font-medium text-gray-700">{kpis.backlogColaborador.wipMaximo}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pedidos Aprovação</p>
              <p className="text-xl font-bold text-orange-600">{kpis.pedidosAprovacao.qtd}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Valor Total</p>
              <p className="text-sm font-medium text-gray-700">R$ {(kpis.pedidosAprovacao.valor / 1000).toFixed(0)}k</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">FX Pendente</p>
              <p className="text-xl font-bold text-purple-600">{kpis.fxPendente.qtd}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">USD Total</p>
              <p className="text-sm font-medium text-gray-700">${(kpis.fxPendente.valorUSD / 1000).toFixed(0)}k</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Embarques Atraso</p>
              <p className="text-xl font-bold text-red-600">{kpis.embarquesAtraso.qtd}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Próximos ETAs</p>
              <p className="text-sm font-medium text-gray-700">{kpis.embarquesAtraso.proximosETAs}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Docs Pendentes</p>
              <p className="text-xl font-bold text-yellow-600">{kpis.docsPendentes.qtd}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Clientes</p>
              <p className="text-sm font-medium text-gray-700">{filas.docs.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Receita Prevista</p>
              <p className="text-xl font-bold text-green-600">R$ {(kpis.receitaPrevista.fees / 1000).toFixed(0)}k</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Conversão</p>
              <p className="text-sm font-medium text-gray-700">{kpis.receitaPrevista.conversao}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Operações Agora */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">🚨 Triagem Urgente</h3>
          <div className="space-y-3">
            {filas.triagem.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                <div>
                  <p className="font-medium text-gray-900">{item.id}</p>
                  <p className="text-sm text-gray-600">{item.cliente}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-red-600">{item.tempo}</p>
                  <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                    item.prioridade === 'alta' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {item.prioridade}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">⏰ SLA em Risco</h3>
          <div className="space-y-3">
            {filas.slaRisco.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                <div>
                  <p className="font-medium text-gray-900">{item.id}</p>
                  <p className="text-sm text-gray-600">{item.cliente}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-orange-600">{item.diasRestantes}d restantes</p>
                  <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                    item.plano === 'premium' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {item.plano}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Aprovações */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">💰 Fila de Aprovações</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {filas.aprovacoes.map((item, index) => (
            <div key={index} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <span className={`inline-flex px-2 py-1 text-xs rounded-full font-medium ${
                  item.tipo === 'pedido' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'
                }`}>
                  {item.tipo.toUpperCase()}
                </span>
                <p className="text-sm font-medium text-gray-900">{item.id}</p>
              </div>
              <p className="text-sm text-gray-600 mb-2">{item.cliente}</p>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">
                  {item.tipo === 'pedido' ? `R$ ${(item.valor / 1000).toFixed(0)}k` : `$${(item.valorUSD / 1000).toFixed(0)}k`}
                </span>
                <span className="text-orange-600 font-medium">
                  {item.tipo === 'pedido' ? `${item.dias}d` : `R$ ${item.cotacao}`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Saúde da Equipe */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">👥 Performance da Equipe</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 text-gray-600">Colaborador</th>
                  <th className="text-center py-2 text-gray-600">Abertas</th>
                  <th className="text-center py-2 text-gray-600">Vencidas</th>
                  <th className="text-center py-2 text-gray-600">Lead Time</th>
                  <th className="text-center py-2 text-gray-600">SLA %</th>
                </tr>
              </thead>
              <tbody>
                {saudeEquipe.colaboradores.map((colaborador, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-3 font-medium text-gray-900">{colaborador.nome}</td>
                    <td className="text-center py-3">{colaborador.abertas}</td>
                    <td className="text-center py-3">
                      <span className={colaborador.vencidas > 0 ? 'text-red-600 font-medium' : 'text-gray-600'}>
                        {colaborador.vencidas}
                      </span>
                    </td>
                    <td className="text-center py-3">{colaborador.leadTime}d</td>
                    <td className="text-center py-3">
                      <span className={`font-medium ${colaborador.sla >= 95 ? 'text-green-600' : colaborador.sla >= 90 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {colaborador.sla}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">🕐 Timeline Global</h3>
          <div className="space-y-4">
            {saudeEquipe.timeline.map((evento, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{evento.colaborador}</p>
                    <span className="text-xs text-gray-500">{evento.hora}</span>
                  </div>
                  <p className="text-sm text-gray-600">{evento.acao}</p>
                  <p className="text-xs text-gray-500">{evento.cliente}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Logística */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">🚢 Logística & Embarques</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {filas.logistica.map((item, index) => (
            <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className={`inline-flex px-2 py-1 text-xs rounded-full font-medium ${
                  item.tipo === 'etd' ? 'bg-blue-100 text-blue-800' : 
                  item.tipo === 'atraso' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {item.tipo.toUpperCase()}
                </span>
                <p className="text-xs text-gray-500">
                  {item.data || `${item.dias}d` || item.prazo}
                </p>
              </div>
              <p className="text-sm font-medium text-gray-900">
                {item.navio || item.pedido || item.processo}
              </p>
              <p className="text-sm text-gray-600">
                {item.destino || item.motivo || item.cliente}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Financeiro */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">💵 Resumo Financeiro</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-sm font-medium text-gray-600">Pedidos Aprovados (mês)</span>
              <span className="text-lg font-bold text-green-600">R$ {(financeiro.pedidosAprovados / 1000000).toFixed(1)}M</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-sm font-medium text-gray-600">Pipeline em Cotação</span>
              <span className="text-lg font-bold text-blue-600">R$ {(financeiro.pipelineCotacao / 1000000).toFixed(1)}M</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="text-sm font-medium text-gray-600">FX Executado (mês)</span>
              <span className="text-lg font-bold text-purple-600">${(financeiro.fxExecutado.usd / 1000).toFixed(0)}k</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">📋 Docs & Compliance</h3>
          <div className="space-y-3">
            {filas.docs.map((item, index) => (
              <div key={index} className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-gray-900">{item.cliente}</p>
                  <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                    item.tipo === 'onboarding' ? 'bg-blue-100 text-blue-800' :
                    item.tipo === 'câmbio' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {item.tipo}
                  </span>
                </div>
                <div className="space-y-1">
                  {item.pendencias.map((pendencia, idx) => (
                    <p key={idx} className="text-xs text-gray-600">• {pendencia}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PTAX Reference */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">PTAX Hoje</p>
            <p className="text-xl font-bold text-gray-900">R$ {financeiro.ptax.valor}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Variação Semanal</p>
            <p className={`text-sm font-medium ${financeiro.ptax.variacao < 0 ? 'text-green-600' : 'text-red-600'}`}>
              {financeiro.ptax.variacao}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
