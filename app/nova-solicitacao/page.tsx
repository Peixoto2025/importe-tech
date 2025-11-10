
'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';

// Modal Components
const SLAModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <i className="ri-time-line text-blue-600 mr-3"></i>
              SLA por Plano
            </h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              <i className="ri-close-line"></i>
            </button>
          </div>
          
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-xl">
              <h3 className="text-xl font-semibold text-purple-700 mb-4">Plano Premium</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-2"></i>
                  <span><strong>Resposta inicial:</strong> até 4 horas</span>
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-2"></i>
                  <span><strong>Primeiro orçamento:</strong> até 24 horas</span>
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-2"></i>
                  <span><strong>Consultoria especializada:</strong> Incluída</span>
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-2"></i>
                  <span><strong>Suporte prioritário:</strong> 24/7</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl">
              <h3 className="text-xl font-semibold text-blue-700 mb-4">Plano Standard</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-2"></i>
                  <span><strong>Resposta inicial:</strong> até 8 horas</span>
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-2"></i>
                  <span><strong>Primeiro orçamento:</strong> até 48 horas</span>
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-500 mr-2"></i>
                  <span><strong>Suporte padrão:</strong> Horário comercial</span>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              <div className="flex items-start">
                <i className="ri-information-line text-yellow-600 mr-2 mt-1"></i>
                <div>
                  <p className="text-sm text-yellow-800">
                    <strong>Nota:</strong> Os prazos podem variar dependendo da complexidade do produto e disponibilidade dos fornecedores. Solicitações urgentes podem ter SLA reduzido mediante análise.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SourcingModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <i className="ri-global-line text-blue-600 mr-3"></i>
              Sourcing Global
            </h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              <i className="ri-close-line"></i>
            </button>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">Principais Mercados</h4>
                <ul className="space-y-1 text-sm text-blue-700">
                  <li>• China (Guangzhou, Shenzhen)</li>
                  <li>• Coreia do Sul</li>
                  <li>• Estados Unidos</li>
                  <li>• Alemanha</li>
                  <li>• Itália</li>
                </ul>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-800 mb-2">Certificações</h4>
                <ul className="space-y-1 text-sm text-green-700">
                  <li>• ISO 9001/14001</li>
                  <li>• CE Marking</li>
                  <li>• FDA Approval</li>
                  <li>• INMETRO</li>
                  <li>• RoHS/REACH</li>
                </ul>
              </div>
            </div>

            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-indigo-800 mb-4">Processo de Verificação</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">1</div>
                  <span className="text-sm">Análise de capacidade produtiva</span>
                </div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">2</div>
                  <span className="text-sm">Verificação de certificações e licenças</span>
                </div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">3</div>
                  <span className="text-sm">Auditoria de qualidade e compliance</span>
                </div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">4</div>
                  <span className="text-sm">Histórico de performance e entregas</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-2">Vantagens da Nossa Rede</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-center">
                  <i className="ri-shield-check-line text-green-500 mr-2"></i>
                  Fornecedores pré-qualificados com due diligence completa
                </li>
                <li className="flex items-center">
                  <i className="ri-time-line text-blue-500 mr-2"></i>
                  Redução de 60% no tempo de sourcing
                </li>
                <li className="flex items-center">
                  <i className="ri-money-dollar-circle-line text-green-500 mr-2"></i>
                  Negociação de preços com base em volume consolidado
                </li>
                <li className="flex items-center">
                  <i className="ri-customer-service-2-line text-purple-500 mr-2"></i>
                  Gestão de relacionamento e comunicação
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const BestPracticesModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <i className="ri-shield-check-line text-blue-600 mr-3"></i>
              Boas Práticas
            </h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              <i className="ri-close-line"></i>
            </button>
          </div>
          
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-green-50 to-teal-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-green-800 mb-4">Due Diligence Completa</h3>
              <div className="space-y-3 text-sm text-green-700">
                <div className="flex items-start">
                  <i className="ri-check-double-line mr-2 mt-1"></i>
                  <div>
                    <strong>Verificação Legal:</strong> Registro da empresa, licenças de operação, situação fiscal
                  </div>
                </div>
                <div className="flex items-start">
                  <i className="ri-check-double-line mr-2 mt-1"></i>
                  <div>
                    <strong>Capacidade Financeira:</strong> Análise de solidez financeira e histórico de crédito
                  </div>
                </div>
                <div className="flex items-start">
                  <i className="ri-check-double-line mr-2 mt-1"></i>
                  <div>
                    <strong>Auditoria Técnica:</strong> Inspeção de instalações e processos produtivos
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-blue-800 mb-4">Compliance Internacional</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-blue-700 mb-2">Regulamentações</h4>
                  <ul className="space-y-1 text-sm text-blue-600">
                    <li>• ANVISA (produtos regulamentados)</li>
                    <li>• INMETRO (certificações)</li>
                    <li>• Receita Federal (classificação)</li>
                    <li>• IBAMA (licenças ambientais)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-blue-700 mb-2">Documentação</h4>
                  <ul className="space-y-1 text-sm text-blue-600">
                    <li>• Certificados de origem</li>
                    <li>• Laudos técnicos</li>
                    <li>• Registros sanitários</li>
                    <li>• Declarações de conformidade</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200">
              <h3 className="text-lg font-semibold text-yellow-800 mb-4">Gestão de Riscos</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <i className="ri-alert-line text-yellow-600 mr-3"></i>
                  <div>
                    <strong className="text-yellow-800">Risco Cambial:</strong>
                    <span className="text-yellow-700 ml-2">Hedging e estratégias de proteção</span>
                  </div>
                </div>
                <div className="flex items-center">
                  <i className="ri-truck-line text-yellow-600 mr-3"></i>
                  <div>
                    <strong className="text-yellow-800">Risco Logístico:</strong>
                    <span className="text-yellow-700 ml-2">Seguros de transporte e contingência</span>
                  </div>
                </div>
                <div className="flex items-center">
                  <i className="ri-scales-line text-yellow-600 mr-3"></i>
                  <div>
                    <strong className="text-yellow-800">Risco Regulatório:</strong>
                    <span className="text-yellow-700 ml-2">Monitoramento de mudanças normativas</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-purple-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-purple-800 mb-4">Qualidade e Controle</h3>
              <div className="space-y-2 text-sm text-purple-700">
                <div className="flex items-center">
                  <i className="ri-search-line text-purple-600 mr-2"></i>
                  <span>Inspeção pré-embarque obrigatória</span>
                </div>
                <div className="flex items-center">
                  <i className="ri-microscope-line text-purple-600 mr-2"></i>
                  <span>Testes de laboratório quando aplicável</span>
                </div>
                <div className="flex items-center">
                  <i className="ri-file-list-3-line text-purple-600 mr-2"></i>
                  <span>Relatórios de qualidade detalhados</span>
                </div>
                <div className="flex items-center">
                  <i className="ri-camera-line text-purple-600 mr-2"></i>
                  <span>Documentação fotográfica do produto</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function NovaSolicitacao() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quantity: '',
    target_price: '',
    supplier_url: '',
    comments: ''
  });

  // Modal states
  const [slaModalOpen, setSlaModalOpen] = useState(false);
  const [sourcingModalOpen, setSourcingModalOpen] = useState(false);
  const [practicesModalOpen, setPracticesModalOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isFormValid = formData.title.trim() && formData.description.trim() && formData.quantity.trim();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const newFiles = Array.from(e.dataTransfer.files).filter(file => 
        file.size <= 10 * 1024 * 1024
      );
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).filter(file => 
        file.size <= 10 * 1024 * 1024
      );
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const uploadFile = async (file: File, requestId: string): Promise<string | null> => {
    try {
      const fileName = `${requestId}/${Date.now()}-${file.name}`;
      
      const { data, error } = await supabase.storage
        .from('sourcing_attachments')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Erro no upload:', error);
        return null;
      }

      const { data: urlData } = supabase.storage
        .from('sourcing_attachments')
        .getPublicUrl(fileName);

      return urlData.publicUrl;
    } catch (error) {
      console.error('Erro no upload do arquivo:', error);
      return null;
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || !mounted) return;
    
    setLoading(true);

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        alert('Você precisa estar logado para criar uma solicitação');
        setLoading(false);
        return;
      }

      // Criar a solicitação
      const { data: req, error: insertError } = await supabase
        .from('sourcing_requests')
        .insert({
          created_by: user.id,
          title: formData.title,
          description: formData.description,
          quantity: parseInt(formData.quantity) || 1,
          target_price_usd: parseFloat(formData.target_price) || null,
          supplier_url: formData.supplier_url || null,
          comments: formData.comments || null,
          status: 'novo',
          priority: 'normal',
          sla_due: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (insertError) {
        console.error('Erro ao criar solicitação:', insertError);
        throw insertError;
      }

      // Upload dos arquivos
      const uploadPromises = files.map(async (file) => {
        const fileUrl = await uploadFile(file, req.id.toString());
        
        if (fileUrl) {
          const { error: attachmentError } = await supabase
            .from('sourcing_attachment')
            .insert({
              request_id: req.id,
              file_url: fileUrl,
              mime_type: file.type,
              file_name: file.name,
              file_size: file.size,
              uploaded_at: new Date().toISOString()
            });

          if (attachmentError) {
            console.error('Erro ao salvar anexo:', attachmentError);
          }
        }
      });

      await Promise.all(uploadPromises);

      // Criar notificação para admins
      const { error: notificationError } = await supabase
        .from('notifications')
        .insert({
          user_id: user.id,
          type: 'new_request',
          title: 'Nova Solicitação Criada',
          message: `Nova solicitação: ${formData.title}`,
          data: { request_id: req.id },
          created_at: new Date().toISOString()
        });

      if (notificationError) {
        console.error('Erro ao criar notificação:', notificationError);
      }

      alert('Solicitação criada com sucesso!');
      router.push('/historico');
    } catch (error) {
      console.error('Erro ao criar solicitação:', error);
      alert('Erro ao criar solicitação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Modals */}
      <SLAModal isOpen={slaModalOpen} onClose={() => setSlaModalOpen(false)} />
      <SourcingModal isOpen={sourcingModalOpen} onClose={() => setSourcingModalOpen(false)} />
      <BestPracticesModal isOpen={practicesModalOpen} onClose={() => setPracticesModalOpen(false)} />

      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">
              Plataforma de Sourcing Inteligente
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Conecte-se com fornecedores globais verificados e otimize sua cadeia de suprimentos com nossa expertise em comércio exterior
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-white">
            {/* SLA Information */}
            <div className="text-center cursor-pointer hover:bg-white/10 rounded-xl p-4 transition-all" onClick={() => setSlaModalOpen(true)}>
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-time-line text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">SLA por Plano</h3>
              <div className="text-blue-100 space-y-1">
                <p className="text-sm">Premium: até 24h</p>
                <p className="text-sm">Standard: até 48h</p>
              </div>
              <p className="text-xs text-blue-200 mt-2">Clique para ver detalhes</p>
            </div>
            
            {/* Global Sourcing */}
            <div className="text-center cursor-pointer hover:bg-white/10 rounded-xl p-4 transition-all" onClick={() => setSourcingModalOpen(true)}>
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-global-line text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">Sourcing Global</h3>
              <div className="text-blue-100 space-y-1">
                <p className="text-sm">Fornecedores verificados</p>
                <p className="text-sm">Certificados internacionais</p>
              </div>
              <p className="text-xs text-blue-200 mt-2">Clique para ver detalhes</p>
            </div>
            
            {/* Best Practices */}
            <div className="text-center cursor-pointer hover:bg-white/10 rounded-xl p-4 transition-all" onClick={() => setPracticesModalOpen(true)}>
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-shield-check-line text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">Boas Práticas</h3>
              <div className="text-blue-100 space-y-1">
                <p className="text-sm">Due diligence completa</p>
                <p className="text-sm">Compliance internacional</p>
              </div>
              <p className="text-xs text-blue-200 mt-2">Clique para ver detalhes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="max-w-4xl mx-auto px-4 pb-12 -mt-8">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Informações do Produto */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">
                  Informações do Produto
                </h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome do produto *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Parafusos de aço inoxidável M8"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrição detalhada *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Descreva especificações técnicas, materiais, certificações necessárias..."
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quantidade *
                    </label>
                    <input
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="1000"
                      min="1"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preço-alvo (USD)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.target_price}
                      onChange={(e) => setFormData({...formData, target_price: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="25.50"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              {/* Informações Adicionais */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">
                  Informações Adicionais
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Link do fornecedor (opcional)
                  </label>
                  <input
                    type="url"
                    value={formData.supplier_url}
                    onChange={(e) => setFormData({...formData, supplier_url: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://exemplo.com/produto"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Link de referência para o produto desejado
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comentários
                  </label>
                  <textarea
                    value={formData.comments}
                    onChange={(e) => setFormData({...formData, comments: e.target.value})}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Informações adicionais, urgência, preferências de fornecedor..."
                  />
                </div>

                {/* Upload de Arquivos */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Anexos (opcional)
                  </label>
                  <div
                    className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                      dragActive 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                  >
                    <i className="ri-upload-cloud-2-line text-3xl text-gray-400 mb-2"></i>
                    <p className="text-sm text-gray-600 mb-2">
                      Arraste arquivos aqui ou <span className="text-blue-500">clique para selecionar</span>
                    </p>
                    <p className="text-xs text-gray-500">
                      Imagens, PDF, DOC até 10MB cada
                    </p>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileInput}
                      accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>

                  {files.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {files.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <i className="ri-file-line text-gray-500"></i>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{file.name}</p>
                              <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <i className="ri-close-line"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-6 border-t">
              <button
                type="submit"
                disabled={!isFormValid || loading}
                className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition-all ${
                  !isFormValid || loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transform hover:scale-[1.02]'
                } whitespace-nowrap`}
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Enviando solicitação...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <i className="ri-send-plane-line"></i>
                    <span>Enviar Solicitação</span>
                  </div>
                )}
              </button>
              
              {!isFormValid && (
                <p className="text-sm text-red-500 mt-2 text-center">
                  Preencha os campos obrigatórios para continuar
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
