
'use client';

import { useState } from 'react';

interface RFQItem {
  id: string;
  productName: string;
  description: string;
  quantity: number;
  targetPrice: number;
  specifications: string;
  unit: string;
  currency: string;
}

interface RFQModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (rfqData: any) => Promise<void>;
  selectedSuppliers: string[];
  suppliers: Array<{ 
    id?: string; 
    name: string; 
    companyName?: string;
    company?: string; 
    country: string;
    rating: number;
    category: string;
  }>;
}

export default function RFQModal({ isOpen, onClose, onSend, selectedSuppliers, suppliers }: RFQModalProps) {
  const [loading, setLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState('suppliers');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    status: 'draft' as const,
    shippingTerms: 'FOB',
    paymentTerms: '',
    message: ''
  });

  const [tempSelectedSuppliers, setTempSelectedSuppliers] = useState<string[]>(selectedSuppliers);

  const [items, setItems] = useState<RFQItem[]>([]);
  
  const [newItem, setNewItem] = useState({
    product_name: '',
    quantity: 1,
    unit: 'pcs',
    specifications: '',
    target_price: 0,
    currency: 'USD',
    description: ''
  });

  const toggleSupplier = (supplierId: string) => {
    setTempSelectedSuppliers(prev => 
      prev.includes(supplierId) 
        ? prev.filter(id => id !== supplierId)
        : [...prev, supplierId]
    );
  };

  const addItem = () => {
    if (!newItem.product_name.trim()) {
      alert('Nome do produto é obrigatório');
      return;
    }

    const item: RFQItem = {
      id: Date.now().toString(),
      productName: newItem.product_name,
      description: newItem.description,
      quantity: newItem.quantity,
      targetPrice: newItem.target_price,
      specifications: newItem.specifications,
      unit: newItem.unit,
      currency: newItem.currency
    };

    setItems(prev => [...prev, item]);
    
    // Resetar formulário
    setNewItem({
      product_name: '',
      quantity: 1,
      unit: 'pcs',
      specifications: '',
      target_price: 0,
      currency: 'USD',
      description: ''
    });
  };

  const removeItem = (itemId: string) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
  };

  const handleSend = async () => {
    if (tempSelectedSuppliers.length === 0) {
      alert('Selecione pelo menos um fornecedor');
      return;
    }

    if (items.length === 0) {
      alert('Adicione pelo menos um item');
      return;
    }

    if (!formData.title.trim()) {
      alert('Título da cotação é obrigatório');
      return;
    }

    if (!formData.deadline) {
      alert('Prazo é obrigatório');
      return;
    }

    try {
      setLoading(true);
      const rfqData = {
        ...formData,
        items,
        suppliers: tempSelectedSuppliers,
        status: 'sent' as const
      };
      
      await onSend(rfqData);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        deadline: '',
        status: 'draft',
        shippingTerms: 'FOB',
        paymentTerms: '',
        message: ''
      });
      setItems([]);
      setTempSelectedSuppliers([]);
      setCurrentTab('suppliers');
      
    } catch (error) {
      console.error('Error sending RFQ:', error);
      alert('Erro ao enviar cotação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Solicitar Cotação (RFQ)
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b mb-6">
            <button
              onClick={() => setCurrentTab('suppliers')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors cursor-pointer ${
                currentTab === 'suppliers'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <i className="ri-building-line mr-2"></i>
              Fornecedores ({tempSelectedSuppliers.length})
            </button>
            <button
              onClick={() => setCurrentTab('details')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors cursor-pointer ${
                currentTab === 'details'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <i className="ri-file-text-line mr-2"></i>
              Detalhes
            </button>
            <button
              onClick={() => setCurrentTab('items')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors cursor-pointer ${
                currentTab === 'items'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <i className="ri-shopping-cart-line mr-2"></i>
              Itens ({items.length})
            </button>
          </div>

          <div className="space-y-6">
            {/* Supplier Selection Tab */}
            {currentTab === 'suppliers' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Selecionar Fornecedores</h3>
                  <span className="text-sm text-blue-600">
                    {tempSelectedSuppliers.length} selecionado(s)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                  {suppliers.map((supplier) => (
                    <label key={supplier.id} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="checkbox"
                        checked={tempSelectedSuppliers.includes(supplier.id || '')}
                        onChange={() => toggleSupplier(supplier.id || '')}
                        className="mr-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{supplier.name}</p>
                        <p className="text-sm text-gray-600">{supplier.companyName || supplier.company}</p>
                        <div className="flex items-center mt-1">
                          <div className="flex items-center">
                            {Array.from({ length: 5 }, (_, i) => (
                              <i
                                key={i}
                                className={`ri-star-${i < supplier.rating ? 'fill' : 'line'} text-yellow-500 text-xs`}
                              ></i>
                            ))}
                          </div>
                          <span className="ml-1 text-xs text-gray-500">
                            {supplier.rating.toFixed(1)}
                          </span>
                          <span className="ml-2 text-xs text-gray-500">
                            {supplier.category}
                          </span>
                          <span className="ml-2 text-xs text-gray-500">
                            {supplier.country}
                          </span>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* RFQ Details Tab */}
            {currentTab === 'details' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Detalhes da Cotação</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assunto da Cotação *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Ex: Cotação para produtos eletrônicos - Pedido #001"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Prazo para Resposta *
                    </label>
                    <input
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Termos de Envio
                    </label>
                    <select
                      value={formData.shippingTerms}
                      onChange={(e) => setFormData(prev => ({ ...prev, shippingTerms: e.target.value }))}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="FOB">FOB (Free on Board)</option>
                      <option value="CIF">CIF (Cost, Insurance, Freight)</option>
                      <option value="EXW">EXW (Ex Works)</option>
                      <option value="DDP">DDP (Delivered Duty Paid)</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Termos de Pagamento
                    </label>
                    <input
                      type="text"
                      value={formData.paymentTerms}
                      onChange={(e) => setFormData(prev => ({ ...prev, paymentTerms: e.target.value }))}
                      placeholder="Ex: 30% antecipado, 70% antes do envio"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Mensagem Adicional
                    </label>
                    <textarea
                      value={formData.message}
                      onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="Adicione informações extras sobre a cotação, requisitos especiais, etc."
                      rows={3}
                      maxLength={500}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                    <div className="text-right text-xs text-gray-500 mt-1">
                      {formData.message.length}/500 caracteres
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Items Tab */}
            {currentTab === 'items' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Itens para Cotação</h3>
                  <span className="text-sm text-blue-600">
                    {items.length} item(ns) adicionado(s)
                  </span>
                </div>

                {/* Add New Item */}
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Adicionar Novo Item</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Nome do produto *"
                      value={newItem.product_name}
                      onChange={(e) => setNewItem(prev => ({ ...prev, product_name: e.target.value }))}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Quantidade *"
                        value={newItem.quantity}
                        onChange={(e) => setNewItem(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                        min="1"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <select
                        value={newItem.unit}
                        onChange={(e) => setNewItem(prev => ({ ...prev, unit: e.target.value }))}
                        className="px-3 py-2 pr-8 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="pcs">pcs</option>
                        <option value="kg">kg</option>
                        <option value="m">m</option>
                        <option value="m²">m²</option>
                        <option value="L">L</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Descrição"
                      value={newItem.description}
                      onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Preço alvo"
                        value={newItem.target_price}
                        onChange={(e) => setNewItem(prev => ({ ...prev, target_price: Number(e.target.value) }))}
                        min="0"
                        step="0.01"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <select
                        value={newItem.currency}
                        onChange={(e) => setNewItem(prev => ({ ...prev, currency: e.target.value }))}
                        className="px-3 py-2 pr-8 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="CNY">CNY</option>
                        <option value="BRL">BRL</option>
                      </select>
                    </div>
                    <textarea
                      placeholder="Especificações técnicas"
                      value={newItem.specifications}
                      onChange={(e) => setNewItem(prev => ({ ...prev, specifications: e.target.value }))}
                      rows={2}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none md:col-span-2"
                    />
                  </div>
                  <div className="mt-3">
                    <button 
                      onClick={addItem}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm whitespace-nowrap cursor-pointer"
                    >
                      <i className="ri-add-line mr-1"></i>
                      Adicionar Item
                    </button>
                  </div>
                </div>

                {/* Items List */}
                {items.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-900">Itens Adicionados</h4>
                    {items.map((item, index) => (
                      <div key={item.id} className="flex items-start justify-between p-3 border border-gray-200 rounded-lg bg-white">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium text-gray-900">#{index + 1}</span>
                            <span className="font-medium text-gray-900">{item.productName}</span>
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                              {item.quantity.toLocaleString()} {item.unit}
                            </span>
                            {item.targetPrice > 0 && (
                              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                                Alvo: {item.targetPrice.toFixed(2)} {item.currency}
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-sm text-gray-600 mb-1">{item.description}</p>
                          )}
                          {item.specifications && (
                            <p className="text-xs text-gray-500">
                              <span className="font-medium">Especificações:</span> {item.specifications}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-between pt-6 border-t">
              <div className="text-sm text-gray-600">
                {tempSelectedSuppliers.length > 0 && items.length > 0 && (
                  <span>
                    Enviar cotação com {items.length} item(ns) para {tempSelectedSuppliers.length} fornecedor(es)
                  </span>
                )}
              </div>
              <div className="flex space-x-3">
                <button 
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSend}
                  disabled={loading || tempSelectedSuppliers.length === 0 || items.length === 0}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <i className="ri-loader-4-line animate-spin mr-2"></i>
                      Enviando...
                    </>
                  ) : (
                    <>
                      <i className="ri-send-plane-line mr-2"></i>
                      Enviar Cotação
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
