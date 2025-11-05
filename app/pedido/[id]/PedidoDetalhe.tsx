
'use client';

import { useState } from 'react';
import Header from '../../../components/Header';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import OrderTimeline from './OrderTimeline';
import OrderChat from './OrderChat';
import Link from 'next/link';

interface PedidoDetalheProps {
  pedidoId: string;
}

export default function PedidoDetalhe({ pedidoId }: PedidoDetalheProps) {
  const [activeTab, setActiveTab] = useState<'timeline' | 'chat'>('timeline');

  const user = {
    name: 'João Silva',
    plan: 'Prata',
    type: 'client' as const
  };

  const orderData = {
    id: pedidoId,
    product: 'Smartphones Android',
    status: 'Em Cotação',
    slaStatus: 'normal',
    slaDeadline: '2024-01-20',
    daysLeft: 5,
    value: 'R$ 45.000',
    createdAt: '2024-01-10',
    ncm: '8517.12.31',
    quantity: '1000',
    targetPrice: 'R$ 50.000',
    description: 'Smartphones Android com tela de 6.5", 128GB de armazenamento, câmera de 48MP, bateria de 4000mAh, processador octa-core.',
    destinationCity: 'São Paulo - SP',
    companyType: 'Simples Nacional',
    hasRadar: 'Não'
  };

  const getSlaColor = (slaStatus: string) => {
    switch (slaStatus) {
      case 'normal': return 'text-green-600 bg-green-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'expired': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const handleExportPDF = () => {
    alert('Exportando para PDF...');
  };

  const handleExportExcel = () => {
    alert('Exportando para Excel...');
  };

  const handleShareWhatsApp = () => {
    const text = `Detalhes do pedido ${orderData.id} - ${orderData.product}`;
    const url = `whatsapp://send?text=${encodeURIComponent(text)}`;
    window.open(url);
  };

  const handleShareEmail = () => {
    const subject = `Detalhes do Pedido ${orderData.id}`;
    const body = `Confira os detalhes do pedido ${orderData.id} - ${orderData.product}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Pedido {orderData.id}
              </h1>
              <p className="text-gray-600">{orderData.product}</p>
            </div>

            <div className="flex space-x-3">
              <Button variant="outline" size="sm" onClick={handleExportPDF}>
                <i className="ri-file-pdf-line mr-2"></i>
                PDF
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportExcel}>
                <i className="ri-file-excel-line mr-2"></i>
                Excel
              </Button>
              <Button variant="outline" size="sm" onClick={handleShareWhatsApp}>
                <i className="ri-whatsapp-line mr-2"></i>
                WhatsApp
              </Button>
              <Button variant="outline" size="sm" onClick={handleShareEmail}>
                <i className="ri-mail-line mr-2"></i>
                Email
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card title="Informações do Pedido">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <p className="text-lg font-semibold">{orderData.status}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">SLA</label>
                  <div className={`text-lg font-semibold px-3 py-1 rounded-lg inline-block ${getSlaColor(orderData.slaStatus)}`}>
                    {orderData.daysLeft > 0 ? `${orderData.daysLeft} dias restantes` : 
                     orderData.daysLeft === 0 ? 'Vence hoje' : 
                     `${Math.abs(orderData.daysLeft)} dias em atraso`}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">NCM</label>
                  <p className="text-lg">{orderData.ncm}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Quantidade</label>
                  <p className="text-lg">{orderData.quantity} unidades</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Preço Alvo</label>
                  <p className="text-lg">{orderData.targetPrice}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Destino</label>
                  <p className="text-lg">{orderData.destinationCity}</p>
                </div>
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-gray-500">Descrição</label>
                <p className="text-gray-900 mt-1">{orderData.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Tipo de Empresa</label>
                  <p className="text-lg">{orderData.companyType}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Possui RADAR</label>
                  <p className="text-lg">{orderData.hasRadar}</p>
                </div>
              </div>
            </Card>

            <div className="mt-8">
              <div className="flex border-b mb-6">
                <button
                  className={`px-4 py-2 font-medium text-sm rounded-t-lg ${
                    activeTab === 'timeline'
                      ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab('timeline')}
                >
                  <i className="ri-timeline-view mr-2"></i>
                  Timeline
                </button>
                <button
                  className={`px-4 py-2 font-medium text-sm rounded-t-lg ml-4 ${
                    activeTab === 'chat'
                      ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab('chat')}
                >
                  <i className="ri-chat-3-line mr-2"></i>
                  Mensagens
                </button>
              </div>

              {activeTab === 'timeline' ? (
                <OrderTimeline orderId={orderData.id} />
              ) : (
                <OrderChat orderId={orderData.id} />
              )}
            </div>
          </div>

          <div>
            <Card title="Ações Rápidas">
              <div className="space-y-4">
                <Button className="w-full justify-start">
                  <i className="ri-phone-line mr-2"></i>
                  Entrar em Contato
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <i className="ri-file-add-line mr-2"></i>
                  Adicionar Anexo
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <i className="ri-truck-line mr-2"></i>
                  Rastrear Envio
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <i className="ri-calculator-line mr-2"></i>
                  Simular Impostos
                </Button>
                <Link href="/onboarding-cambio" className="w-full">
                  <Button variant="outline" className="w-full justify-start">
                    <i className="ri-exchange-dollar-line mr-2"></i>
                    Cadastro Câmbio
                  </Button>
                </Link>
              </div>
            </Card>

            <Card title="Documentos" className="mt-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <i className="ri-file-pdf-line text-red-600 mr-3"></i>
                    <span className="text-sm">Cotação.pdf</span>
                  </div>
                  <Button size="sm" variant="outline">
                    <i className="ri-download-line"></i>
                  </Button>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <i className="ri-file-excel-line text-green-600 mr-3"></i>
                    <span className="text-sm">Especificações.xlsx</span>
                  </div>
                  <Button size="sm" variant="outline">
                    <i className="ri-download-line"></i>
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
