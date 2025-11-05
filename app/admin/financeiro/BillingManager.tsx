'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase-client'

interface BillingManagerProps {
  clients: any[]
  invoices: any[]
  setInvoices: (invoices: any[]) => void
}

export default function BillingManager({ clients, invoices, setInvoices }: BillingManagerProps) {
  const [showModal, setShowModal] = useState(false)
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  const [formData, setFormData] = useState({
    client_id: '',
    description: '',
    amount: '',
    due_date: '',
    items: [{ description: '', quantity: 1, unit_price: 0 }]
  })

  const BRL = (value: number) => 
    `R$ ${Number(value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const selectedClient = clients.find(c => c.id === formData.client_id)
      const total = formData.items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)

      const invoiceData = {
        client_id: formData.client_id,
        client_name: selectedClient?.name,
        client_email: selectedClient?.email,
        client_phone: selectedClient?.phone,
        description: formData.description,
        total: total,
        due_date: formData.due_date,
        status: 'pending',
        items: formData.items
      }

      const { data, error } = await supabase
        .from('finance_invoice')
        .insert([invoiceData])
        .select()

      if (error) throw error

      setInvoices([data[0], ...invoices])
      setShowModal(false)
      setFormData({
        client_id: '',
        description: '',
        amount: '',
        due_date: '',
        items: [{ description: '', quantity: 1, unit_price: 0 }]
      })

      alert('Cobrança criada com sucesso!')
    } catch (error) {
      console.error('Erro ao criar cobrança:', error)
      alert('Erro ao criar cobrança')
    }
  }

  const handleStatusUpdate = async (invoiceId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('finance_invoice')
        .update({ status: newStatus })
        .eq('id', invoiceId)

      if (error) throw error

      setInvoices(invoices.map(inv => 
        inv.id === invoiceId ? { ...inv, status: newStatus } : inv
      ))
    } catch (error) {
      console.error('Erro ao atualizar status:', error)
      alert('Erro ao atualizar status')
    }
  }

  const generateWhatsAppMessage = (invoice: any) => {
    const message = `Olá ${invoice.client_name}!

📋 *Cobrança Pendente*
🆔 Número: #${invoice.id.slice(0, 8)}
💰 Valor: ${BRL(invoice.total)}
📅 Vencimento: ${new Date(invoice.due_date).toLocaleDateString('pt-BR')}

📝 Descrição: ${invoice.description}

Para efetuar o pagamento, entre em contato conosco.

Obrigado!`

    return encodeURIComponent(message)
  }

  const sendWhatsApp = (invoice: any) => {
    const phone = invoice.client_phone?.replace(/\D/g, '')
    if (!phone) {
      alert('Cliente não possui telefone cadastrado')
      return
    }

    const message = generateWhatsAppMessage(invoice)
    const whatsappUrl = `https://wa.me/55${phone}?text=${message}`
    window.open(whatsappUrl, '_blank')
  }

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { description: '', quantity: 1, unit_price: 0 }]
    })
  }

  const removeItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index)
    })
  }

  const updateItem = (index: number, field: string, value: any) => {
    const updatedItems = formData.items.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    )
    setFormData({ ...formData, items: updatedItems })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'overdue': return 'bg-red-100 text-red-800'
      case 'cancelled': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid': return 'Pago'
      case 'pending': return 'Pendente'
      case 'overdue': return 'Vencido'
      case 'cancelled': return 'Cancelado'
      default: return status
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Gestão de Cobranças</h2>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <i className="ri-add-line"></i>
          <span>Nova Cobrança</span>
        </button>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Pendente</p>
              <p className="text-2xl font-bold text-yellow-600">
                {BRL(invoices.filter(i => i.status === 'pending').reduce((sum, i) => sum + i.total, 0))}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-yellow-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Pago</p>
              <p className="text-2xl font-bold text-green-600">
                {BRL(invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.total, 0))}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Vencidas</p>
              <p className="text-2xl font-bold text-red-600">
                {invoices.filter(i => i.status === 'overdue' || (i.status === 'pending' && new Date(i.due_date) < new Date())).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="ri-alarm-warning-line text-red-600 text-xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Cobranças</p>
              <p className="text-2xl font-bold text-gray-900">{invoices.length}</p>
            </div>
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <i className="ri-bill-line text-gray-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de cobranças */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Cobranças ({invoices.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descrição</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vencimento</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                    #{invoice.id.slice(0, 8)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{invoice.client_name}</div>
                      <div className="text-sm text-gray-500">{invoice.client_email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                    {invoice.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {BRL(invoice.total)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(invoice.due_date).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                      {getStatusLabel(invoice.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      {invoice.status === 'pending' && (
                        <>
                          <button
                            onClick={() => sendWhatsApp(invoice)}
                            className="text-green-600 hover:text-green-900"
                            title="Cobrar via WhatsApp"
                          >
                            <i className="ri-whatsapp-line text-lg"></i>
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(invoice.id, 'paid')}
                            className="text-blue-600 hover:text-blue-900"
                            title="Marcar como pago"
                          >
                            <i className="ri-check-line text-lg"></i>
                          </button>
                        </>
                      )}
                      <div className="relative">
                        <select
                          value={invoice.status}
                          onChange={(e) => handleStatusUpdate(invoice.id, e.target.value)}
                          className="text-sm border border-gray-300 rounded px-2 py-1 pr-8"
                        >
                          <option value="pending">Pendente</option>
                          <option value="paid">Pago</option>
                          <option value="overdue">Vencido</option>
                          <option value="cancelled">Cancelado</option>
                        </select>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de nova cobrança */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Nova Cobrança</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cliente</label>
                <select
                  value={formData.client_id}
                  onChange={(e) => setFormData({...formData, client_id: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecione um cliente</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>
                      {client.name} - {client.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descrição da cobrança"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Data de Vencimento</label>
                <input
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Itens</label>
                  <button
                    type="button"
                    onClick={addItem}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    + Adicionar item
                  </button>
                </div>
                
                {formData.items.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 mb-2">
                    <div className="col-span-5">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        placeholder="Descrição do item"
                        required
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value))}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        placeholder="Qtd"
                        min="1"
                        required
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        step="0.01"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value))}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        placeholder="Preço unit."
                        required
                      />
                    </div>
                    <div className="col-span-1">
                      <span className="text-sm text-gray-600">
                        {BRL(item.quantity * item.unit_price)}
                      </span>
                    </div>
                    <div className="col-span-1">
                      {formData.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                
                <div className="text-right mt-2">
                  <span className="text-lg font-semibold">
                    Total: {BRL(formData.items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0))}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Criar Cobrança
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}