
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { externalNCMAPI, type NCMInfo } from '@/lib/external-ncm-api';

interface NCMSearchProps {
  onSelect: (ncmData: NCMInfo) => void;
  placeholder?: string;
}

// Base de dados NCM simulada (expandida)
const NCM_DATABASE = [
  {
    ncm: '84159090',
    descricao: 'Máquinas e aparelhos para condicionamento de ar, outros',
    aliquotas: { ii: 14, ipi: 10, pis: 2.1, cofins: 9.65 }
  },
  {
    ncm: '85011019',
    descricao: 'Motores elétricos de corrente alternada, monofásicos, outros',
    aliquotas: { ii: 12, ipi: 5, pis: 2.1, cofins: 9.65 }
  },
  {
    ncm: '90185000',
    descricao: 'Outros instrumentos e aparelhos de medicina',
    aliquotas: { ii: 0, ipi: 0, pis: 2.1, cofins: 9.65 }
  },
  {
    ncm: '39269090',
    descricao: 'Outras obras de plástico',
    aliquotas: { ii: 16, ipi: 15, pis: 2.1, cofins: 9.65 }
  },
  {
    ncm: '84716090',
    descricao: 'Outras máquinas automáticas para processamento de dados',
    aliquotas: { ii: 0, ipi: 0, pis: 1.65, cofins: 7.6 }
  },
  {
    ncm: '87089990',
    descricao: 'Outras partes e acessórios para veículos',
    aliquotas: { ii: 18, ipi: 25, pis: 2.1, cofins: 9.65 }
  },
  {
    ncm: '29339990',
    descricao: 'Outros compostos heterocíclicos',
    aliquotas: { ii: 6, ipi: 0, pis: 2.1, cofins: 9.65 }
  },
  {
    ncm: '85176290',
    descricao: 'Outros aparelhos para telecomunicações',
    aliquotas: { ii: 16, ipi: 15, pis: 2.1, cofins: 9.65 }
  },
  {
    ncm: '72142000',
    descricao: 'Barras de ferro ou aço não ligado',
    aliquotas: { ii: 10.5, ipi: 0, pis: 2.1, cofins: 9.65 }
  },
  {
    ncm: '61103000',
    descricao: 'Suéteres de fibras sintéticas ou artificiais',
    aliquotas: { ii: 35, ipi: 5, pis: 2.1, cofins: 9.65 }
  }
];

export default function NCMSearch({ onSelect }: NCMSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<NCMInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dataSource, setDataSource] = useState<string>('');

  // Validação de NCM (8 dígitos numéricos)
  const isValidNCM = (ncm: string): boolean => {
    return /^\d{8}$/.test(ncm);
  };

  // Buscar NCM por código ou descrição
  const searchNCMs = useCallback(async (term: string) => {
    if (!term || term.length < 3) {
      setResults([]);
      setDataSource('');
      return;
    }

    setIsLoading(true);
    try {
      // Busca online primeiro
      const onlineResult = await externalNCMAPI.searchNCM(term);
      
      if (onlineResult) {
        setResults([onlineResult]);
        setDataSource(externalNCMAPI.getDataSourceInfo(onlineResult.fonte, onlineResult.status));
        return;
      }

      // Fallback para busca local
      const localResults = await searchLocalNCMs(term);
      setResults(localResults);
      setDataSource('🔄 Base Local (Fallback)');
    } catch (error) {
      console.warn('Erro na busca NCM:', error);
      
      // Último recurso: busca local
      const localResults = await searchLocalNCMs(term);
      setResults(localResults);
      setDataSource('🔄 Base Local (Fallback)');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Buscar automaticamente quando o termo muda
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm !== value) {
        searchNCM(searchTerm);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, value]);

  // Atualizar valor quando prop muda
  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  // Selecionar NCM
  const selectNCM = (ncmData: NCMData) => {
    setSearchTerm(ncmData.ncm);
    setSearchResults([]);
    setShowResults(false);
    setSelectedIndex(-1);
    setValidationError('');
    onSelect(ncmData);
  };

  // Navegação por teclado
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showResults || searchResults.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < searchResults.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < searchResults.length) {
          selectNCM(searchResults[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowResults(false);
        setSelectedIndex(-1);
        break;
    }
  };

  // Busca manual por botão
  const handleManualSearch = () => {
    if (!searchTerm.trim()) return;
    searchNCM(searchTerm);
    setShowResults(true);
  };

  // Click fora para fechar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative">
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Digite o código NCM ou descrição do produto..."
          className="w-full p-3 border border-gray-300 rounded-lg text-sm pr-10"
        />
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          {isLoading ? (
            <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          ) : (
            <i className="ri-search-line text-gray-400"></i>
          )}
        </div>
      </div>

      {/* Indicador de fonte dos dados */}
      {dataSource && (
        <div className="mt-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
          Fonte: {dataSource}
        </div>
      )}

      {/* Resultados da busca */}
      {results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {results.map((ncm, index) => (
            <div
              key={index}
              onClick={() => handleSelectNCM(ncm)}
              className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="font-semibold text-sm text-gray-900">
                    {ncm.codigo}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {ncm.descricao}
                  </div>
                  <div className="flex gap-4 mt-2 text-xs text-gray-500">
                    <span>II: {ncm.aliquota_ii}%</span>
                    <span>IPI: {ncm.aliquota_ipi}%</span>
                    <span>PIS: {ncm.aliquota_pis}%</span>
                    <span>COFINS: {ncm.aliquota_cofins}%</span>
                  </div>
                </div>
                {ncm.status && (
                  <div className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600">
                    {ncm.status === 'online' ? '🟢' : ncm.status === 'cache' ? '🟡' : '🔄'}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Nenhum resultado */}
      {results.length === 0 && searchTerm.length >= 3 && !isLoading && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4 text-center text-gray-500">
          <i className="ri-search-line text-2xl mb-2"></i>
          <div className="text-sm">
            Nenhum NCM encontrado para "{searchTerm}"
          </div>
          {isValidNCM(searchTerm) && (
            <div className="text-xs mt-2 text-blue-600">
              NCM válido! Você pode continuar com alíquotas padrão.
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-gray-500 mt-1">
        <i className="ri-information-line mr-1"></i>
        Digite pelo menos 3 caracteres para buscar. Auto-lookup em múltiplas fontes.
      </p>
    </div>
  );
}
