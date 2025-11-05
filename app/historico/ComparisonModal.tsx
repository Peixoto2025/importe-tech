'use client';

import { HistoricoItem } from './types';
import Button from '../../components/ui/Button';

interface ComparisonModalProps {
  items: HistoricoItem[];
  onClose: () => void;
}

export default function ComparisonModal({ items, onClose }: ComparisonModalProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatCurrency = (value: string) => {
    return value.replace('R$ ', '').replace('.', '').replace(',', '.');
  };

  const getBestValue = () => {
    const values = items.map(item => parseFloat(formatCurrency(item.value)));
    return Math.min(...values);
  };

  const getBestTotalCost = () => {
    const costs = items.map(item => parseFloat(formatCurrency(item.totalCost)));
    return Math.min(...costs);
  };

  const bestValue = getBestValue();
  const bestTotalCost = getBestTotalCost();

  const handleExportComparison = (format: 'pdf' | 'excel') => {
    console.log(`Exportando comparação para ${format.toUpperCase()}`);
    alert(`Exportando comparação para ${format.toUpperCase()}`);
  };

  const handleShareComparison = (method: 'email' | 'whatsapp') => {
    const text = `Comparação de ${items.length} produtos: ${items.map(item => item.product).join(', ')}`;
    
    if (method === 'whatsapp') {
      const url = `whatsapp://send?text=${encodeURIComponent(text)}`;
      window.open(url);
    } else {
      const subject = 'Comparação de Produtos';
      window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Comparação de Produtos</h2>
            <p className="text-sm text-gray-600">{items.length} itens selecionados</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" onClick={() => handleExportComparison('pdf')}>
              <i className="ri-file-pdf-line mr-2"></i>
              PDF
            </Button>
            
            <Button size="sm" variant="outline" onClick={() => handleExportComparison('excel')}>
              <i className="ri-file-excel-line mr-2"></i>
              Excel
            </Button>
            
            <div className="relative group">
              <Button size="sm" variant="outline">
                <i className="ri-share-line mr-2"></i>
                Compartilhar
              </Button>
              <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 whitespace-nowrap">
                <button
                  onClick={() => handleShareComparison('whatsapp')}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <i className="ri-whatsapp-line mr-2"></i>WhatsApp
                </button>
                <button
                  onClick={() => handleShareComparison('email')}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <i className="ri-mail-line mr-2"></i>Email
                </button>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left py-3 px-4 font-medium text-gray-900 min-w-[200px]">Critério</th>
                  {items.map((item, index) => (
                    <th key={item.id} className="text-left py-3 px-4 font-medium text-gray-900 min-w-[180px]">
                      <div>
                        <span className="text-sm text-blue-600">{item.id}</span>
                        <p className="text-xs text-gray-500 mt-1 truncate">{item.product}</p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Tipo</td>
                  {items.map(item => (
                    <td key={`${item.id}-type`} className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        item.type === 'solicitacao' 
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-indigo-100 text-indigo-800'
                      }`}>
                        {item.type === 'solicitacao' ? 'Solicitação' : 'Simulação'}
                      </span>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Produto</td>
                  {items.map(item => (
                    <td key={`${item.id}-product`} className="py-3 px-4">
                      <p className="text-sm font-medium text-gray-900">{item.product}</p>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Fornecedor</td>
                  {items.map(item => (
                    <td key={`${item.id}-supplier`} className="py-3 px-4">
                      <p className="text-sm text-gray-900">{item.supplier}</p>
                      <p className="text-xs text-gray-500">{item.country}</p>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Status</td>
                  {items.map(item => (
                    <td key={`${item.id}-status`} className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        item.status === 'Em Cotação' ? 'bg-blue-100 text-blue-800' :
                        item.status === 'Em Análise' ? 'bg-yellow-100 text-yellow-800' :
                        item.status === 'Concluída' ? 'bg-green-100 text-green-800' :
                        item.status === 'Aprovada' ? 'bg-emerald-100 text-emerald-800' :
                        item.status === 'Rejeitada' ? 'bg-red-100 text-red-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                  ))}
                </tr>
                
                <tr className="bg-blue-50">
                  <td className="py-3 px-4 font-medium text-gray-900">
                    <div className="flex items-center">
                      Valor do Produto
                      <i className="ri-trophy-line ml-2 text-yellow-500"></i>
                    </div>
                  </td>
                  {items.map(item => (
                    <td key={`${item.id}-value`} className="py-3 px-4">
                      <div className={`font-semibold ${
                        parseFloat(formatCurrency(item.value)) === bestValue 
                          ? 'text-green-600' 
                          : 'text-gray-900'
                      }`}>
                        {item.value}
                        {parseFloat(formatCurrency(item.value)) === bestValue && (
                          <i className="ri-award-line ml-2 text-yellow-500"></i>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Quantidade</td>
                  {items.map(item => (
                    <td key={`${item.id}-quantity`} className="py-3 px-4">
                      <p className="text-sm text-gray-900">{item.quantity.toLocaleString('pt-BR')} unidades</p>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Impostos Estimados</td>
                  {items.map(item => (
                    <td key={`${item.id}-tax`} className="py-3 px-4">
                      <p className="text-sm text-orange-600 font-medium">{item.estimatedTax}</p>
                    </td>
                  ))}
                </tr>
                
                <tr className="bg-green-50">
                  <td className="py-3 px-4 font-medium text-gray-900">
                    <div className="flex items-center">
                      Custo Total
                      <i className="ri-trophy-line ml-2 text-yellow-500"></i>
                    </div>
                  </td>
                  {items.map(item => (
                    <td key={`${item.id}-total`} className="py-3 px-4">
                      <div className={`font-semibold ${
                        parseFloat(formatCurrency(item.totalCost)) === bestTotalCost 
                          ? 'text-green-600' 
                          : 'text-gray-900'
                      }`}>
                        {item.totalCost}
                        {parseFloat(formatCurrency(item.totalCost)) === bestTotalCost && (
                          <i className="ri-award-line ml-2 text-yellow-500"></i>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">NCM</td>
                  {items.map(item => (
                    <td key={`${item.id}-ncm`} className="py-3 px-4">
                      <p className="text-sm text-gray-900 font-mono">{item.ncm}</p>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Data de Criação</td>
                  {items.map(item => (
                    <td key={`${item.id}-date`} className="py-3 px-4">
                      <p className="text-sm text-gray-900">{formatDate(item.createdAt)}</p>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Última Atualização</td>
                  {items.map(item => (
                    <td key={`${item.id}-updated`} className="py-3 px-4">
                      <p className="text-sm text-gray-900">{formatDate(item.updatedAt)}</p>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start">
              <i className="ri-lightbulb-line text-yellow-600 text-xl mr-3 mt-1"></i>
              <div>
                <h3 className="font-medium text-yellow-800 mb-2">Análise da Comparação</h3>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• <strong>Melhor valor unitário:</strong> {items.find(item => parseFloat(formatCurrency(item.value)) === bestValue)?.product}</li>
                  <li>• <strong>Menor custo total:</strong> {items.find(item => parseFloat(formatCurrency(item.totalCost)) === bestTotalCost)?.product}</li>
                  <li>• <strong>Status mais avançados:</strong> {items.filter(item => ['Concluída', 'Aprovada'].includes(item.status)).length} de {items.length} itens</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}