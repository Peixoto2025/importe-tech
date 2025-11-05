
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase-client';

interface Client {
  id: string;
  company_name: string;
  cnpj: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'prospect' | 'suspended';
  segment: string;
  size_category: 'micro' | 'small' | 'medium' | 'large';
  assigned_manager: string;
  assigned_analyst: string | null;
  last_import_date: string | null;
  total_requests: number;
  completed_requests: number;
  city: string;
  state: string;
  address?: string;
  website?: string;
  description?: string;
  created_at: string;
  contact_person: string;
  business_type: string;
  annual_revenue?: number;
}

interface ClientRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
  deadline: string;
  estimated_value: number;
  progress: number;
  user_id: string;
  profiles?: {
    full_name: string;
    email: string;
  };
}

interface ClientDocument {
  id: string;
  filename: string;
  file_type: string;
  file_size: number;
  upload_date: string;
  status: string;
  category: string;
  description?: string;
  profiles?: {
    full_name: string;
  };
}

interface ClientSimulation {
  id: string;
  product_name: string;
  ncm_code: string;
  valor_mercadoria: number;
  created_at: string;
  status: string;
  profiles?: {
    full_name: string;
  };
}

interface ClientTransaction {
  id: string;
  type: string;
  amount: number;
  currency: string;
  description: string;
  created_at: string;
  status: string;
  profiles?: {
    full_name: string;
  };
}

const statusConfig = {
  active: { label: 'Ativo', color: 'bg-green-100 text-green-800', icon: 'ri-check-circle-line' },
  inactive: { label: 'Inativo', color: 'bg-red-100 text-red-800', icon: 'ri-close-circle-line' },
  prospect: { label: 'Prospect', color: 'bg-yellow-100 text-yellow-800', icon: 'ri-time-line' },
  suspended: { label: 'Suspenso', color: 'bg-gray-100 text-gray-800', icon: 'ri-pause-circle-line' }
};

const sizeConfig = {
  micro: { label: 'Microempresa', color: 'bg-blue-100 text-blue-800' },
  small: { label: 'Pequena', color: 'bg-cyan-100 text-cyan-800' },
  medium: { label: 'Média', color: 'bg-purple-100 text-purple-800' },
  large: { label: 'Grande', color: 'bg-orange-100 text-orange-800' }
};

