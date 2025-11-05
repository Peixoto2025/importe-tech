
'use client';

import { useState, useEffect } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';

interface TrackingData {
  id: string;
  pedidoId: string;
  cliente: string;
  codigoRastreamento: string;
  transportadora: string;
  origem: string;
  destino: string;
  status: 'despachado' | 'transito' | 'alfandega' | 'entregue' | 'problema';
  dataEnvio: string;
  previsaoEntrega: string;
  valorFrete: number;
  peso: number;
  eventos: Array<{
    data: string;
    hora: string;
    local: string;
    status: string;
    descricao: string;
  }>;
  documentos: Array<{
    nome: string;
    tipo: string;
    url: string;
  }>;
}

export default function TrackingAdminPage() {
  const [trackings, setTrackings] = useState<TrackingData[]>([]);
  const [filtros, setFiltros] = useState({
    busca: '',
    status: '',
    transportadora: '',
    dataInicio: '',
    dataFim: ''
  });
  const [loading, setLoading] = useState(false);
  const [modalRastreamento, setModalRastreamento] = useState<TrackingData | null>(null);
  const [novoTracking, setNovoTracking] = useState(false);
  const [modalAtualizarStatus, setModalAtualizarStatus] = useState<TrackingData | null>(null);
  const [novoEvento, setNovoEvento] = useState({
    status: '',
    local: '',
    descricao: ''
  });

  useEffect(() => {
    carregarTrackings();
  }, []);

  const carregarTrackings = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockTrackings: TrackingData[] = [
      {
        id: 'TRK001',
        pedidoId: 'PED-2024-001',
        cliente: 'TechStore Brasil Ltda',
        codigoRastreamento: 'BR123456789CN',
        transportadora: 'China Post',
        origem: 'Shenzhen, China',
        destino: 'São Paulo, SP - Brasil',
        status: 'transito',
        dataEnvio: '2024-01-15',
        previsaoEntrega: '2024-02-10',
        valorFrete: 1250.00,
        peso: 15.5,
        eventos: [
          {
            data: '2024-01-15',
            hora: '14:30',
            local: 'Shenzhen, China',
            status: 'Despachado',
            descricao: 'Produto coletado e despachado do fornecedor'
          },
          {
            data: '2024-01-16',
            hora: '09:15',
            local: 'Guangzhou, China',
            status: 'Em trânsito',
            descricao: 'Produto chegou ao centro de distribuição'
          },
          {
            data: '2024-01-18',
            hora: '22:45',
            local: 'Aeroporto de Guangzhou',
            status: 'Em trânsito',
            descricao: 'Produto embarcado para o Brasil'
          },
          {
            data: '2024-01-22',
            hora: '06:30',
            local: 'Aeroporto de Guarulhos',
            status: 'Chegou ao país',
            descricao: 'Produto chegou ao Brasil, aguardando liberação alfandegária'
          }
        ],
        documentos: [
          { nome: 'Invoice Comercial', tipo: 'PDF', url: '#' },
          { nome: 'Packing List', tipo: 'PDF', url: '#' },
          { nome: 'Bill of Lading', tipo: 'PDF', url: '#' }
        ]
      },
      {
        id: 'TRK002',
        pedidoId: 'PED-2024-002',
        cliente: 'Eletrônicos Moderna',
        codigoRastreamento: 'DHL987654321',
        transportadora: 'DHL Express',
        origem: 'Shanghai, China',
        destino: 'Rio de Janeiro, RJ - Brasil',
        status: 'entregue',
        dataEnvio: '2024-01-10',
        previsaoEntrega: '2024-01-18',
        valorFrete: 2800.00,
        peso: 25.8,
        eventos: [
          {
            data: '2024-01-10',
            hora: '10:00',
            local: 'Shanghai, China',
            status: 'Despachado',
            descricao: 'Produto coletado'
          },
          {
            data: '2024-01-15',
            hora: '14:30',
            local: 'Aeroporto do Galeão',
            status: 'Chegou ao país',
            descricao: 'Produto chegou ao Brasil'
          },
          {
            data: '2024-01-17',
            hora: '11:20',
            local: 'Centro de Distribuição RJ',
            status: 'Liberado pela alfândega',
            descricao: 'Produto liberado e em rota de entrega'
          },
          {
            data: '2024-01-18',
            hora: '16:45',
            local: 'Rio de Janeiro, RJ',
            status: 'Entregue',
            descricao: 'Produto entregue ao destinatário'
          }
        ],
        documentos: [
          { nome: 'Invoice Comercial', tipo: 'PDF', url: '#' },
          { nome: 'Comprovante de Entrega', tipo: 'PDF', url: '#' }
        ]
      },
      {
        id: 'TRK003',
        pedidoId: 'PED-2024-003',
        cliente: 'ImportTech Solutions',
        codigoRastreamento: 'FDX456789123',
        transportadora: 'FedEx',
        origem: 'Hong Kong',
        destino: 'Belo Horizonte, MG - Brasil',
        status: 'problema',
        dataEnvio: '2024-01-20',
        previsaoEntrega: '2024-02-05',
        valorFrete: 1890.00,
        peso: 18.2,
        eventos: [
          {
            data: '2024-01-20',
            hora: '15:20',
            local: 'Hong Kong',
            status: 'Despachado',
            descricao: 'Produto coletado'
          },
          {
            data: '2024-01-25',
            hora: '08:15',
            local: 'Aeroporto de Viracopos',
            status: 'Retido na alfândega',
            descricao: 'Documentação incompleta - aguardando regularização'
          }
        ],
        documentos: [
          { nome: 'Invoice Comercial', tipo: 'PDF', url: '#' },
          { nome: 'Notificação Alfândega', tipo: 'PDF', url: '#' }
        ]
      }
    ];

    setTrackings(mockTrackings);
    setLoading(false);
  };

  const statusConfig = {
    despachado: { color: 'bg-blue-100 text-blue-800', icon: 'ri-send-plane-line', label: 'Despachado' },
    transito: { color: 'bg-yellow-100 text-yellow-800', icon: 'ri-truck-line', label: 'Em Trânsito' },
    alfandega: { color: 'bg-purple-100 text-purple-800', icon: 'ri-government-line', label: 'Na Alfândega' },
    entregue: { color: 'bg-green-100 text-green-800', icon: 'ri-checkbox-circle-line', label: 'Entregue' },
    problema: { color: 'bg-red-100 text-red-800', icon: 'ri-error-warning-line', label: 'Problema' }
  };

  const trackingsFiltrados = trackings.filter(tracking => {
    const matchBusca = !filtros.busca || 
      tracking.codigoRastreamento.toLowerCase().includes(filtros.busca.toLowerCase()) ||
      tracking.cliente.toLowerCase().includes(filtros.busca.toLowerCase()) ||
      tracking.pedidoId.toLowerCase().includes(filtros.busca.toLowerCase());
    
    const matchStatus = !filtros.status || tracking.status === filtros.status;
    const matchTransportadora = !filtros.transportadora || tracking.transportadora === filtros.transportadora;
    
    return matchBusca && matchStatus && matchTransportadora;
  });

  const estatisticas = {
    total: trackings.length,
    despachado: trackings.filter(t => t.status === 'despachado').length,
    transito: trackings.filter(t => t.status === 'transito').length,
    alfandega: trackings.filter(t => t.status === 'alfandega').length,
    entregue: trackings.filter(t => t.status === 'entregue').length,
    problema: trackings.filter(t => t.status === 'problema').length
  };

  const atualizarStatus = async (trackingId: string) => {
    if (!novoEvento.status || !novoEvento.local || !novoEvento.descricao) {
      alert('Preencha todos os campos');
      return;
    }

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    setTrackings(prev => prev.map(tracking => {
      if (tracking.id === trackingId) {
        const evento = {
          data: new Date().toISOString().split('T')[0],
          hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          local: novoEvento.local,
          status: novoEvento.status,
          descricao: novoEvento.descricao
        };
        
        // Mapear status para enum
        let statusEnum: TrackingData['status'] = 'transito';
        if (novoEvento.status.toLowerCase().includes('despach')) statusEnum = 'despachado';
        else if (novoEvento.status.toLowerCase().includes('entreg')) statusEnum = 'entregue';
        else if (novoEvento.status.toLowerCase().includes('alfand')) statusEnum = 'alfandega';
        else if (novoEvento.status.toLowerCase().includes('problem')) statusEnum = 'problema';
        
        return {
          ...tracking,
          status: statusEnum,
          eventos: [...tracking.eventos, evento]
        };
      }
      return tracking;
    }));
    
    setModalAtualizarStatus(null);
    setNovoEvento({ status: '', local: '', descricao: '' });
    setLoading(false);
    alert('Status atualizado com sucesso!');
  };

  const downloadArquivos = (tracking: TrackingData) => {
    // Simular download de arquivos
    const dados = {
      tracking_id: tracking.id,
      codigo_rastreamento: tracking.codigoRastreamento,
      cliente: tracking.cliente,
      transportadora: tracking.transportadora,
      status: tracking.status,
      origem: tracking.origem,
      destino: tracking.destino,
      valor_frete: tracking.valorFrete,
      peso: tracking.peso,
      data_envio: tracking.dataEnvio,
      previsao_entrega: tracking.previsaoEntrega,
      eventos: tracking.eventos,
      documentos: tracking.documentos,
      data_export: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tracking_${tracking.codigoRastreamento}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportarTodosTrackings = () => {
    const dados = {
      total_trackings: trackings.length,
      data_export: new Date().toISOString(),
      estatisticas,
      trackings: trackings.map(t => ({
        ...t,
        status_label: statusConfig[t.status].label
      }))
    };

    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todos_trackings_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <i className="ri-truck-line mr-3 text-red-500"></i>
            Tracking & Frete
          </h1>
          <p className="text-gray-600 mt-1">
            Acompanhe todas as remessas e fretes em tempo real
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            onClick={exportarTodosTrackings}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <i className="ri-download-line"></i>
            <span>Exportar Tudo</span>
          </Button>
          
          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <i className="ri-refresh-line"></i>
            <span>Atualizar</span>
          </Button>
          
          <Button
            onClick={() => setNovoTracking(true)}
            className="bg-red-600 hover:bg-red-700 flex items-center space-x-2"
          >
            <i className="ri-add-line"></i>
            <span>Novo Tracking</span>
          </Button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card className="text-center p-4">
          <div className="text-2xl font-bold text-gray-900">{estatisticas.total}</div>
          <div className="text-sm text-gray-600">Total</div>
        </Card>
        
        <Card className="text-center p-4">
          <div className="text-2xl font-bold text-blue-600">{estatisticas.despachado}</div>
          <div className="text-sm text-gray-600">Despachados</div>
        </Card>
        
        <Card className="text-center p-4">
          <div className="text-2xl font-bold text-yellow-600">{estatisticas.transito}</div>
          <div className="text-sm text-gray-600">Em Trânsito</div>
        </Card>
        
        <Card className="text-center p-4">
          <div className="text-2xl font-bold text-purple-600">{estatisticas.alfandega}</div>
          <div className="text-sm text-gray-600">Alfândega</div>
        </Card>
        
        <Card className="text-center p-4">
          <div className="text-2xl font-bold text-green-600">{estatisticas.entregue}</div>
          <div className="text-sm text-gray-600">Entregues</div>
        </Card>
        
        <Card className="text-center p-4">
          <div className="text-2xl font-bold text-red-600">{estatisticas.problema}</div>
          <div className="text-sm text-gray-600">Problemas</div>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Buscar
            </label>
            <input
              type="text"
              value={filtros.busca}
              onChange={(e) => setFiltros(prev => ({ ...prev, busca: e.target.value }))}
              placeholder="Código, cliente ou pedido..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={filtros.status}
              onChange={(e) => setFiltros(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 pr-8"
            >
              <option value="">Todos os status</option>
              <option value="despachado">Despachado</option>
              <option value="transito">Em Trânsito</option>
              <option value="alfandega">Na Alfândega</option>
              <option value="entregue">Entregue</option>
              <option value="problema">Problema</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Transportadora
            </label>
            <select
              value={filtros.transportadora}
              onChange={(e) => setFiltros(prev => ({ ...prev, transportadora: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 pr-8"
            >
              <option value="">Todas</option>
              <option value="China Post">China Post</option>
              <option value="DHL Express">DHL Express</option>
              <option value="FedEx">FedEx</option>
              <option value="UPS">UPS</option>
              <option value="TNT">TNT</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data Início
            </label>
            <input
              type="date"
              value={filtros.dataInicio}
              onChange={(e) => setFiltros(prev => ({ ...prev, dataInicio: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data Fim
            </label>
            <input
              type="date"
              value={filtros.dataFim}
              onChange={(e) => setFiltros(prev => ({ ...prev, dataFim: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>
        </div>
      </Card>

      {/* Lista de Trackings */}
      <Card>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rastreamento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Origem → Destino
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Previsão
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor Frete
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {trackingsFiltrados.map((tracking) => (
                <tr key={tracking.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {tracking.codigoRastreamento}
                      </div>
                      <div className="text-sm text-gray-500">
                        {tracking.transportadora}
                      </div>
                      <div className="text-xs text-gray-400">
                        {tracking.pedidoId}
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {tracking.cliente}
                    </div>
                    <div className="text-sm text-gray-500">
                      {tracking.peso}kg
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      <div className="flex items-center">
                        <span className="truncate max-w-[100px]">{tracking.origem}</span>
                        <i className="ri-arrow-right-line mx-2 text-gray-400"></i>
                        <span className="truncate max-w-[100px]">{tracking.destino}</span>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[tracking.status].color}`}>
                      <i className={`${statusConfig[tracking.status].icon} mr-1`}></i>
                      {statusConfig[tracking.status].label}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(tracking.previsaoEntrega).toLocaleDateString('pt-BR')}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    R$ {tracking.valorFrete.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => setModalRastreamento(tracking)}
                        className="text-red-600 hover:text-red-900 p-1 rounded-lg hover:bg-red-50"
                        title="Ver detalhes"
                      >
                        <i className="ri-eye-line"></i>
                      </button>
                      
                      <button
                        onClick={() => setModalAtualizarStatus(tracking)}
                        className="text-green-600 hover:text-green-900 p-1 rounded-lg hover:bg-green-50"
                        title="Atualizar status"
                      >
                        <i className="ri-refresh-line"></i>
                      </button>
                      
                      <button
                        onClick={() => downloadArquivos(tracking)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded-lg hover:bg-blue-50"
                        title="Baixar dados"
                      >
                        <i className="ri-download-line"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {trackingsFiltrados.length === 0 && (
            <div className="text-center py-12">
              <i className="ri-truck-line text-4xl text-gray-300 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum tracking encontrado
              </h3>
              <p className="text-gray-600">
                Ajuste os filtros ou adicione um novo tracking
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Modal de Detalhes do Rastreamento */}
      {modalRastreamento && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <i className="ri-truck-line mr-2 text-red-500"></i>
                  Detalhes do Rastreamento
                </h3>
                <button
                  onClick={() => setModalRastreamento(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Informações Gerais */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Informações Gerais</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Código:</span>
                      <span className="font-semibold">{modalRastreamento.codigoRastreamento}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Pedido:</span>
                      <span className="font-semibold">{modalRastreamento.pedidoId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cliente:</span>
                      <span className="font-semibold">{modalRastreamento.cliente}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Transportadora:</span>
                      <span className="font-semibold">{modalRastreamento.transportadora}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Peso:</span>
                      <span className="font-semibold">{modalRastreamento.peso}kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Valor Frete:</span>
                      <span className="font-semibold">R$ {modalRastreamento.valorFrete.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Rota</h4>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <div>
                        <div className="font-semibold text-sm">{modalRastreamento.origem}</div>
                        <div className="text-xs text-gray-500">Origem</div>
                      </div>
                    </div>
                    
                    <div className="ml-1.5 border-l-2 border-gray-200 h-6"></div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div>
                        <div className="font-semibold text-sm">{modalRastreamento.destino}</div>
                        <div className="text-xs text-gray-500">Destino</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline de Eventos */}
              <div>
                <h4 className="font-medium text-gray-900 mb-4">Histórico de Rastreamento</h4>
                <div className="space-y-4">
                  {modalRastreamento.eventos.map((evento, index) => (
                    <div key={index} className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                          <i className="ri-map-pin-line text-red-600 text-sm"></i>
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h5 className="font-medium text-gray-900">{evento.status}</h5>
                          <span className="text-sm text-gray-500">
                            {new Date(evento.data).toLocaleDateString('pt-BR')} às {evento.hora}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{evento.descricao}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          <i className="ri-map-pin-line mr-1"></i>
                          {evento.local}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Documentos */}
              {modalRastreamento.documentos.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Documentos</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {modalRastreamento.documentos.map((doc, index) => (
                      <div key={index} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                        <i className="ri-file-pdf-line text-red-500 text-xl"></i>
                        <div className="flex-1">
                          <div className="font-medium text-sm">{doc.nome}</div>
                          <div className="text-xs text-gray-500">{doc.tipo}</div>
                        </div>
                        <button className="text-red-600 hover:text-red-800 cursor-pointer">
                          <i className="ri-download-line"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={() => setModalRastreamento(null)}
              >
                Fechar
              </Button>
              
              <Button
                onClick={() => downloadArquivos(modalRastreamento)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <i className="ri-download-line mr-2"></i>
                Baixar Dados
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Atualizar Status */}
      {modalAtualizarStatus && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full m-4">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  Atualizar Status
                </h3>
                <button
                  onClick={() => setModalAtualizarStatus(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-4">
                  Tracking: <strong>{modalAtualizarStatus.codigoRastreamento}</strong>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Novo Status
                </label>
                <input
                  type="text"
                  value={novoEvento.status}
                  onChange={(e) => setNovoEvento(prev => ({ ...prev, status: e.target.value }))}
                  placeholder="Ex: Produto em trânsito"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Local
                </label>
                <input
                  type="text"
                  value={novoEvento.local}
                  onChange={(e) => setNovoEvento(prev => ({ ...prev, local: e.target.value }))}
                  placeholder="Ex: Aeroporto de Guarulhos"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição
                </label>
                <textarea
                  value={novoEvento.descricao}
                  onChange={(e) => setNovoEvento(prev => ({ ...prev, descricao: e.target.value }))}
                  placeholder="Descreva o evento do rastreamento..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={() => setModalAtualizarStatus(null)}
              >
                Cancelar
              </Button>
              
              <Button
                onClick={() => atualizarStatus(modalAtualizarStatus.id)}
                className="bg-green-600 hover:bg-green-700"
                loading={loading}
              >
                <i className="ri-refresh-line mr-2"></i>
                Atualizar Status
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
