
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { NCM_DATABASE, NCMData } from '@/lib/ncm-database';

interface NCMAutocompleteProps {
  value: string;
  onChange: (value: string, description?: string) => void;
  onNCMSelect?: (ncm: NCMData) => void;
  onProductNameChange?: (productName: string) => void;
  onTaxInfoChange?: (taxInfo: any) => void;
  placeholder?: string;
  className?: string;
}

interface ExternalNCMData {
  code: string;
  description: string;
  unit: string;
  aliquotaNacional: number;
  aliquotaImportacao: number;
  source: string;
}

export default function NCMAutocomplete({ 
  value, 
  onChange, 
  onNCMSelect,
  onProductNameChange,
  onTaxInfoChange,
  placeholder = "Digite o código NCM ou nome do produto",
  className = ""
}: NCMAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<NCMData[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [showExternalSearch, setShowExternalSearch] = useState(false);
  const [externalResults, setExternalResults] = useState<ExternalNCMData[]>([]);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const searchNCMExternal = async (query: string) => {
    setIsLoading(true);
    try {
      const mockExternalResults: ExternalNCMData[] = [
        {
          code: query.replace(/\D/g, '').slice(0, 8).padEnd(8, '0'),
          description: `Produto encontrado na base externa para ${query}`,
          unit: 'KG',
          aliquotaNacional: 12.0,
          aliquotaImportacao: 14.0,
          source: 'BlueSOFT Cosmos'
        },
        {
          code: query.replace(/\D/g, '').slice(0, 8).padEnd(8, '1'),
          description: `Item similar encontrado para ${query}`,
          unit: 'UN',
          aliquotaNacional: 10.0,
          aliquotaImportacao: 16.0,
          source: 'FazComex'
        }
      ];

      await new Promise(resolve => setTimeout(resolve, 1500));
      setExternalResults(mockExternalResults);
    } catch (error) {
      console.error('Erro na busca externa:', error);
      setExternalResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filterSuggestions = (query: string): NCMData[] => {
    if (!query || !query.trim()) return [];
    
    const searchTerm = query.toLowerCase();
    const filtered = NCM_DATABASE.filter(ncm => 
      ncm.code.includes(searchTerm) ||
      ncm.productName.toLowerCase().includes(searchTerm) ||
      ncm.description.toLowerCase().includes(searchTerm) ||
      ncm.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm))
    );
    
    return filtered.slice(0, 8);
  };

  useEffect(() => {
    const filtered = filterSuggestions(value);
    setSuggestions(filtered);
    setShowExternalSearch(value.length >= 3 && filtered.length === 0);
    setSelectedIndex(-1);
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    setIsOpen(true);
    setExternalResults([]);
  };

  const handleSuggestionClick = (ncm: NCMData) => {
    onChange(ncm.code, ncm.description);
    
    if (onNCMSelect) {
      onNCMSelect(ncm);
    }
    
    if (onProductNameChange) {
      onProductNameChange(ncm.productName);
    }
    
    if (onTaxInfoChange) {
      const taxInfo = {
        importTax: ncm.importTax,
        ipi: ncm.ipi,
        pis: ncm.pis,
        cofins: ncm.cofins,
        icms: ncm.icms,
        totalTax: ncm.totalTax,
        formattedSummary: `II: ${ncm.importTax}% | IPI: ${ncm.ipi}% | PIS/COFINS: ${(ncm.pis + ncm.cofins).toFixed(2)}% | ICMS: ${ncm.icms.average}% | Total: ~${ncm.totalTax}%`
      };
      onTaxInfoChange(taxInfo);
    }
    
    setIsOpen(false);
    setShowExternalSearch(false);
  };

  const handleExternalResultClick = (result: ExternalNCMData) => {
    const ncmData: NCMData = {
      code: result.code,
      description: result.description,
      productName: result.description.split(' ').slice(0, 4).join(' '),
      category: 'Importado',
      chapter: result.code.slice(0, 2),
      chapterDescription: 'Produto importado de base externa',
      section: 'XX',
      sectionDescription: 'Base externa',
      importTax: result.aliquotaImportacao,
      ipi: 5.0,
      pis: 2.1,
      cofins: 9.65,
      icms: { min: 18.0, max: 25.0, average: 18.0 },
      totalTax: result.aliquotaImportacao + 5.0 + 2.1 + 9.65 + 18.0,
      requiredLicenses: [],
      keywords: [result.description],
      relatedNCMs: [],
      lastUpdate: new Date().toISOString().split('T')[0]
    };

    onChange(result.code, result.description);
    
    if (onNCMSelect) {
      onNCMSelect(ncmData);
    }
    
    if (onProductNameChange) {
      onProductNameChange(ncmData.productName);
    }
    
    if (onTaxInfoChange) {
      const taxInfo = {
        importTax: ncmData.importTax,
        ipi: ncmData.ipi,
        pis: ncmData.pis,
        cofins: ncmData.cofins,
        icms: ncmData.icms,
        totalTax: ncmData.totalTax,
        formattedSummary: `II: ${ncmData.importTax}% | IPI: ${ncmData.ipi}% | PIS/COFINS: ${(ncmData.pis + ncmData.cofins).toFixed(2)}% | ICMS: ${ncmData.icms.average}% | Total: ~${ncmData.totalTax}%`
      };
      onTaxInfoChange(taxInfo);
    }
    
    setIsOpen(false);
    setShowExternalSearch(false);
    setExternalResults([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    const totalItems = suggestions.length + (showExternalSearch ? 1 : 0) + externalResults.length;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % totalItems);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev <= 0 ? totalItems - 1 : prev - 1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          if (selectedIndex < suggestions.length) {
            handleSuggestionClick(suggestions[selectedIndex]);
          } else if (selectedIndex === suggestions.length && showExternalSearch) {
            searchNCMExternal(value);
          } else {
            const extIndex = selectedIndex - suggestions.length - (showExternalSearch ? 1 : 0);
            if (externalResults[extIndex]) {
              handleExternalResultClick(externalResults[extIndex]);
            }
          }
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setShowExternalSearch(false);
        break;
    }
  };

  const handleFocus = () => {
    setIsOpen(true);
  };

  const handleBlur = (e: React.FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setTimeout(() => {
        setIsOpen(false);
        setShowExternalSearch(false);
      }, 200);
    }
  };

  return (
    <div className="relative" onBlur={handleBlur}>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        placeholder={placeholder}
        className={`w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${className}`}
      />

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto">
          <ul ref={listRef} className="py-2">
            {suggestions.map((ncm, index) => (
              <li
                key={ncm.code}
                onClick={() => handleSuggestionClick(ncm)}
                className={`px-4 py-3 cursor-pointer hover:bg-gray-50 ${
                  selectedIndex === index ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">
                      {ncm.code} - {ncm.productName}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {ncm.description}
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        {ncm.category}
                      </span>
                      <span>Carga: {ncm.totalTax.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              </li>
            ))}

            {showExternalSearch && (
              <li
                onClick={() => searchNCMExternal(value)}
                className={`px-4 py-3 cursor-pointer hover:bg-gray-50 border-t border-gray-100 ${
                  selectedIndex === suggestions.length ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <i className="ri-search-line text-green-600"></i>
                  </div>
                  <div>
                    <div className="font-medium text-green-700">
                      Buscar "{value}" em fontes externas
                    </div>
                    <div className="text-sm text-gray-600">
                      Pesquisar em BlueSOFT Cosmos, FazComex e outras bases
                    </div>
                  </div>
                </div>
              </li>
            )}

            {isLoading && (
              <li className="px-4 py-6 text-center">
                <div className="flex items-center justify-center gap-3">
                  <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                  <span className="text-gray-600">Buscando em fontes externas...</span>
                </div>
              </li>
            )}

            {externalResults.map((result, index) => {
              const itemIndex = suggestions.length + (showExternalSearch ? 1 : 0) + index;
              return (
                <li
                  key={`external-${result.code}`}
                  onClick={() => handleExternalResultClick(result)}
                  className={`px-4 py-3 cursor-pointer hover:bg-gray-50 border-t border-gray-100 ${
                    selectedIndex === itemIndex ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="font-semibold text-gray-900">
                          {result.code} - {result.description.split(' ').slice(0, 4).join(' ')}
                        </div>
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                          {result.source}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {result.description}
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>Unidade: {result.unit}</span>
                        <span>II: {result.aliquotaImportacao}%</span>
                        <span>Nacional: {result.aliquotaNacional}%</span>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}

            {showExternalSearch && externalResults.length === 0 && !isLoading && value.length >= 3 && (
              <li className="px-4 py-6 text-center text-gray-500">
                <div className="flex flex-col items-center gap-2">
                  <i className="ri-search-line text-2xl text-gray-300"></i>
                  <div className="text-sm">
                    NCM não encontrado na base local
                  </div>
                  <div className="text-xs text-gray-400">
                    Clique no botão verde acima para buscar em fontes externas
                  </div>
                </div>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}