export default function ClientDetailContent({ clientId }: { clientId: string }) {
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [clientRequests, setClientRequests] = useState<ClientRequest[]>([]);
  const [clientDocuments, setClientDocuments] = useState<ClientDocument[]>([]);
  const [clientSimulations, setClientSimulations] = useState<ClientSimulation[]>([]);
  const [clientTransactions, setClientTransactions] = useState<ClientTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'requests' | 'documents' | 'simulations' | 'transactions' | 'analytics'>('overview');

  useEffect(() => {
    loadClientData();
  }, [clientId]);

  const loadClientData = async () => {
    try {
      setLoading(true);
      
      // Carregar dados do cliente
      const { data: clientData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', clientId)
        .single();

      if (clientData) {
        const mappedClient: Client = {
          id: clientData.id,
          company_name: clientData.company_name || clientData.full_name || 'Cliente',
          cnpj: clientData.cnpj || 'Não informado',
          email: clientData.email,
          phone: clientData.phone || 'Não informado',
          status: 'active',
          segment: clientData.segment || 'Não informado',
          size_category: 'medium',
          assigned_manager: 'Sistema',
          assigned_analyst: null,
          last_import_date: clientData.last_sign_in_at,
          total_requests: 0,
          completed_requests: 0,
          city: clientData.city || 'Não informado',
          state: clientData.state || 'Não informado',
          address: clientData.address,
          website: clientData.website,
          description: clientData.bio,
          created_at: clientData.created_at,
          contact_person: clientData.full_name || 'Não informado',
          business_type: 'Importação',
          annual_revenue: undefined
        };
        setClient(mappedClient);
      }

      // Carregar solicitações de sourcing
      const { data: requestsData } = await supabase
        .from('sourcing_requests')
        .select(`
          *,
          profiles!inner(full_name, email)
        `)
        .eq('user_id', clientId)
        .order('created_at', { ascending: false });

      if (requestsData) {
        const mappedRequests: ClientRequest[] = requestsData.map((req: any) => ({
          id: req.id,
          title: req.title || `Solicitação ${req.id.slice(0, 8)}`,
          description: req.description || 'Sem descrição',
          status: req.status || 'pendente',
          priority: req.priority || 'media',
          created_at: req.created_at,
          deadline: req.deadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          estimated_value: req.estimated_value || 0,
          progress: req.status === 'completed' ? 100 : req.status === 'in_progress' ? 50 : 25,
          user_id: req.user_id,
          profiles: req.profiles
        }));
        setClientRequests(mappedRequests);
      }

      // Carregar documentos
      const { data: documentsData } = await supabase
        .from('user_documents')
        .select(`
          *,
          profiles!inner(full_name)
        `)
        .eq('user_id', clientId)
        .order('created_at', { ascending: false });

      if (documentsData) {
        const mappedDocuments: ClientDocument[] = documentsData.map((doc: any) => ({
          id: doc.id,
          filename: doc.filename,
          file_type: doc.file_type || 'pdf',
          file_size: doc.file_size || 0,
          upload_date: doc.created_at,
          status: doc.status || 'aprovado',
          category: doc.category || 'Documentos',
          description: doc.description,
          profiles: doc.profiles
        }));
        setClientDocuments(mappedDocuments);
      }

      // Carregar simulações de viabilidade
      const { data: simulationsData } = await supabase
        .from('simulacoes_viabilidade')
        .select(`
          *,
          profiles!inner(full_name)
        `)
        .eq('user_id', clientId)
        .order('created_at', { ascending: false });

      if (simulationsData) {
        const mappedSimulations: ClientSimulation[] = simulationsData.map((sim: any) => ({
          id: sim.id,
          product_name: sim.produto || 'Produto não informado',
          ncm_code: sim.ncm_code || 'Não informado',
          valor_mercadoria: sim.valor_mercadoria || 0,
          created_at: sim.created_at,
          status: sim.status || 'concluida',
          profiles: sim.profiles
        }));
        setClientSimulations(mappedSimulations);
      }

      // Carregar transações financeiras
      const { data: transactionsData } = await supabase
        .from('finance_transactions')
        .select(`
          *,
          profiles!inner(full_name)
        `)
        .eq('user_id', clientId)
        .order('created_at', { ascending: false });

      if (transactionsData) {
        const mappedTransactions: ClientTransaction[] = transactionsData.map((trans: any) => ({
          id: trans.id,
          type: trans.type || 'cambio',
          amount: trans.amount || 0,
          currency: trans.currency || 'USD',
          description: trans.description || 'Transação',
          created_at: trans.created_at,
          status: trans.status || 'completed',
          profiles: trans.profiles
        }));
        setClientTransactions(mappedTransactions);
      }

      // Atualizar contadores do cliente
      if (client) {
        setClient(prev => prev ? {
          ...prev,
          total_requests: requestsData?.length || 0,
          completed_requests: requestsData?.filter(r => r.status === 'completed').length || 0
        } : null);
      }

    } catch (error) {
      console.error('Erro ao carregar dados do cliente:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: Client['status']) => {
    if (!client) return;

    try {
      // Aqui você pode implementar a atualização do status no Supabase
      setClient({ ...client, status: newStatus });
      console.log('Status alterado para:', newStatus);
    } catch (error) {
      console.error('Erro ao alterar status:', error);
    }
  };

  const ClientRequests = () => {
    return (
      <div className="space-y-6">
        {/* Stats específicas das solicitações */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Total</p>
                <p className="text-xl font-bold text-blue-700">{clientRequests.length}</p>
              </div>
              <i className="ri-file-list-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">Em Andamento</p>
                <p className="text-xl font-bold text-orange-700">
                  {clientRequests.filter(r => r.status === 'in_progress').length}
                </p>
              </div>
              <i className="ri-time-line text-orange-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Concluídas</p>
                <p className="text-xl font-bold text-green-700">
                  {clientRequests.filter(r => r.status === 'completed').length}
                </p>
              </div>
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600">Pendentes</p>
                <p className="text-xl font-bold text-red-700">
                  {clientRequests.filter(r => r.status === 'pending').length}
                </p>
              </div>
              <i className="ri-alert-line text-red-600 text-xl"></i>
            </div>
          </div>
        </div>

        {/* Lista de solicitações do cliente */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Solicitações de {client?.company_name}</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {clientRequests.length > 0 ? (
              clientRequests.map((request) => (
                <div key={request.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{request.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{request.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <span>Criado: {new Date(request.created_at).toLocaleDateString('pt-BR')}</span>
                        <span>Prazo: {new Date(request.deadline).toLocaleDateString('pt-BR')}</span>
                        {request.estimated_value > 0 && (
                          <span className="font-medium text-green-600">
                            R$ {request.estimated_value.toLocaleString('pt-BR')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        request.status === 'completed' ? 'bg-green-100 text-green-800' :
                        request.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {request.status === 'completed' ? 'Concluída' :
                         request.status === 'in_progress' ? 'Em Andamento' : 'Pendente'}
                      </span>
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${request.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">{request.progress}%</span>
                      <Link
                        href={`/admin/sourcing/requests/${request.id}`}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200"
                      >
                        <i className="ri-eye-line"></i>
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center">
                <i className="ri-file-list-line text-4xl text-gray-300 mb-4"></i>
                <p className="text-gray-600">Nenhuma solicitação encontrada</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ClientDocuments = () => {
    return (
      <div className="space-y-6">
        {/* Stats específicas dos documentos */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Total Documentos</p>
                <p className="text-xl font-bold text-blue-700">{clientDocuments.length}</p>
              </div>
              <i className="ri-file-text-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">Processando</p>
                <p className="text-xl font-bold text-orange-700">
                  {clientDocuments.filter(d => d.status === 'processando').length}
                </p>
              </div>
              <i className="ri-time-line text-orange-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Aprovados</p>
                <p className="text-xl font-bold text-green-700">
                  {clientDocuments.filter(d => d.status === 'aprovado').length}
                </p>
              </div>
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">Armazenamento</p>
                <p className="text-xl font-bold text-purple-700">
                  {Math.round(clientDocuments.reduce((sum, doc) => sum + (doc.file_size || 0), 0) / 1024 / 1024)}
                </p>
              </div>
              <i className="ri-hard-drive-line text-purple-600 text-xl"></i>
            </div>
            <p className="text-xs text-purple-600 mt-1">MB utilizados</p>
          </div>
        </div>

        {/* Lista de documentos do cliente */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Documentos de {client?.company_name}</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {clientDocuments.length > 0 ? (
              clientDocuments.map((doc) => (
                <div key={doc.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        doc.file_type === 'pdf' ? 'bg-red-100' : 
                        doc.file_type === 'xlsx' ? 'bg-green-100' : 'bg-blue-100'
                      }`}>
                        <i className={`text-xl ${
                          doc.file_type === 'pdf' ? 'ri-file-pdf-line text-red-600' :
                          doc.file_type === 'xlsx' ? 'ri-file-excel-line text-green-600' :
                          'ri-file-text-line text-blue-600'
                        }`}></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{doc.filename}</h4>
                        <p className="text-sm text-gray-600">{doc.description || 'Sem descrição'}</p>
                        <div className="flex gap-1 mt-1">
                          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                            {doc.category}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-900">{(doc.file_size / 1024).toFixed(1)} KB</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Upload: {new Date(doc.upload_date).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        doc.status === 'aprovado' ? 'bg-green-100 text-green-800' :
                        doc.status === 'processando' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {doc.status === 'aprovado' ? 'Aprovado' :
                         doc.status === 'processando' ? 'Processando' : 'Pendente'}
                      </span>
                      <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200">
                        <i className="ri-download-line"></i>
                      </button>
                      <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-green-100 text-green-600 hover:bg-green-200">
                        <i className="ri-eye-line"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center">
                <i className="ri-file-text-line text-4xl text-gray-300 mb-4"></i>
                <p className="text-gray-600">Nenhum documento encontrado</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ClientSimulations = () => {
    return (
      <div className="space-y-6">
        {/* Stats específicas das simulações */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Total Simulações</p>
                <p className="text-xl font-bold text-blue-700">{clientSimulations.length}</p>
              </div>
              <i className="ri-calculator-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Valor Total</p>
                <p className="text-xl font-bold text-green-700">
                  R$ {clientSimulations.reduce((sum, sim) => sum + sim.valor_mercadoria, 0).toLocaleString('pt-BR')}
                </p>
              </div>
              <i className="ri-money-dollar-circle-line text-green-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">Média por Simulação</p>
                <p className="text-xl font-bold text-purple-700">
                  R$ {clientSimulations.length > 0 ? 
                    Math.round(clientSimulations.reduce((sum, sim) => sum + sim.valor_mercadoria, 0) / clientSimulations.length).toLocaleString('pt-BR') 
                    : '0'}
                </p>
              </div>
              <i className="ri-bar-chart-line text-purple-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">NCMs Únicos</p>
                <p className="text-xl font-bold text-orange-700">
                  {new Set(clientSimulations.map(s => s.ncm_code)).size}
                </p>
              </div>
              <i className="ri-hashtag text-orange-600 text-xl"></i>
            </div>
          </div>
        </div>

        {/* Lista de simulações do cliente */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Simulações de Viabilidade de {client?.company_name}</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {clientSimulations.length > 0 ? (
              clientSimulations.map((sim) => (
                <div key={sim.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <i className="ri-calculator-line text-blue-600 text-xl"></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{sim.product_name}</h4>
                        <p className="text-sm text-gray-600">NCM: {sim.ncm_code}</p>
                        <div className="flex gap-1 mt-1">
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded">
                            Viabilidade
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-green-600">
                        R$ {sim.valor_mercadoria.toLocaleString('pt-BR')}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(sim.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                        Concluída
                      </span>
                      <Link
                        href={`/admin/viabilidade/${sim.id}`}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200"
                      >
                        <i className="ri-eye-line"></i>
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center">
                <i className="ri-calculator-line text-4xl text-gray-300 mb-4"></i>
                <p className="text-gray-600">Nenhuma simulação encontrada</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ClientTransactions = () => {
    return (
      <div className="space-y-6">
        {/* Stats específicas das transações */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Total Transações</p>
                <p className="text-xl font-bold text-blue-700">{clientTransactions.length}</p>
              </div>
              <i className="ri-exchange-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Volume Total</p>
                <p className="text-xl font-bold text-green-700">
                  $ {clientTransactions.reduce((sum, trans) => sum + trans.amount, 0).toLocaleString('en-US')}
                </p>
              </div>
              <i className="ri-money-dollar-circle-line text-green-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">Concluídas</p>
                <p className="text-xl font-bold text-purple-700">
                  {clientTransactions.filter(t => t.status === 'completed').length}
                </p>
              </div>
              <i className="ri-check-line text-purple-600 text-xl"></i>
            </div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">Média por Transação</p>
                <p className="text-xl font-bold text-orange-700">
                  $ {clientTransactions.length > 0 ? 
                    Math.round(clientTransactions.reduce((sum, trans) => sum + trans.amount, 0) / clientTransactions.length).toLocaleString('en-US') 
                    : '0'}
                </p>
              </div>
              <i className="ri-bar-chart-line text-orange-600 text-xl"></i>
            </div>
          </div>
        </div>

        {/* Lista de transações do cliente */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Transações Financeiras de {client?.company_name}</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {clientTransactions.length > 0 ? (
              clientTransactions.map((trans) => (
                <div key={trans.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <i className="ri-exchange-line text-green-600 text-xl"></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{trans.description}</h4>
                        <p className="text-sm text-gray-600">Tipo: {trans.type}</p>
                        <div className="flex gap-1 mt-1">
                          <span className="px-2 py-1 text-xs bg-green-100 text-green-600 rounded">
                            {trans.currency}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-green-600">
                        {trans.currency} {trans.amount.toLocaleString('en-US')}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(trans.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        trans.status === 'completed' ? 'bg-green-100 text-green-800' :
                        trans.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {trans.status === 'completed' ? 'Concluída' :
                         trans.status === 'pending' ? 'Pendente' : 'Processando'}
                      </span>
                      <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200">
                        <i className="ri-eye-line"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center">
                <i className="ri-exchange-line text-4xl text-gray-300 mb-4"></i>
                <p className="text-gray-600">Nenhuma transação encontrada</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ClientAnalytics = () => {
    const totalValue = clientSimulations.reduce((sum, sim) => sum + sim.valor_mercadoria, 0);
    const totalTransactions = clientTransactions.reduce((sum, trans) => sum + trans.amount, 0);
    const successRate = clientRequests.length > 0 ? 
      Math.round((clientRequests.filter(r => r.status === 'completed').length / clientRequests.length) * 100) : 0;

    return (
      <div className="space-y-6">
        {/* KPIs consolidados do cliente */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Volume de Negócios</p>
                <p className="text-xl font-bold text-green-700">
                  R$ {totalValue.toLocaleString('pt-BR')}
                </p>
              </div>
              <i className="ri-money-dollar-circle-line text-green-600 text-xl"></i>
            </div>
            <p className="text-xs text-green-600 mt-1">Simulações de viabilidade</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Total Operações</p>
                <p className="text-xl font-bold text-blue-700">
                  {clientRequests.length + clientSimulations.length + clientTransactions.length}
                </p>
              </div>
              <i className="ri-bar-chart-line text-blue-600 text-xl"></i>
            </div>
            <p className="text-xs text-blue-600 mt-1">Todas as atividades</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">Taxa de Sucesso</p>
                <p className="text-xl font-bold text-purple-700">{successRate}%</p>
              </div>
              <i className="ri-heart-3-line text-purple-600 text-xl"></i>
            </div>
            <p className="text-xs text-purple-600 mt-1">Solicitações concluídas</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">Atividade</p>
                <p className="text-xl font-bold text-orange-700">
                  {client?.last_import_date ? 
                    Math.floor((Date.now() - new Date(client.last_import_date).getTime()) / (1000 * 60 * 60 * 24)) 
                    : 0}
                </p>
              </div>
              <i className="ri-calendar-line text-orange-600 text-xl"></i>
            </div>
            <p className="text-xs text-orange-600 mt-1">dias desde último acesso</p>
          </div>
        </div>

        {/* Resumo de atividades */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h4 className="font-semibold text-gray-900 mb-4">Resumo de Atividades</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Solicitações</span>
                <span className="font-medium">{clientRequests.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Documentos</span>
                <span className="font-medium">{clientDocuments.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Simulações</span>
                <span className="font-medium">{clientSimulations.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Transações</span>
                <span className="font-medium">{clientTransactions.length}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h4 className="font-semibold text-gray-900 mb-4">Principais NCMs</h4>
            <div className="space-y-3">
              {Array.from(new Set(clientSimulations.map(s => s.ncm_code)))
                .slice(0, 5)
                .map((ncm, index) => (
                <div key={ncm} className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{ncm}</p>
                    <p className="text-xs text-gray-500">
                      {clientSimulations.filter(s => s.ncm_code === ncm).length} simulações
                    </p>
                  </div>
                </div>
              ))}
              {clientSimulations.length === 0 && (
                <p className="text-sm text-gray-500">Nenhum NCM encontrado</p>
              )}
            </div>
          </div>
        </div>

        {/* Timeline de atividades */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Timeline de Atividades</h4>
          <div className="space-y-4">
            {[
              ...clientRequests.map(r => ({ type: 'request', data: r, date: r.created_at })),
              ...clientDocuments.map(d => ({ type: 'document', data: d, date: d.upload_date })),
              ...clientSimulations.map(s => ({ type: 'simulation', data: s, date: s.created_at })),
              ...clientTransactions.map(t => ({ type: 'transaction', data: t, date: t.created_at }))
            ]
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .slice(0, 10)
              .map((activity, index) => (
                <div key={index} className="flex space-x-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'request' ? 'bg-blue-500' :
                    activity.type === 'document' ? 'bg-red-500' :
                    activity.type === 'simulation' ? 'bg-green-500' :
                    'bg-purple-500'
                  }`}></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {activity.type === 'request' ? `Solicitação: ${(activity.data as any).title}` :
                       activity.type === 'document' ? `Documento: ${(activity.data as any).filename}` :
                       `Simulação: ${(activity.data as any).product_name}`}
                    </p>
                    <p className="text-xs text-gray-600">
                      {new Date((activity.data as any).created_at || (activity.data as any).upload_date).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <i className="ri-user-line text-4xl text-gray-300 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Cliente não encontrado</h3>
          <p className="text-gray-600 mb-6">O cliente solicitado não existe ou foi removido.</p>
          <Link
            href="/admin/clients"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            Voltar para Clientes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/clients"
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <i className="ri-arrow-left-line text-xl"></i>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{client.company_name}</h1>
            <p className="text-gray-600">CNPJ: {client.cnpj}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig[client.status].color}`}>
              <i className={`${statusConfig[client.status].icon} mr-1`}></i>
              {statusConfig[client.status].label}
            </span>
          </div>

          <Link
            href={`/admin/clients/${client.id}/edit`}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap"
          >
            <i className="ri-edit-line mr-2"></i>
            Editar Cliente
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { key: 'overview', label: 'Visão Geral', icon: 'ri-dashboard-line' },
            { key: 'requests', label: 'Solicitações', icon: 'ri-file-list-line' },
            { key: 'documents', label: 'Documentos', icon: 'ri-folder-line' },
            { key: 'simulations', label: 'Simulações', icon: 'ri-calculator-line' },
            { key: 'transactions', label: 'Transações', icon: 'ri-exchange-line' },
            { key: 'analytics', label: 'Analytics', icon: 'ri-bar-chart-line' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <i className={tab.icon}></i>
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações da Empresa</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Razão Social</label>
                    <p className="text-gray-900 font-medium">{client.company_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">CNPJ</label>
                    <p className="text-gray-900">{client.cnpj}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Segmento</label>
                    <p className="text-gray-900">{client.segment}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Tipo de Negócio</label>
                    <p className="text-gray-900">{client.business_type}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">E-mail</label>
                    <p className="text-gray-900">{client.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Telefone</label>
                    <p className="text-gray-900">{client.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Website</label>
                    <p className="text-gray-900">{client.website || 'Não informado'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Porte da Empresa</label>
                    <span className={`px-2 py-1 rounded-full text-sm font-medium ${sizeConfig[client.size_category].color}`}>
                      {sizeConfig[client.size_category].label}
                    </span>
                  </div>
                </div>
              </div>

              {client.description && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <label className="text-sm font-medium text-gray-500 block mb-2">Descrição</label>
                  <p className="text-gray-900">{client.description}</p>
                </div>
              )}
            </div>

            {/* Address */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Endereço</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Endereço Completo</label>
                  <p className="text-gray-900">{client.address || 'Não informado'}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Cidade</label>
                    <p className="text-gray-900">{client.city}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Estado</label>
                    <p className="text-gray-900">{client.state}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Person */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pessoa de Contato</h3>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {client.contact_person.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{client.contact_person}</p>
                  <p className="text-sm text-gray-600">Contato Principal</p>
                </div>
                <div className="flex space-x-2 ml-auto">
                  <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <i className="ri-phone-line"></i>
                  </button>
                  <button className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                    <i className="ri-mail-line"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Stats */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Estatísticas</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total de Solicitações</span>
                  <span className="text-xl font-bold text-blue-600">{clientRequests.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Concluídas</span>
                  <span className="text-xl font-bold text-green-600">
                    {clientRequests.filter(r => r.status === 'completed').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Taxa de Sucesso</span>
                  <span className="text-xl font-bold text-purple-600">
                    {clientRequests.length > 0 ? 
                      Math.round((clientRequests.filter(r => r.status === 'completed').length / clientRequests.length) * 100) 
                      : 0}%
                  </span>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <span className="text-sm text-gray-600">Documentos</span>
                  <p className="text-lg font-bold text-gray-900">{clientDocuments.length}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Simulações</span>
                  <p className="text-lg font-bold text-gray-900">{clientSimulations.length}</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h3>
              <div className="space-y-3">
                <Link
                  href={`/admin/requests/new?client=${client.id}`}
                  className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-left whitespace-nowrap block"
                >
                  <i className="ri-add-line mr-2"></i>
                  Nova Solicitação
                </Link>
                <button className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-left whitespace-nowrap">
                  <i className="ri-phone-line mr-2"></i>
                  Ligar para Cliente
                </button>
                <button className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-left whitespace-nowrap">
                  <i className="ri-mail-line mr-2"></i>
                  Enviar E-mail
                </button>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Atividade Recente</h3>
              <div className="space-y-4">
                {[...clientRequests, ...clientDocuments, ...clientSimulations]
                  .sort((a, b) => new Date(b.created_at || b.upload_date).getTime() - new Date(a.created_at || a.upload_date).getTime())
                  .slice(0, 5)
                  .map((item, index) => (
                    <div key={index} className="flex space-x-3">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        'title' in item ? 'bg-blue-500' :
                        'filename' in item ? 'bg-red-500' :
                        'bg-green-500'
                      }`}></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {'title' in item ? `Solicitação: ${item.title}` :
                           'filename' in item ? `Documento: ${item.filename}` :
                           `Simulação: ${(item as any).product_name}`}
                        </p>
                        <p className="text-xs text-gray-600">
                          {new Date((item as any).created_at || (item as any).upload_date).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  ))}
                {clientRequests.length === 0 && clientDocuments.length === 0 && clientSimulations.length === 0 && (
                  <p className="text-sm text-gray-500">Nenhuma atividade recente</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'requests' && <ClientRequests />}
      {activeTab === 'documents' && <ClientDocuments />}
      {activeTab === 'simulations' && <ClientSimulations />}
      {activeTab === 'transactions' && <ClientTransactions />}
      {activeTab === 'analytics' && <ClientAnalytics />}
    </div>
  );
}
