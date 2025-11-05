'use client'
import { useState, useMemo } from 'react'

interface FinancialDashboardProps {
  transactions: any[]
  invoices: any[]
  onRefresh: () => void
}

export default function FinancialDashboard({ transactions, invoices, onRefresh }: FinancialDashboardProps) {
  const [period, setPeriod] = useState('month')

  const BRL = (value: number) => 
    `R$ ${Number(value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const metrics = useMemo(() => {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()))

    const filterByPeriod = (items: any[]) => {
      if (period === 'week') {
        return items.filter(item => new Date(item.created_at) >= startOfWeek)
      }
      return items.filter(item => new Date(item.created_at) >= startOfMonth)
    }

    const periodTransactions = filterByPeriod(transactions)
    const periodInvoices = filterByPeriod(invoices)

    const totalEntradas = periodTransactions
      .filter(t => t.type === 'entrada')
      .reduce((sum, t) => sum + (t.amount || 0), 0)

    const totalSaidas = periodTransactions
      .filter(t => t.type === 'saida')
      .reduce((sum, t) => sum + (t.amount || 0), 0)

    const invoicesPendentes = periodInvoices
      .filter(i => i.status === 'pending')
      .reduce((sum, i) => sum + (i.total || 0), 0)

    const invoicesPagas = periodInvoices
      .filter(i => i.status === 'paid')
      .reduce((sum, i) => sum + (i.total || 0), 0)

    return {
      totalEntradas,
      totalSaidas,
      saldoLiquido: totalEntradas - totalSaidas,
      invoicesPendentes,
      invoicesPagas,
      totalTransacoes: periodTransactions.length
    }
  }, [transactions, invoices, period])

  const recentTransactions = transactions.slice(0, 5)
  const pendingInvoices = invoices.filter(i => i.status === 'pending').slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Filtro de período */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Visão Geral</h2>
        <div className="flex items-center space-x-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="week">Esta semana</option>
            <option value="month">Este mês</option>
          </select>
          <button
            onClick={onRefresh}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <i className="ri-refresh-line"></i>
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* Cards de métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Entradas</p>
              <p className="text-2xl font-bold text-green-600">{BRL(metrics.totalEntradas)}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-arrow-up-line text-green-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Saídas</p>
              <p className="text-2xl font-bold text-red-600">{BRL(metrics.totalSaidas)}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="ri-arrow-down-line text-red-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Saldo Líquido</p>
              <p className={`text-2xl font-bold ${metrics.saldoLiquido >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {BRL(metrics.saldoLiquido)}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              metrics.saldoLiquido >= 0 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <i className={`ri-wallet-line text-xl ${
                metrics.saldoLiquido >= 0 ? 'text-green-600' : 'text-red-600'
              }`}></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Cobranças Pendentes</p>
              <p className="text-2xl font-bold text-orange-600">{BRL(metrics.invoicesPendentes)}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-orange-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Cobranças Pagas</p>
              <p className="text-2xl font-bold text-blue-600">{BRL(metrics.invoicesPagas)}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-check-line text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Transações</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.totalTransacoes}</p>
            </div>
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <i className="ri-exchange-line text-gray-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Seções de atividades recentes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transações recentes */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Transações Recentes</h3>
            <i className="ri-history-line text-gray-400"></i>
          </div>
          <div className="space-y-3">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      transaction.type === 'entrada' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      <i className={`${
                        transaction.type === 'entrada' ? 'ri-arrow-up-line text-green-600' : 'ri-arrow-down-line text-red-600'
                      } text-sm`}></i>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{transaction.description || 'Transação'}</p>
                      <p className="text-sm text-gray-500">{transaction.category || 'Geral'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${
                      transaction.type === 'entrada' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'entrada' ? '+' : '-'}{BRL(transaction.amount)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(transaction.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">Nenhuma transação encontrada</p>
            )}
          </div>
        </div>

        {/* Cobranças pendentes */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Cobranças Pendentes</h3>
            <i className="ri-bill-line text-gray-400"></i>
          </div>
          <div className="space-y-3">
            {pendingInvoices.length > 0 ? (
              pendingInvoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <i className="ri-time-line text-orange-600 text-sm"></i>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">#{invoice.id.slice(0, 8)}</p>
                      <p className="text-sm text-gray-500">{invoice.client_name || 'Cliente'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-orange-600">{BRL(invoice.total)}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(invoice.due_date || invoice.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">Nenhuma cobrança pendente</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}