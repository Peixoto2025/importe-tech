'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase-client'
import { useSafeState, useAsyncEffect } from '@/lib/hooks/safeAsync'
import FinancialDashboard from './FinancialDashboard'
import TransactionManager from './TransactionManager'
import BillingManager from './BillingManager'
import ReportsSection from './ReportsSection'

export default function AdminFinanceiroPage() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [transactions, setTransactions] = useSafeState<any[]>([])
  const [invoices, setInvoices] = useSafeState<any[]>([])
  const [clients, setClients] = useSafeState<any[]>([])
  const [loading, setLoading] = useSafeState(true)

  useAsyncEffect(async (aborted) => {
    try {
      const [transactionsRes, invoicesRes, clientsRes] = await Promise.all([
        supabase.from('finance_transactions').select('*').order('created_at', { ascending: false }),
        supabase.from('finance_invoice').select('*').order('created_at', { ascending: false }),
        supabase.from('users').select('id, name, email, phone').eq('role', 'client')
      ])

      if (aborted()) return

      if (!transactionsRes.error) setTransactions(transactionsRes.data || [])
      if (!invoicesRes.error) setInvoices(invoicesRes.data || [])
      if (!clientsRes.error) setClients(clientsRes.data || [])
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'ri-dashboard-line' },
    { id: 'transactions', label: 'Transações', icon: 'ri-exchange-line' },
    { id: 'billing', label: 'Cobranças', icon: 'ri-bill-line' },
    { id: 'reports', label: 'Relatórios', icon: 'ri-bar-chart-line' }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Controle Financeiro</h1>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Sistema ativo</span>
        </div>
      </div>

      {/* Navegação por abas */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <i className={`${tab.icon} text-lg`}></i>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Conteúdo das abas */}
      <div className="mt-6">
        {activeTab === 'dashboard' && (
          <FinancialDashboard 
            transactions={transactions} 
            invoices={invoices}
            onRefresh={() => window.location.reload()}
          />
        )}
        
        {activeTab === 'transactions' && (
          <TransactionManager 
            transactions={transactions}
            setTransactions={setTransactions}
          />
        )}
        
        {activeTab === 'billing' && (
          <BillingManager 
            clients={clients}
            invoices={invoices}
            setInvoices={setInvoices}
          />
        )}
        
        {activeTab === 'reports' && (
          <ReportsSection 
            transactions={transactions}
            invoices={invoices}
          />
        )}
      </div>
    </div>
  )
}