
'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Header from '../../components/Header';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface DocumentFile {
  id: string;
  name: string;
  file: File;
  required: boolean;
  url?: string;
  uploadedBy: 'client' | 'admin';
  uploadDate: Date;
  adminNotes?: string;
}

function OnboardingCambioContent() {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    companyName: '',
    cnpj: '',
    legalRepresentative: '',
    cpf: '',
    email: '',
    phone: '',
    address: '',
    businessActivity: '',
    monthlyTurnover: '',
    expectedOperationVolume: ''
  });
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isPreFilled, setIsPreFilled] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<DocumentFile | null>(null);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [showAdminUploadModal, setShowAdminUploadModal] = useState(false);
  const [adminUploadData, setAdminUploadData] = useState({
    documentType: '',
    customName: '',
    notes: '',
    file: null as File | null
  });
  const [uploadingAdminDoc, setUploadingAdminDoc] = useState(false);

  const user = {
    name: 'João Silva',
    plan: 'Prata',
    type: 'admin' as const
  };

  useEffect(() => {
    const fromViabilidade = searchParams.get('from') === 'viabilidade';
    const preFilledCompanyName = searchParams.get('companyName');
    const preFilledCnpj = searchParams.get('cnpj');
    const preFilledCep = searchParams.get('cep');

    if (fromViabilidade && preFilledCompanyName && preFilledCnpj) {
      fetchCompanyDataByCnpj(preFilledCnpj, preFilledCep || '');
      setIsPreFilled(true);
    }
  }, [searchParams]);

  const fetchCompanyDataByCnpj = async (cnpj: string, cep: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockData = {
        companyName: 'Tech Imports Ltda',
        cnpj: cnpj,
        legalRepresentative: 'João Silva Santos',
        cpf: '123.456.789-00',
        email: 'joao@techimports.com.br',
        phone: '(11) 99999-8888',
        address: 'Av. Paulista, 1000 - Sala 101, Bela Vista, São Paulo - SP, 01310-100',
        businessActivity: 'Importação e comercialização de produtos eletrônicos e acessórios tecnológicos para revenda no mercado nacional.'
      };

      setFormData(prev => ({
        ...prev,
        ...mockData
      }));

      alert('Dados preenchidos automaticamente com base no CNPJ informado!');
    } catch (error) {
      console.error('Erro ao buscar dados da empresa:', error);
    }
  };

  const requiredDocuments = [
    { id: 'contrato_social', name: 'Contrato Social Consolidado', required: true },
    { id: 'cartao_cnpj', name: 'Cartão CNPJ Atualizado', required: true },
    { id: 'rg_representante', name: 'RG do Representante Legal', required: true },
    { id: 'cpf_representante', name: 'CPF do Representante Legal', required: true },
    { id: 'comprovante_endereco', name: 'Comprovante de Endereço Empresa', required: true },
    { id: 'declaracao_ir', name: 'Declaração de Imposto de Renda (última)', required: true },
    { id: 'balanco_patrimonial', name: 'Balanço Patrimonial', required: false },
    { id: 'dre', name: 'DRE - Demonstração do Resultado', required: false }
  ];

  const additionalDocumentTypes = [
    { id: 'procuracao', name: 'Procuração' },
    { id: 'ata_assembleia', name: 'Ata de Assembleia' },
    { id: 'certidao_negativa', name: 'Certidão Negativa' },
    { id: 'alvara_funcionamento', name: 'Alvará de Funcionamento' },
    { id: 'inscricao_estadual', name: 'Inscrição Estadual' },
    { id: 'ficha_cadastral', name: 'Ficha Cadastral Simplificada' },
    { id: 'outros', name: 'Outros Documentos' }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileUpload = (documentId: string, file: File, uploadedBy: 'client' | 'admin' = 'client', notes?: string) => {
    const fileUrl = URL.createObjectURL(file);

    const newDocument: DocumentFile = {
      id: documentId + '_' + Date.now(),
      name: file.name,
      file: file,
      required: requiredDocuments.find(doc => doc.id === documentId)?.required || false,
      url: fileUrl,
      uploadedBy: uploadedBy,
      uploadDate: new Date(),
      adminNotes: notes
    };

    setDocuments(prev => [...prev, newDocument]);
  };

  const removeDocument = (documentId: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== documentId));
  };

  const handleViewDocument = (document: DocumentFile) => {
    setSelectedDocument(document);
    setShowDocumentViewer(true);
  };

  const handleDownloadDocument = (document: DocumentFile) => {
    if (document.url) {
      const link = document.createElement('a');
      link.href = document.url;
      link.download = document.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleShareDocument = async (document: DocumentFile) => {
    if (navigator.share && document.url) {
      try {
        await navigator.share({
          title: document.name,
          url: document.url
        });
      } catch (error) {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(document.url);
          alert('Link copiado para a área de transferência!');
        }
      }
    } else if (navigator.clipboard && document.url) {
      await navigator.clipboard.writeText(document.url);
      alert('Link copiado para a área de transferência!');
    }
  };

  const handleAdminUpload = async () => {
    if (!adminUploadData.file) return;

    setUploadingAdminDoc(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const documentId = adminUploadData.documentType === 'outros' ? 'custom' : adminUploadData.documentType;
      const fileName = adminUploadData.customName || adminUploadData.file.name;
      
      const modifiedFile = new File([adminUploadData.file], fileName, {
        type: adminUploadData.file.type
      });

      handleFileUpload(documentId, modifiedFile, 'admin', adminUploadData.notes);
      
      alert('Documento enviado pelo admin com sucesso!');
      setShowAdminUploadModal(false);
      setAdminUploadData({
        documentType: '',
        customName: '',
        notes: '',
        file: null
      });
    } catch (error) {
      console.error('Erro ao enviar documento:', error);
      alert('Erro ao enviar documento. Tente novamente.');
    } finally {
      setUploadingAdminDoc(false);
    }
  };

  const handleApproval = async () => {
    setApprovalLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert('Conta aprovada com sucesso! O cliente foi notificado por email.');
      setShowApprovalModal(false);
    } catch (error) {
      console.error('Erro ao aprovar:', error);
      alert('Erro ao aprovar a conta. Tente novamente.');
    } finally {
      setApprovalLoading(false);
    }
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(formData.companyName && formData.cnpj && formData.legalRepresentative && formData.cpf);
      case 2:
        return !!(formData.email && formData.phone && formData.address);
      case 3:
        return !!(formData.businessActivity && formData.monthlyTurnover);
      case 4:
        const requiredDocs = requiredDocuments.filter(doc => doc.required);
        const uploadedRequiredDocs = documents.filter(doc => doc.required);
        return uploadedRequiredDocs.length >= requiredDocs.length;
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCompletedSteps(prev => [...prev, currentStep]);
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert('Documentação enviada com sucesso! Nossa equipe analisará em até 2 dias úteis.');
    } catch (error) {
      console.error('Erro ao enviar:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Dados da Empresa</h2>
        <p className="text-gray-600">Informações básicas da sua empresa para fechamento de câmbio</p>
        {isPreFilled && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 text-sm">
              <i className="ri-check-line mr-1"></i>
              Dados preenchidos automaticamente com base na viabilidade aceita
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Razão Social da Empresa *
          </label>
          <input
            type="text"
            name="companyName"
            value={formData.companyName}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            CNPJ *
          </label>
          <input
            type="text"
            name="cnpj"
            value={formData.cnpj}
            onChange={handleInputChange}
            placeholder="00.000.000/0001-00"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Representante Legal *
          </label>
          <input
            type="text"
            name="legalRepresentative"
            value={formData.legalRepresentative}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            CPF do Representante *
          </label>
          <input
            type="text"
            name="cpf"
            value={formData.cpf}
            onChange={handleInputChange}
            placeholder="000.000.000-00"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Informações de Contato</h2>
        <p className="text-gray-600">Dados para comunicação durante o processo</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Corporativo *
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Telefone *
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            placeholder="(11) 99999-9999"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Endereço Completo da Empresa *
        </label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleInputChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Informações Financeiras</h2>
        <p className="text-gray-600">Dados sobre a atividade e volume de operações</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Atividade Principal da Empresa *
        </label>
        <textarea
          name="businessActivity"
          value={formData.businessActivity}
          onChange={handleInputChange}
          rows={3}
          placeholder="Descreva a atividade principal da empresa..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Faturamento Mensal Médio *
          </label>
          <div className="relative">
            <select
              name="monthlyTurnover"
              value={formData.monthlyTurnover}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
              required
            >
              <option value="">Selecione</option>
              <option value="ate_100k">Até R$ 100.000</option>
              <option value="100k_500k">R$ 100.001 - R$ 500.000</option>
              <option value="500k_1m">R$ 500.001 - R$ 1.000.000</option>
              <option value="1m_5m">R$ 1.000.001 - R$ 5.000.000</option>
              <option value="acima_5m">Acima de R$ 5.000.000</option>
            </select>
            <i className="ri-arrow-down-s-line absolute right-2 top-3 pointer-events-none"></i>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Volume Esperado de Operações de Câmbio (USD/mês)
          </label>
          <input
            type="text"
            name="expectedOperationVolume"
            value={formData.expectedOperationVolume}
            onChange={handleInputChange}
            placeholder="Ex: USD 50.000"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Documentação</h2>
        <p className="text-gray-600">Envio e gerenciamento de documentos necessários para análise</p>
      </div>

      {user.type === 'admin' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <i className="ri-upload-line text-blue-600"></i>
              <div>
                <h4 className="font-medium text-blue-900">Área Administrativa</h4>
                <p className="text-sm text-blue-700">
                  Envie documentos adicionais ou substitutos para o cliente
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowAdminUploadModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap"
            >
              <i className="ri-add-line mr-2"></i>
              Anexar Documento
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900 text-lg">Documentos Obrigatórios</h3>
        {requiredDocuments.map((doc) => {
          const relatedDocs = documents.filter(d => d.id.startsWith(doc.id));

          return (
            <div key={doc.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-900">{doc.name}</span>
                  <span className="text-red-500 text-sm">*</span>
                </div>
              </div>

              {relatedDocs.length > 0 ? (
                <div className="space-y-2">
                  {relatedDocs.map((uploadedDoc) => (
                    <div key={uploadedDoc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <i className={`ri-file-line ${uploadedDoc.uploadedBy === 'admin' ? 'text-blue-600' : 'text-green-600'}`}></i>
                        <div>
                          <p className="font-medium text-gray-900">{uploadedDoc.name}</p>
                          <div className="flex items-center space-x-2 text-xs text-gray-500">
                            <span>Enviado por: {uploadedDoc.uploadedBy === 'admin' ? 'Admin' : 'Cliente'}</span>
                            <span>•</span>
                            <span>{uploadedDoc.uploadDate.toLocaleDateString('pt-BR')}</span>
                            {uploadedDoc.adminNotes && (
                              <>
                                <span>•</span>
                                <span className="text-blue-600">Com observações</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleViewDocument(uploadedDoc)}
                          className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                          title="Visualizar documento"
                        >
                          <i className="ri-eye-line"></i>
                        </button>
                        <button
                          onClick={() => handleDownloadDocument(uploadedDoc)}
                          className="p-2 text-green-600 hover:text-green-700 hover:bg-green-100 rounded-lg transition-colors"
                          title="Baixar documento"
                        >
                          <i className="ri-download-line"></i>
                        </button>
                        <button
                          onClick={() => handleShareDocument(uploadedDoc)}
                          className="p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-100 rounded-lg transition-colors"
                          title="Compartilhar documento"
                        >
                          <i className="ri-share-line"></i>
                        </button>
                        <button
                          onClick={() => removeDocument(uploadedDoc.id)}
                          className="p-2 text-red-600 hover:text-red-700 hover:bg-red-100 rounded-lg transition-colors"
                          title="Remover documento"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleFileUpload(doc.id, file, 'client');
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Formatos aceitos: PDF, JPG, PNG (máx. 5MB)
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {/* Documentos Adicionais/Opcionais */}
        {documents.filter(doc => !requiredDocuments.some(req => doc.id.startsWith(req.id))).length > 0 && (
          <>
            <h3 className="font-semibold text-gray-900 text-lg mt-8">Documentos Adicionais</h3>
            <div className="space-y-2">
              {documents
                .filter(doc => !requiredDocuments.some(req => doc.id.startsWith(req.id)))
                .map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <i className={`ri-file-line ${doc.uploadedBy === 'admin' ? 'text-blue-600' : 'text-green-600'}`}></i>
                      <div>
                        <p className="font-medium text-gray-900">{doc.name}</p>
                        <div className="flex items-center space-x-2 text-xs text-gray-500">
                          <span>Enviado por: {doc.uploadedBy === 'admin' ? 'Admin' : 'Cliente'}</span>
                          <span>•</span>
                          <span>{doc.uploadDate.toLocaleDateString('pt-BR')}</span>
                          {doc.adminNotes && (
                            <>
                              <span>•</span>
                              <span className="text-blue-600">Com observações</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleViewDocument(doc)}
                        className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Visualizar documento"
                      >
                        <i className="ri-eye-line"></i>
                      </button>
                      <button
                        onClick={() => handleDownloadDocument(doc)}
                        className="p-2 text-green-600 hover:text-green-700 hover:bg-green-100 rounded-lg transition-colors"
                        title="Baixar documento"
                      >
                        <i className="ri-download-line"></i>
                      </button>
                      <button
                        onClick={() => handleShareDocument(doc)}
                        className="p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-100 rounded-lg transition-colors"
                        title="Compartilhar documento"
                      >
                        <i className="ri-share-line"></i>
                      </button>
                      <button
                        onClick={() => removeDocument(doc.id)}
                        className="p-2 text-red-600 hover:text-red-700 hover:bg-red-100 rounded-lg transition-colors"
                        title="Remover documento"
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </>
        )}
      </div>

      {user.type === 'admin' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <i className="ri-shield-check-line text-blue-600"></i>
              <div>
                <h4 className="font-medium text-blue-900">Análise Administrativa</h4>
                <p className="text-sm text-blue-700">
                  Documentação completa e pronta para aprovação
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowApprovalModal(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium whitespace-nowrap"
            >
              <i className="ri-check-line mr-2"></i>
              Aprovar
            </button>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <i className="ri-information-line text-blue-600"></i>
          <div>
            <h4 className="font-medium text-blue-900">Informações sobre Documentos</h4>
            <p className="text-sm text-blue-700">
              • Documentos marcados com * são obrigatórios para análise<br/>
              • Documentos opcionais podem acelerar o processo de aprovação<br/>
              • Admins podem anexar documentos adicionais ou substitutos<br/>
              • Todos os documentos podem ser visualizados, baixados e compartilhados
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="text-center space-y-6">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
        <i className="ri-check-line text-3xl text-green-600"></i>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Onboarding Concluído!</h2>
        <p className="text-gray-600 mb-6">
          Sua documentação foi enviada com sucesso. Nossa equipe analisará os documentos em até 2 dias úteis.
        </p>
      </div>

      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Próximos Passos:</h3>
        <ul className="text-left space-y-2 text-sm text-gray-700">
          <li className="flex items-center space-x-2">
            <i className="ri-check-line text-green-600"></i>
            <span>Análise da documentação (1-2 dias úteis)</span>
          </li>
          <li className="flex items-center space-x-2">
            <i className="ri-time-line text-blue-600"></i>
            <span>Contato do nosso especialista em câmbio</span>
          </li>
          <li className="flex items-center space-x-2">
            <i className="ri-bank-line text-blue-600"></i>
            <span>Abertura da conta de câmbio</span>
          </li>
          <li className="flex items-center space-x-2">
            <i className="ri-exchange-dollar-line text-blue-600"></i>
            <span>Início das operações de câmbio</span>
          </li>
        </ul>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Onboarding para Fechamento de Câmbio</h1>
          <p className="text-gray-600">Complete seu cadastro para começar a operar câmbio conosco</p>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            {[1, 2, 3, 4, 5].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep === step
                      ? 'bg-blue-600 text-white'
                      : completedSteps.includes(step)
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {completedSteps.includes(step) ? (
                    <i className="ri-check-line"></i>
                  ) : (
                    step
                  )}
                </div>
                {step < 5 && (
                  <div
                    className={`w-16 h-1 mx-2 ${
                      completedSteps.includes(step) ? 'bg-green-600' : 'bg-gray-200'
                    }`}
                  ></div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-between text-xs text-gray-500">
            <span>Dados da Empresa</span>
            <span>Contato</span>
            <span>Financeiro</span>
            <span>Documentos</span>
            <span>Concluído</span>
          </div>
        </div>

        <Card>
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
          {currentStep === 5 && renderStep5()}

          {currentStep < 5 && (
            <div className="flex justify-between pt-6 border-t">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
              >
                <i className="ri-arrow-left-line mr-2"></i>
                Voltar
              </Button>

              <Button
                onClick={currentStep === 4 ? handleSubmit : nextStep}
                disabled={!validateStep(currentStep)}
                loading={loading}
              >
                {currentStep === 4 ? 'Finalizar Onboarding' : 'Próximo'}
                {currentStep < 4 && <i className="ri-arrow-right-line ml-2"></i>}
              </Button>
            </div>
          )}
        </Card>
      </div>

      {showDocumentViewer && selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selectedDocument.name}</h2>
                <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                  <span>Enviado por: {selectedDocument.uploadedBy === 'admin' ? 'Admin' : 'Cliente'}</span>
                  <span>•</span>
                  <span>{selectedDocument.uploadDate.toLocaleDateString('pt-BR')}</span>
                </div>
                {selectedDocument.adminNotes && (
                  <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-sm">
                    <strong className="text-blue-900">Observações do Admin:</strong>
                    <p className="text-blue-700 mt-1">{selectedDocument.adminNotes}</p>
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleDownloadDocument(selectedDocument)}
                  className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  title="Baixar"
                >
                  <i className="ri-download-line text-xl"></i>
                </button>
                <button
                  onClick={() => handleShareDocument(selectedDocument)}
                  className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  title="Compartilhar"
                >
                  <i className="ri-share-line text-xl"></i>
                </button>
                <button
                  onClick={() => setShowDocumentViewer(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6 overflow-auto max-h-[calc(90vh-120px)]">
              {selectedDocument.url && selectedDocument.file.type.startsWith('image/') ? (
                <img
                  src={selectedDocument.url}
                  alt={selectedDocument.name}
                  className="w-full h-auto rounded-lg shadow-sm"
                />
              ) : (
                <div className="text-center py-12">
                  <i className="ri-file-line text-6xl text-gray-400 mb-4"></i>
                  <p className="text-gray-600 mb-4">Prévia não disponível para este tipo de arquivo</p>
                  <div className="flex items-center justify-center space-x-4">
                    <button
                      onClick={() => handleDownloadDocument(selectedDocument)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <i className="ri-download-line mr-2"></i>
                      Baixar Arquivo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showAdminUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <i className="ri-upload-line text-2xl text-blue-600"></i>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Anexar Documento</h3>
                  <p className="text-sm text-gray-600">Envie documentos para o cliente</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Documento
                  </label>
                  <div className="relative">
                    <select
                      value={adminUploadData.documentType}
                      onChange={(e) => setAdminUploadData(prev => ({ ...prev, documentType: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                      required
                    >
                      <option value="">Selecione o tipo</option>
                      {requiredDocuments.map(doc => (
                        <option key={doc.id} value={doc.id}>{doc.name}</option>
                      ))}
                      {additionalDocumentTypes.map(doc => (
                        <option key={doc.id} value={doc.id}>{doc.name}</option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-2 top-3 pointer-events-none"></i>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome Personalizado (opcional)
                  </label>
                  <input
                    type="text"
                    value={adminUploadData.customName}
                    onChange={(e) => setAdminUploadData(prev => ({ ...prev, customName: e.target.value }))}
                    placeholder="Nome específico para o documento"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Observações (opcional)
                  </label>
                  <textarea
                    value={adminUploadData.notes}
                    onChange={(e) => setAdminUploadData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Observações sobre o documento..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Arquivo
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      setAdminUploadData(prev => ({ ...prev, file: file || null }));
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Formatos aceitos: PDF, JPG, PNG, DOC, DOCX (máx. 10MB)
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 mt-6">
                <button
                  onClick={() => setShowAdminUploadModal(false)}
                  disabled={uploadingAdminDoc}
                  className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAdminUpload}
                  disabled={uploadingAdminDoc || !adminUploadData.documentType || !adminUploadData.file}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {uploadingAdminDoc ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Enviando...
                    </>
                  ) : (
                    <>
                      <i className="ri-upload-line mr-2"></i>
                      Anexar
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showApprovalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <i className="ri-shield-check-line text-2xl text-green-600"></i>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Confirmar Aprovação</h3>
                  <p className="text-sm text-gray-600">Esta ação não pode ser desfeita</p>
                </div>
              </div>

              <p className="text-gray-700 mb-6">
                Tem certeza que deseja aprovar esta conta de câmbio? O cliente receberá uma notificação por email confirmando a aprovação.
              </p>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowApprovalModal(false)}
                  disabled={approvalLoading}
                  className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleApproval}
                  disabled={approvalLoading}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {approvalLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Aprovando...
                    </>
                  ) : (
                    <>
                      <i className="ri-check-line mr-2"></i>
                      Sim, Aprovar
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OnboardingCambioPage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <OnboardingCambioContent />
    </Suspense>
  );
}
