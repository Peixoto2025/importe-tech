'use client';

import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface TrackingInfo {
  id: string;
  vessel: string;
  voyage: string;
  container: string;
  status: 'em_transito' | 'no_porto' | 'desembarcado' | 'liberado' | 'entregue';
  origin: string;
  destination: string;
  etd: string;
  eta: string;
  currentLocation: string;
  progress: number;
  events: TrackingEvent[];
}

interface TrackingEvent {
  id: string;
  date: string;
  time: string;
  location: string;
  event: string;
  description: string;
  status: 'completed' | 'current' | 'pending';
}

export default function CargoTracking() {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingType, setTrackingType] = useState('container');
  const [trackingInfo, setTrackingInfo] = useState<TrackingInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const trackCargo = async () => {
    if (!trackingNumber.trim()) {
      setError('Digite um número de rastreamento válido');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Simulação de integração com API de rastreamento
      // Em produção, integrar com ShipsGo API ou similar
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Dados simulados baseados em padrões reais
      const mockTrackingInfo: TrackingInfo = {
        id: trackingNumber,
        vessel: 'MSC GENEVA',
        voyage: 'MS2401E',
        container: trackingType === 'container' ? trackingNumber : 'TCLU1234567',
        status: 'em_transito',
        origin: 'Shanghai, China',
        destination: 'Santos, Brasil',
        etd: '2024-01-15T10:00:00Z',
        eta: '2024-02-25T14:00:00Z',
        currentLocation: 'Oceano Pacífico - 145°W 12°N',
        progress: 65,
        events: [
          {
            id: 'evt-001',
            date: '2024-01-15',
            time: '10:00',
            location: 'Shanghai, China',
            event: 'Embarque',
            description: 'Container embarcado no navio MSC GENEVA',
            status: 'completed'
          },
          {
            id: 'evt-002',
            date: '2024-01-16',
            time: '08:30',
            location: 'Shanghai Port',
            event: 'Partida do Porto',
            description: 'Navio deixou o porto de Shanghai',
            status: 'completed'
          },
          {
            id: 'evt-003',
            date: '2024-01-20',
            time: '15:45',
            location: 'Ningbo, China',
            event: 'Escala Técnica',
            description: 'Parada técnica no porto de Ningbo',
            status: 'completed'
          },
          {
            id: 'evt-004',
            date: '2024-01-22',
            time: '11:20',
            location: 'Oceano Pacífico',
            event: 'Em Trânsito Marítimo',
            description: 'Navegando pelo Oceano Pacífico com destino ao Brasil',
            status: 'current'
          },
          {
            id: 'evt-005',
            date: '2024-02-24',
            time: '--:--',
            location: 'Canal do Panamá',
            event: 'Passagem Canal',
            description: 'Passagem prevista pelo Canal do Panamá',
            status: 'pending'
          },
          {
            id: 'evt-006',
            date: '2024-02-25',
            time: '--:--',
            location: 'Porto de Santos',
            event: 'Chegada Prevista',
            description: 'Chegada prevista no Porto de Santos',
            status: 'pending'
          }
        ]
      };
      
      setTrackingInfo(mockTrackingInfo);
    } catch (error) {
      setError('Erro ao rastrear a carga. Tente novamente.');
      console.error('Erro no rastreamento:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'em_transito': return 'bg-blue-100 text-blue-800';
      case 'no_porto': return 'bg-yellow-100 text-yellow-800';
      case 'desembarcado': return 'bg-orange-100 text-orange-800';
      case 'liberado': return 'bg-purple-100 text-purple-800';
      case 'entregue': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'em_transito': return 'Em Trânsito';
      case 'no_porto': return 'No Porto';
      case 'desembarcado': return 'Desembarcado';
      case 'liberado': return 'Liberado';
      case 'entregue': return 'Entregue';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateDaysInTransit = () => {
    if (!trackingInfo) return 0;
    const etd = new Date(trackingInfo.etd);
    const now = new Date();
    return Math.floor((now.getTime() - etd.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <Card title="Rastreamento de Cargas" className="h-full">
      <div className="space-y-6">
        {/* Buscar Carga */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Rastreamento
              </label>
              <select
                value={trackingType}
                onChange={(e) => setTrackingType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
              >
                <option value="container">Número do Container</option>
                <option value="bl">Bill of Lading (BL)</option>
                <option value="booking">Número de Booking</option>
                <option value="vessel">Nome do Navio</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Número de Rastreamento
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder={
                    trackingType === 'container' ? 'Ex: TCLU1234567' :
                    trackingType === 'bl' ? 'Ex: MSCUSHA240115001' :
                    trackingType === 'booking' ? 'Ex: SHA240115MSC001' :
                    'Ex: MSC GENEVA'
                  }
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  onKeyPress={(e) => e.key === 'Enter' && trackCargo()}
                />
                <Button
                  onClick={trackCargo}
                  loading={loading}
                  disabled={!trackingNumber.trim()}
                  size="sm"
                >
                  <i className="ri-search-line mr-1"></i>
                  Rastrear
                </Button>
              </div>
            </div>
            
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                <i className="ri-error-warning-line mr-2"></i>
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Resultados Simplificados */}
        {trackingInfo ? (
          <div className="space-y-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-blue-900">Status da Carga</h4>
                <span className={`inline-flex px-2 py-1 text-xs rounded-full ${getStatusColor(trackingInfo.status)}`}>
                  {getStatusLabel(trackingInfo.status)}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-blue-700 font-medium">Container:</p>
                  <p className="font-mono text-blue-900">{trackingInfo.container}</p>
                </div>
                <div>
                  <p className="text-blue-700 font-medium">Navio:</p>
                  <p className="text-blue-900">{trackingInfo.vessel}</p>
                </div>
                <div>
                  <p className="text-blue-700 font-medium">Origem:</p>
                  <p className="text-blue-900">{trackingInfo.origin}</p>
                </div>
                <div>
                  <p className="text-blue-700 font-medium">Destino:</p>
                  <p className="text-blue-900">{trackingInfo.destination}</p>
                </div>
              </div>

              {/* Barra de Progresso */}
              <div className="mt-4">
                <div className="flex justify-between text-xs text-blue-700 mb-2">
                  <span>Progresso da Viagem</span>
                  <span>{trackingInfo.progress}%</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${trackingInfo.progress}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" size="sm" className="w-full">
                <i className="ri-notification-line mr-1"></i>
                Alertas
              </Button>
              <Button variant="outline" size="sm" className="w-full">
                <i className="ri-download-line mr-1"></i>
                Relatório
              </Button>
            </div>
          </div>
        ) : !loading && (
          <div className="text-center py-8">
            <i className="ri-ship-line text-4xl text-gray-300 mb-3"></i>
            <h4 className="font-medium text-gray-900 mb-2">Rastreamento de Cargas</h4>
            <p className="text-sm text-gray-600 mb-4">
              Digite o número para rastrear sua carga
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
              <div className="text-center">
                <i className="ri-container-line text-lg mb-1"></i>
                <p>Container</p>
              </div>
              <div className="text-center">
                <i className="ri-file-text-line text-lg mb-1"></i>
                <p>Bill of Lading</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}