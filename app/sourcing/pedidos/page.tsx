
'use client';

import { useState, useEffect } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Link from 'next/link';

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  currency: string;
  item_count: number;
  total_items: number;
  created_at: string;
  updated_at: string;
  notes: string;
}

interface OrderItem {
  id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  notes: string;
  products: {
    id: string;
    title: string;
    price_min: number;
    price_max: number;
    currency: string;
    category: string;
    canonical_url: string;
    moq: number;
    product_images: Array<{ url: string; is_primary: boolean }>;
    suppliers: {
      name: string;
      location: string;
      rating: number;
      verified: boolean;
      contact_info: any;
    };
    sources: { name: string };
  };
}

export default function PedidosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  const statusOptions = [
    { value: 'all', label: 'Todos', color: 'bg-gray-100 text-gray-700' },
    { value: 'draft', label: 'Rascunho', color: 'bg-blue-100 text-blue-700' },
    { value: 'pending', label: 'Pendente', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'confirmed', label: 'Confirmado', color: 'bg-green-100 text-green-700' },
    { value: 'shipped', label: 'Enviado', color: 'bg-purple-100 text-purple-700' },
    { value: 'delivered', label: 'Entregue', color: 'bg-indigo-100 text-indigo-700' },
    { value: 'cancelled', label: 'Cancelado', color: 'bg-red-100 text-red-700' }
  ];

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        user_id: 'anonymous'
      });
      
      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }

      const response = await fetch(`http://localhost:3001/api/orders?${params}`);
      const data = await response.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Erro ao carregar pedidos:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOrderItems = async (orderId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/orders/${orderId}`);
      const data = await response.json();
      setOrderItems(data.order?.order_items || []);
    } catch (error) {
      console.error('Erro ao carregar itens do pedido:', error);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        loadOrders();
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
        }
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!confirm('Tem certeza que deseja excluir este pedido?')) return;

    try {
      const response = await fetch(`http://localhost:3001/api/orders/${orderId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        loadOrders();
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(null);
          setOrderItems([]);
        }
      }
    } catch (error) {
      console.error('Erro ao excluir pedido:', error);
    }
  };

  const updateItemQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) return;

    try {
      const response = await fetch(`http://localhost:3001/api/orders/${selectedOrder?.id}/items/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQuantity })
      });

      if (response.ok) {
        loadOrderItems(selectedOrder!.id);
        loadOrders(); // Atualizar totais
      }
    } catch (error) {
      console.error('Erro ao atualizar quantidade:', error);
    }
  };

  const removeItem = async (itemId: string) => {
    if (!confirm('Remover este item do pedido?')) return;

    try {
      const response = await fetch(`http://localhost:3001/api/orders/${selectedOrder?.id}/items/${itemId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setOrderItems(prev => prev.filter(item => item.id !== itemId));
        loadOrders(); // Atualizar totais
      }
    } catch (error) {
      console.error('Erro ao remover item:', error);
    }
  };

  const getStatusColor = (status: string) => {
    return statusOptions.find(opt => opt.value === status)?.color || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    return statusOptions.find(opt => opt.value === status)?.label || status;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/metabusca">
                <Button variant="outline">
                  <i className="ri-arrow-left-line mr-2"></i>
                  Voltar à Busca
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Meus Pedidos</h1>
                <p className="text-gray-600 mt-1">
                  Gerencie seus pedidos e faça cotações com fornecedores
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                {statusOptions.map(option => (
                  <button
                    key={option.value}
                    onClick={() => setStatusFilter(option.value)}
                    className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                      statusFilter === option.value
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lista de Pedidos */}
          <div className="lg:col-span-1">
            <Card>
              <div className="p-4 border-b">
                <h2 className="font-semibold text-gray-900">
                  Pedidos ({orders.length})
                </h2>
              </div>
              
              {loading ? (
                <div className="p-6 text-center">
                  <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                  <p className="text-gray-600 text-sm">Carregando...</p>
                </div>
              ) : orders.length > 0 ? (
                <div className="divide-y max-h-96 overflow-y-auto">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      onClick={() => {
                        setSelectedOrder(order);
                        loadOrderItems(order.id);
                      }}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedOrder?.id === order.id ? 'bg-blue-50 border-r-4 border-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-medium text-gray-900">{order.order_number}</h3>
                          <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${getStatusColor(order.status)}`}>
                            {getStatusLabel(order.status)}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-gray-900">
                            ${order.total_amount?.toFixed(2) || '0.00'}
                          </div>
                          <div className="text-xs text-gray-500">
                            {order.total_items} itens
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-xs text-gray-500 space-y-1">
                        <div>Criado: {new Date(order.created_at).toLocaleDateString('pt-BR')}</div>
                        {order.updated_at !== order.created_at && (
                          <div>Atualizado: {new Date(order.updated_at).toLocaleDateString('pt-BR')}</div>
                        )}
                      </div>
                      
                      {order.notes && (
                        <div className="mt-2 text-xs text-gray-600 line-clamp-2">
                          <i className="ri-sticky-note-line mr-1"></i>
                          {order.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center">
                  <i className="ri-shopping-cart-line text-4xl text-gray-300 mb-3"></i>
                  <h3 className="font-medium text-gray-900 mb-1">Nenhum pedido ainda</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Seus pedidos criados aparecerão aqui
                  </p>
                  <Link href="/metabusca">
                    <Button size="sm">
                      Buscar Produtos
                    </Button>
                  </Link>
                </div>
              )}
            </Card>
          </div>

          {/* Detalhes do Pedido */}
          <div className="lg:col-span-2">
            {selectedOrder ? (
              <Card>
                <div className="p-4 border-b">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-semibold text-gray-900">{selectedOrder.order_number}</h2>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className={`px-3 py-1 text-sm rounded-full ${getStatusColor(selectedOrder.status)}`}>
                          {getStatusLabel(selectedOrder.status)}
                        </span>
                        <span className="text-sm text-gray-600">
                          Total: <span className="font-bold">${selectedOrder.total_amount?.toFixed(2) || '0.00'}</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <select
                        value={selectedOrder.status}
                        onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                        className="text-sm border border-gray-300 rounded px-2 py-1"
                      >
                        {statusOptions.slice(1).map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <Button
                        onClick={() => deleteOrder(selectedOrder.id)}
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:border-red-300"
                      >
                        <i className="ri-delete-bin-line"></i>
                      </Button>
                    </div>
                  </div>
                </div>

                {orderItems.length > 0 ? (
                  <div className="p-4">
                    <div className="space-y-4">
                      {orderItems.map((item) => (
                        <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex space-x-4">
                            <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                              {item.products.product_images?.find(img => img.is_primary)?.url ? (
                                <img
                                  src={item.products.product_images.find(img => img.is_primary)?.url}
                                  alt={item.products.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <i className="ri-image-line text-xl text-gray-400"></i>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-gray-900 line-clamp-2 mb-2">
                                {item.products.title}
                              </h3>
                              
                              <div className="grid grid-cols-2 gap-4 mb-3">
                                <div>
                                  <span className="text-sm text-gray-600">Preço Unitário:</span>
                                  <div className="font-bold text-blue-600">
                                    ${item.unit_price?.toFixed(2) || '0.00'}
                                  </div>
                                </div>
                                <div>
                                  <span className="text-sm text-gray-600">Total:</span>
                                  <div className="font-bold text-green-600">
                                    ${item.total_price?.toFixed(2) || '0.00'}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex items-center space-x-2 text-sm text-gray-600 mb-3">
                                <i className="ri-map-pin-line"></i>
                                <span>{item.products.suppliers?.location || 'China'}</span>
                                {item.products.suppliers?.verified && (
                                  <i className="ri-verified-badge-line text-green-500"></i>
                                )}
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded ml-2">
                                  {item.products.sources?.name}
                                </span>
                              </div>
                              
                              <div className="flex items-center space-x-3">
                                <div className="flex items-center space-x-2">
                                  <span className="text-sm text-gray-600">Qtd:</span>
                                  <div className="flex items-center space-x-1">
                                    <button
                                      onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                                      disabled={item.quantity <= 1}
                                      className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      <i className="ri-subtract-line text-sm"></i>
                                    </button>
                                    <span className="w-12 text-center font-medium">{item.quantity}</span>
                                    <button
                                      onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                                      className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50"
                                    >
                                      <i className="ri-add-line text-sm"></i>
                                    </button>
                                  </div>
                                </div>
                                
                                {item.products.moq && (
                                  <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                    MOQ: {item.products.moq}
                                    {item.quantity < item.products.moq && (
                                      <i className="ri-alert-line ml-1"></i>
                                    )}
                                  </span>
                                )}
                              </div>
                              
                              <div className="flex space-x-2 mt-3">
                                <Button
                                  onClick={() => window.open(item.products.canonical_url, '_blank')}
                                  size="sm"
                                  variant="outline"
                                  className="flex-1"
                                >
                                  <i className="ri-external-link-line mr-1"></i>
                                  Ver Produto
                                </Button>
                                <Button
                                  onClick={() => removeItem(item.id)}
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600 hover:text-red-700 hover:border-red-300"
                                >
                                  <i className="ri-delete-bin-line mr-1"></i>
                                  Remover
                                </Button>
                              </div>
                            </div>
                          </div>
                          
                          {item.notes && (
                            <div className="mt-3 pt-3 border-t border-gray-100">
                              <p className="text-sm text-gray-600">
                                <i className="ri-sticky-note-line mr-1"></i>
                                {item.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {/* Resumo do Pedido */}
                    <div className="mt-6 pt-4 border-t border-gray-200">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="font-semibold text-gray-900 mb-3">Resumo do Pedido</h3>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span>Total de Itens:</span>
                            <span>{orderItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Produtos Únicos:</span>
                            <span>{orderItems.length}</span>
                          </div>
                          <div className="flex justify-between font-bold text-lg border-t pt-2">
                            <span>Total Geral:</span>
                            <span className="text-green-600">
                              ${orderItems.reduce((sum, item) => sum + (item.total_price || 0), 0).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <i className="ri-inbox-line text-4xl text-gray-300 mb-3"></i>
                    <h3 className="font-medium text-gray-900 mb-1">Pedido vazio</h3>
                    <p className="text-gray-600 text-sm">
                      Este pedido ainda não tem produtos adicionados
                    </p>
                  </div>
                )}
              </Card>
            ) : (
              <Card className="p-8 text-center">
                <i className="ri-file-list-line text-4xl text-gray-300 mb-3"></i>
                <h3 className="font-medium text-gray-900 mb-1">Selecione um pedido</h3>
                <p className="text-gray-600 text-sm">
                  Escolha um pedido na lista ao lado para ver os detalhes
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
