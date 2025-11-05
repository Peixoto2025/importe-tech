'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase-client'
import { BRL, formatPercent } from '@/lib/money'

interface CostDefault {
  key: string
  label: string
  amount: number
  mode: string
}

export default function CustosPage() {
  const [costs, setCosts] = useState<CostDefault[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCosts()
  }, [])

  const loadCosts = async () => {
    try {
      const { data } = await supabase
        .from('ref_cost_defaults')
        .select('*')
        .order('key')
      setCosts(data || [])
    } finally {
      setLoading(false)
    }
  }

  const saveCost = async (index: number, value: number) => {
    const cost = costs[index]
    
    await supabase
      .from('ref_cost_defaults')
      .update({ amount: value })
      .eq('key', cost.key)
    
    const updatedCosts = [...costs]
    updatedCosts[index].amount = value
    setCosts(updatedCosts)
  }

  if (loading) {
    return (
      <div className="p-4 max-w-3xl mx-auto">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4 w-48"></div>
          {[...Array(7)].map((_, i) => (
            <div key={i} className="flex gap-2 items-center border-b py-3">
              <div className="h-4 bg-gray-200 rounded w-48"></div>
              <div className="h-8 bg-gray-200 rounded w-44"></div>
              <div className="h-3 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Custos Padrão</h1>
        <p className="text-gray-600">Configure os valores padrão utilizados nos cálculos de viabilidade</p>
      </div>

      <div className="bg-white rounded-lg border shadow-sm">
        <div className="p-4 border-b bg-gray-50">
          <div className="flex gap-2 text-sm font-medium text-gray-700">
            <div className="w-48">Item</div>
            <div className="w-44">Valor</div>
            <div className="w-16">Tipo</div>
            <div className="flex-1">Formato</div>
          </div>
        </div>

        <div className="divide-y">
          {costs.map((cost, index) => (
            <div key={cost.key} className="p-4 flex gap-2 items-center hover:bg-gray-50">
              <div className="w-48">
                <div className="font-medium text-gray-900">{cost.label}</div>
                <div className="text-xs text-gray-500">{cost.key}</div>
              </div>
              
              <div className="w-44">
                <input
                  type="number"
                  step={cost.mode === 'percent' ? '0.001' : '1'}
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  defaultValue={cost.amount ?? ''}
                  onBlur={(e) => saveCost(index, parseFloat(e.target.value) || 0)}
                />
              </div>
              
              <div className="w-16">
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                  cost.mode === 'percent' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {cost.mode === 'percent' ? '%' : 'R$'}
                </span>
              </div>
              
              <div className="flex-1 text-sm text-gray-600">
                {cost.mode === 'percent' 
                  ? formatPercent(cost.amount)
                  : BRL(cost.amount)
                }
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="font-medium text-blue-900 mb-2">
          <i className="ri-information-line w-4 h-4 inline mr-1"></i>
          Como funciona
        </h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Valores percentuais:</strong> aplicados sobre o valor FOB ou base de cálculo</li>
          <li>• <strong>Valores fixos:</strong> adicionados diretamente ao custo total</li>
          <li>• <strong>Alterações:</strong> entram em vigor imediatamente nos novos cálculos</li>
        </ul>
      </div>
    </div>
  )
}