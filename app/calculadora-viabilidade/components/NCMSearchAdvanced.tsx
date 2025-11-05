
'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { lookupNCM, searchNCM, type NcmInfo } from '@/lib/data/ncm'

interface NCMSearchAdvancedProps {
  value: string
  description: string
  onSelect: (ncmData: any) => void
  onUnitSelect?: (unit: string) => void
  manualTaxes?: boolean
  onManualTaxesChange?: (manual: boolean) => void
}

export default function NCMSearchAdvanced({ 
  value, 
  description, 
  onSelect, 
  onUnitSelect,
  manualTaxes = false,
  onManualTaxesChange 
}: NCMSearchAdvancedProps) {
  const [searchTerm, setSearchTerm] = useState(value)
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [ncmInfo, setNcmInfo] = useState<NcmInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedUnit, setSelectedUnit] = useState('')
  const [lastProcessedNCM, setLastProcessedNCM] = useState('')
  const [dataSource, setDataSource] = useState<'online' | 'cache' | 'fallback' | ''>('')
  
  const searchRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Formatação visual do NCM
  const formatNCM = (ncm: string): string => {
    const clean = ncm.replace(/\D/g, '')
    if (clean.length >= 8) {
      return `${clean.slice(0,4)}.${clean.slice(4,6)}.${clean.slice(6,8)}`
    }
    return clean
  }

  // Função memoizada para criar dados do NCM com informações expandidas
  const createNCMData = useCallback((info: NcmInfo, desc: string) => {
    // Informações expandidas baseadas no NCM para descrição personalizada
    let descricaoPersonalizada = desc
    
    if (!desc || desc.trim() === '') {
      // Se não há descrição, criar uma baseada no NCM e informações disponíveis
      const ncmClean = info.ncm.replace(/\D/g, '')
      const categoria = getNCMCategory(ncmClean)
      const caracteristicas = getProductCharacteristics(info)
      
      descricaoPersonalizada = `${info.descricao}${categoria ? ` - ${categoria}` : ''}${caracteristicas ? ` ${caracteristicas}` : ''}`
    }

    // Limpar NCM para categorização
    const ncmClean = info.ncm.replace(/\D/g, '')

    return {
      ncm: info.ncm,
      descricao: descricaoPersonalizada,
      aliquotas: {
        ii: info.ii || 0,
        ipi: info.ipi || 0,
        pis: info.pis || 2.1,
        cofins: info.cofins || 9.65
      },
      unidade: info.utrib_abrev || '',
      vigencia: {
        inicio: info.vig_inicio,
        fim: info.vig_fim
      },
      fonte: dataSource,
      categoria: getNCMCategory(ncmClean),
      aplicacao: getProductApplication(ncmClean)
    }
  }, [dataSource])

  // Função para obter categoria do produto baseada no NCM
  const getNCMCategory = (ncm: string): string => {
    const codigo = ncm.slice(0, 2)
    const categorias: Record<string, string> = {
      '84': 'Máquinas e Equipamentos Mecânicos',
      '85': 'Máquinas, Aparelhos e Material Elétrico',
      '87': 'Veículos Automóveis e Autopeças',
      '90': 'Instrumentos de Ótica, Medição e Precisão',
      '94': 'Móveis e Artigos de Mobiliário',
      '72': 'Ferro Fundido, Ferro e Aço',
      '39': 'Plásticos e suas Obras',
      '73': 'Obras de Ferro Fundido, Ferro ou Aço',
      '76': 'Alumínio e suas Obras',
      '61': 'Vestuário e Acessórios de Malha',
      '62': 'Vestuário e Acessórios Exceto de Malha'
    }
    return categorias[codigo] || ''
  }

  // Função para obter características do produto
  const getProductCharacteristics = (info: NcmInfo): string => {
    const caracteristicas = []
    
    if (info.utrib_abrev) {
      caracteristicas.push(`Unidade: ${info.utrib_abrev}`)
    }
    
    if (info.ii && info.ii > 0) {
      caracteristicas.push(`Tributação II: ${info.ii}%`)
    }
    
    return caracteristicas.length > 0 ? `(${caracteristicas.join(', ')})` : ''
  }

  // Função para obter aplicação típica do produto
  const getProductApplication = (ncm: string): string => {
    const aplicacoes: Record<string, string> = {
      '8541': 'Componentes eletrônicos para indústria de tecnologia',
      '8542': 'Circuitos integrados para equipamentos eletrônicos',
      '8471': 'Equipamentos de informática e processamento de dados',
      '8517': 'Aparelhos de transmissão e comunicação',
      '9401': 'Assentos para uso residencial e comercial',
      '8708': 'Peças e acessórios para veículos automotivos'
    }
    
    for (const [codigo, aplicacao] of Object.entries(aplicacoes)) {
      if (ncm.startsWith(codigo)) {
        return aplicacao
      }
    }
    return ''
  }

  // Auto-lookup quando NCM tiver 8 dígitos - com proteção contra loop
  useEffect(() => {
    const cleanNCM = searchTerm.replace(/\D/g, '')
    
    // Só processar se:
    // 1. NCM tem 8 dígitos
    // 2. É diferente do último processado
    // 3. Não está em modo manual
    if (cleanNCM.length !== 8 || cleanNCM === lastProcessedNCM) {
      if (cleanNCM.length !== 8) {
        setNcmInfo(null)
        setLastProcessedNCM('')
        setDataSource('')
      }
      return
    }

    let cancel = false
    setIsLoading(true)
    setLastProcessedNCM(cleanNCM)

    const performLookup = async () => {
      try {
        // Primeiro tenta APIs oficiais, depois fallback para Supabase
        let source: 'online' | 'cache' | 'fallback' = 'online'
        
        const info = await lookupNCM(cleanNCM)
        if (cancel || !info) {
          setIsLoading(false)
          return
        }
        
        // Determinar fonte dos dados
        if (info.fonte) {
          setDataSource(info.fonte as 'online' | 'cache' | 'fallback')
        } else {
          setDataSource('fallback')
        }
        
        setNcmInfo(info)
        setSelectedUnit(info.utrib_abrev || '')
        
        // Só aplicar alíquotas se não estiver em modo manual
        if (!manualTaxes) {
          const ncmData = createNCMData(info, description)
          onSelect(ncmData)
        }
      } catch (error) {
        console.error('Erro no lookup NCM:', error)
        setNcmInfo(null)
        setDataSource('')
      } finally {
        setIsLoading(false)
      }
    }

    performLookup()
    return () => { cancel = true }
  }, [searchTerm, lastProcessedNCM, manualTaxes, description, onSelect, createNCMData])

  // Busca por texto
  const performSearch = async (query: string) => {
    if (!query || query.length < 3) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      const results = await searchNCM(query)
      setSearchResults(results)
      setShowResults(true)
    } catch (error) {
      console.error('Erro na busca NCM:', error)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  // Debounce da busca
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm !== value && searchTerm.length >= 3) {
        performSearch(searchTerm)
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchTerm, value])

  // Selecionar NCM da busca
  const selectFromSearch = (item: any) => {
    setSearchTerm(item.ncm)
    setSearchResults([])
    setShowResults(false)
    setLastProcessedNCM('') // Reset para permitir novo lookup
    
    const ncmData = {
      ncm: item.ncm,
      descricao: item.descricao,
      aliquotas: {
        ii: item.ii || 0,
        ipi: item.ipi || 0,
        pis: item.pis || 2.1,
        cofins: item.cofins || 9.65
      },
      unidade: item.utrib_abrev || '',
      vigencia: {
        inicio: item.vig_inicio,
        fim: item.vig_fim
      }
    }
    
    // Não sobrescrever se estiver em modo manual
    if (!manualTaxes) {
      onSelect(ncmData)
    }
  }

  // Alternar unidade sugerida
  const handleUnitChange = (unit: string) => {
    setSelectedUnit(unit)
    if (onUnitSelect) {
      onUnitSelect(unit)
    }
  }

  // Click fora para fechar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Handler para mudança na descrição - sem causar loop
  const handleDescriptionChange = useCallback((newDescription: string) => {
    if (ncmInfo) {
      const ncmData = createNCMData(ncmInfo, newDescription)
      onSelect(ncmData)
    } else {
      onSelect({ 
        ncm: searchTerm, 
        descricao: newDescription,
        aliquotas: { ii: 0, ipi: 0, pis: 2.1, cofins: 9.65 }
      })
    }
  }, [ncmInfo, searchTerm, onSelect, createNCMData])

  // Verificar se NCM está descontinuado
  const isDiscontinued = ncmInfo?.vig_fim && new Date(ncmInfo.vig_fim) < new Date()

  // Ícone e cor da fonte de dados
  const getSourceInfo = () => {
    switch (dataSource) {
      case 'online':
        return { icon: 'ri-global-line', color: 'text-green-600', label: 'Dados oficiais online' }
      case 'cache':
        return { icon: 'ri-time-line', color: 'text-yellow-600', label: 'Dados em cache (24h)' }
      case 'fallback':
        return { icon: 'ri-database-2-line', color: 'text-blue-600', label: 'Dados internos do sistema Importe Tech' }
      default:
        return { icon: 'ri-question-line', color: 'text-gray-600', label: 'Fonte não identificada' }
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <i className="ri-barcode-line text-blue-600 mr-2"></i>
          Código NCM e Classificação
        </h2>
        
        {onManualTaxesChange && (
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={manualTaxes}
              onChange={(e) => onManualTaxesChange(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Alíquotas manuais</span>
          </label>
        )}
      </div>

      <div ref={searchRef} className="relative mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          NCM (8 dígitos) *
        </label>
        
        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={formatNCM(searchTerm)}
              onChange={(e) => {
                const cleaned = e.target.value.replace(/\D/g, '')
                setSearchTerm(cleaned)
                if (cleaned.length >= 3) {
                  setShowResults(true)
                }
              }}
              onFocus={() => {
                if (searchResults.length > 0) {
                  setShowResults(true)
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="0000.00.00 ou descrição do produto..."
              maxLength={10}
            />
            
            {(isSearching || isLoading) && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <i className="ri-loader-4-line animate-spin text-blue-600"></i>
              </div>
            )}
          </div>
          
          <Button
            type="button"
            variant="outline"
            onClick={() => performSearch(searchTerm)}
            disabled={isSearching || !searchTerm.trim()}
            className="whitespace-nowrap"
          >
            <i className="ri-search-line mr-1"></i>
            Buscar
          </Button>
        </div>

        {/* Resultados da busca */}
        {showResults && searchResults.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-y-auto">
            {searchResults.map((item, index) => (
              <div
                key={`${item.ncm}-${index}`}
                onClick={() => selectFromSearch(item)}
                className="p-3 cursor-pointer border-b border-gray-100 last:border-b-0 hover:bg-blue-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-semibold text-blue-900 text-sm">
                      NCM {formatNCM(item.ncm)}
                    </div>
                    <div className="text-gray-700 text-sm mt-1 line-clamp-2">
                      {item.descricao}
                    </div>
                    {item.utrib_abrev && (
                      <div className="text-xs text-gray-500 mt-1">
                        Unidade: {item.utrib_abrev}
                      </div>
                    )}
                  </div>
                  <div className="ml-3 text-xs text-gray-500 space-y-1">
                    <div>II: {item.ii || 0}%</div>
                    <div>IPI: {item.ipi || 0}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Informações do NCM encontrado */}
      {ncmInfo && (
        <div className="space-y-4">
          {/* Aviso de NCM descontinuado */}
          {isDiscontinued && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <i className="ri-error-warning-line text-red-600 mr-2"></i>
                <div>
                  <div className="font-medium text-red-800">NCM Descontinuado</div>
                  <div className="text-sm text-red-700">
                    Este NCM teve vigência encerrada em {new Date(ncmInfo.vig_fim!).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Informações básicas com fonte de dados */}
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex items-start flex-1">
                <i className="ri-check-line text-green-600 mr-2 mt-0.5"></i>
                <div className="flex-1">
                  <div className="font-medium text-green-800">
                    NCM {formatNCM(ncmInfo.ncm)} - Encontrado
                  </div>
                  <div className="text-sm text-green-700 mt-1">
                    {ncmInfo.descricao}
                  </div>
                  
                  {/* Alíquotas */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                    <div className="text-xs">
                      <span className="font-medium">II:</span> {ncmInfo.ii || 0}%
                    </div>
                    <div className="text-xs">
                      <span className="font-medium">IPI:</span> {ncmInfo.ipi || 0}%
                    </div>
                    <div className="text-xs">
                      <span className="font-medium">PIS:</span> {ncmInfo.pis || 2.1}%
                    </div>
                    <div className="text-xs">
                      <span className="font-medium">COFINS:</span> {ncmInfo.cofins || 9.65}%
                    </div>
                  </div>

                  {/* Vigência */}
                  {ncmInfo.vig_inicio && (
                    <div className="text-xs text-green-600 mt-2">
                      Vigência: {new Date(ncmInfo.vig_inicio).toLocaleDateString('pt-BR')} 
                      {ncmInfo.vig_fim && ` até ${new Date(ncmInfo.vig_fim).toLocaleDateString('pt-BR')}`}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Indicador de fonte de dados */}
              {dataSource && (
                <div className="ml-3 flex items-center">
                  <div className={`flex items-center text-xs ${getSourceInfo().color}`}>
                    <i className={`${getSourceInfo().icon} mr-1`}></i>
                    <span className="font-medium">{getSourceInfo().label}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Unidade tributária */}
          {ncmInfo.utrib_abrev && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-blue-800">
                    Unidade sugerida: {ncmInfo.utrib_abrev}
                  </div>
                  {ncmInfo.utrib_desc && (
                    <div className="text-sm text-blue-700 mt-1">
                      {ncmInfo.utrib_desc}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={selectedUnit}
                    onChange={(e) => handleUnitChange(e.target.value)}
                    placeholder="Unidade"
                    className="w-20 px-2 py-1 text-sm border border-blue-300 rounded focus:ring-1 focus:ring-blue-500"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleUnitChange(ncmInfo.utrib_abrev || '')}
                    className="text-xs whitespace-nowrap"
                  >
                    Usar Sugerida
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Aviso sobre alíquotas manuais */}
          {manualTaxes && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center">
                <i className="ri-lock-line text-yellow-600 mr-2"></i>
                <div className="text-sm text-yellow-800">
                  <span className="font-medium">Modo manual ativo:</span> As alíquotas não serão sobrescritas em novos lookups
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Nenhum resultado */}
      {showResults && searchResults.length === 0 && searchTerm.length >= 3 && !isSearching && (
        <div className="p-4 text-center text-gray-500 border border-gray-200 rounded-lg">
          <i className="ri-search-line text-2xl mb-2"></i>
          <div className="text-sm">
            Nenhum NCM encontrado para "{searchTerm}"
          </div>
          <div className="text-xs mt-2 text-blue-600">
            Você pode continuar digitando ou usar alíquotas padrão
          </div>
        </div>
      )}

      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Descrição Personalizada do Produto
        </label>
        <textarea
          value={description}
          onChange={(e) => handleDescriptionChange(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
          placeholder="Descreva detalhadamente o produto: características técnicas, marca, modelo, aplicação, especificações..."
        />
        <div className="text-xs text-gray-500 mt-1">
          💡 <strong>Dica:</strong> Inclua marca, modelo, especificações técnicas e aplicação do produto para uma descrição mais completa
        </div>
      </div>

      <p className="text-xs text-gray-500 mt-3">
        <i className="ri-information-line mr-1"></i>
        Sistema híbrido: APIs oficiais → Cache → Base Supabase. Sempre indica a fonte dos dados.
      </p>
    </Card>
  )
}
