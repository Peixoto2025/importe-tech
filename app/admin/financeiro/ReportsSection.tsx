'use client'
import { useState, useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'

interface ReportsSectionProps {
  transactions: any[]
  invoices: any[]
}

export default function ReportsSection({ transactions, invoices }: ReportsSectionProps) {
  const [reportType, setReportType] = useState('monthly')
  const [exportFormat, setExportFormat] = useState('pdf')

  const BRL = (value: number) => 
    `R$ ${Number(value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const monthlyData = useMemo(() => {
    const months = []
    const now = new Date()
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      
      const monthTransactions = transactions.filter(t => 
        t.created_at.startsWith(monthKey)
      )
      
      const monthInvoices = invoices.filter(i => 
        i.created_at.startsWith(monthKey)
      )

      const entradas = monthTransactions
        .filter(t => t.type === 'entrada')
        .reduce((sum, t) => sum + t.amount, 0)
      
      const saidas = monthTransactions
        .filter(t => t.type === 'saida')
        .reduce((sum, t) => sum + t.amount, 0)

      const faturamento = monthInvoices
        .filter(i => i.status === 'paid')
        .reduce((sum, i) => sum + i.total, 0)

      months.push({
        month: date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
        entradas,
        saidas,
        faturamento,
        saldo: entradas - saidas
      })
    }
    
    return months
  }, [transactions, invoices])

  const categoryData = useMemo(() => {
    const categories = {}
    
    transactions.forEach(transaction => {
      const category = transaction.category || 'Outros'
      if (!categories[category]) {
        categories[category] = { name: category, entradas: 0, saidas: 0 }
      }
      
      if (transaction.type === 'entrada') {
        categories[category].entradas += transaction.amount
      } else {
        categories[category].saidas += transaction.amount
      }
    })
    
    return Object.values(categories)
  }, [transactions])

  const statusData = useMemo(() => {
    const statusCount = invoices.reduce((acc, invoice) => {
      const status = invoice.status
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {})

    const colors = {
      pending: '#f59e0b',
      paid: '#10b981',
      overdue: '#ef4444',
      cancelled: '#6b7280'
    }

    const labels = {
      pending: 'Pendente',
      paid: 'Pago',
      overdue: 'Vencido',
      cancelled: 'Cancelado'
    }

    return Object.entries(statusCount).map(([status, count]) => ({
      name: labels[status] || status,
      value: count,
      color: colors[status] || '#6b7280'
    }))
  }, [invoices])

  const handleExport = () => {
    const data = {
      periodo: reportType,
      gerado_em: new Date().toISOString(),
      resumo: {
        total_transacoes: transactions.length,
        total_entradas: transactions.filter(t => t.type === 'entrada').reduce((sum, t) => sum + t.amount, 0),
        total_saidas: transactions.filter(t => t.type === 'saida').reduce((sum, t) => sum + t.amount, 0),
        total_invoices: invoices.length,
        invoices_pagas: invoices.filter(i => i.status === 'paid').length,
        invoices_pendentes: invoices.filter(i => i.status === 'pending').length
      },
      dados_mensais: monthlyData,
      dados_categorias: categoryData
    }

    if (exportFormat === 'json') {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `relatorio-financeiro-${new Date().toISOString().split('T')[0]}.json`
      a.click()
    } else {
      // Para PDF, você pode integrar com uma biblioteca como jsPDF
      alert('Exportação em PDF será implementada em breve')
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Relatórios Financeiros</h2>
        <div className="flex items-center space-x-3">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="monthly">Mensal</option>
            <option value="quarterly">Trimestral</option>
            <option value="yearly">Anual</option>
          </select>
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="pdf">PDF</option>
            <option value="json">JSON</option>
          </select>
          <button
            onClick={handleExport}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <i className="ri-download-line"></i>
            <span>Exportar</span>
          </button>
        </div>
      </div>

      {/* Gráfico de fluxo de caixa */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Fluxo de Caixa (12 meses)</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => BRL(value)} />
              <Tooltip 
                formatter={(value, name) => [BRL(Number(value)), name]}
                labelFormatter={(label) => `Mês: ${label}`}
              />
              <Area 
                type="monotone" 
                dataKey="entradas" 
                stackId="1" 
                stroke="#10b981" 
                fill="#10b981" 
                fillOpacity={0.6}
                name="Entradas"
              />
              <Area 
                type="monotone" 
                dataKey="saidas" 
                stackId="2" 
                stroke="#ef4444" 
                fill="#ef4444" 
                fillOpacity={0.6}
                name="Saídas"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico por categoria */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Transações por Categoria</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis tickFormatter={(value) => BRL(value)} />
                <Tooltip 
                  formatter={(value, name) => [BRL(Number(value)), name]}
                />
                <Bar dataKey="entradas" fill="#10b981" name="Entradas" />
                <Bar dataKey="saidas" fill="#ef4444" name="Saídas" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico de status das cobranças */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Status das Cobranças</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Resumo executivo */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Resumo Executivo</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {BRL(transactions.filter(t => t.type === 'entrada').reduce((sum, t) => sum + t.amount, 0))}
            </div>
            <div className="text-sm text-gray-600 mt-1">Total de Entradas</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">
              {BRL(transactions.filter(t => t.type === 'saida').reduce((sum, t) => sum + t.amount, 0))}
            </div>
            <div className="text-sm text-gray-600 mt-1">Total de Saídas</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">
              {BRL(invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.total, 0))}
            </div>
            <div className="text-sm text-gray-600 mt-1">Faturamento Realizado</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">
              {BRL(invoices.filter(i => i.status === 'pending').reduce((sum, i) => sum + i.total, 0))}
            </div>
            <div className="text-sm text-gray-600 mt-1">A Receber</div>
          </div>
        </div>
      </div>

      {/* Tabela de performance mensal */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Performance Mensal</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mês</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entradas</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Saídas</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Faturamento</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Saldo</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {monthlyData.slice(-6).map((month, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {month.month}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                    {BRL(month.entradas)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                    {BRL(month.saidas)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-medium">
                    {BRL(month.faturamento)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <span className={month.saldo >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {BRL(month.saldo)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}