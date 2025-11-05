'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase-client'
import ResultsDisplay from '@/app/calculadora-viabilidade/components/ResultsDisplay'

export default function SimulacaoDetalhe({ simulacaoId }: { simulacaoId: string }) {
  const router = useRouter()
  const [simulacao, setSimulacao] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    carregarSimulacao()
  }, [simulacaoId])

  const carregarSimulacao = async () => {
    try {
      const { data, error } = await supabase
        .from('simulacoes_viabilidade')
        .select('*')
        .eq('id', simulacaoId)
        .single()

      if (error) throw error

      if (!data) {
        setError('Simulação não encontrada')
        return
      }

      setSimulacao(data)
    } catch (error) {
      console.error('Erro ao carregar simulação:', error)
      setError('Erro ao carregar simulação')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <i className="ri-loader-4-line text-4xl text-blue-600 animate-spin mb-4"></i>
          <p className="text-gray-600">Carregando simulação...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <i className="ri-error-warning-line text-4xl text-red-600 mb-4"></i>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Simulação não encontrada</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button onClick={() => router.push('/calculadora-viabilidade')}>
            <i className="ri-arrow-left-line mr-2"></i>
            Voltar para Calculadora
          </Button>
        </div>
      </div>
    )
  }

  if (!simulacao) return null

  return (
    <div className="mx-auto max-w-7xl p-4">
      {/* Cabeçalho */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{simulacao.nome_simulacao}</h1>
            <p className="text-gray-600">
              Simulação criada em {new Date(simulacao.created_at).toLocaleDateString('pt-BR')}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => router.push('/calculadora-viabilidade')}
          >
            <i className="ri-arrow-left-line mr-2"></i>
            Nova Simulação
          </Button>
        </div>
      </div>

      {/* Informações do Produto */}
      <Card className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <i className="ri-box-line text-blue-600 mr-2"></i>
          Informações do Produto
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600">NCM</label>
            <p className="text-lg font-semibold text-gray-900">{simulacao.ncm}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600">Descrição</label>
            <p className="text-lg font-semibold text-gray-900">{simulacao.descricao_produto}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600">Preço Unitário</label>
            <p className="text-lg font-semibold text-gray-900">
              US$ {simulacao.dados_entrada.precoUnitarioUsd?.toFixed(2)}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600">Quantidade</label>
            <p className="text-lg font-semibold text-gray-900">
              {simulacao.dados_entrada.quantidade?.toLocaleString('pt-BR')} unidades
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600">Peso Total</label>
            <p className="text-lg font-semibold text-gray-900">
              {simulacao.dados_entrada.pesoTotalKg?.toFixed(2)} kg
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600">Volume Total</label>
            <p className="text-lg font-semibold text-gray-900">
              {simulacao.dados_entrada.volumeTotalCbm?.toFixed(2)} m³
            </p>
          </div>
        </div>
      </Card>

      {/* Resultados */}
      <ResultsDisplay 
        resultados={simulacao.resultados} 
        dados={simulacao.dados_entrada}
        isSharedView={true}
      />

      {/* Informações de Compartilhamento */}
      <Card className="mt-6">
        <div className="text-center py-8">
          <i className="ri-share-line text-4xl text-blue-600 mb-4"></i>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Simulação Compartilhada</h3>
          <p className="text-gray-600 mb-4">
            Esta é uma visualização pública da simulação de viabilidade
          </p>
          <Button onClick={() => router.push('/calculadora-viabilidade')}>
            <i className="ri-calculator-line mr-2"></i>
            Criar Minha Simulação
          </Button>
        </div>
      </Card>

      {/* Disclaimer */}
      <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <div className="flex items-start">
          <i className="ri-information-line text-yellow-600 mr-3 mt-1"></i>
          <div>
            <h4 className="font-medium text-yellow-800 mb-1">Aviso Importante</h4>
            <p className="text-sm text-yellow-700">
              Esta é uma análise preliminar baseada em dados estimados. É necessário verificar 
              com um especialista em comércio exterior antes de tomar decisões comerciais.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}