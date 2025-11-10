
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { DocumentStorageService, DocumentMetadata } from '@/lib/storage-client';
import { supabase } from '@/lib/supabase-client';

interface UnifiedUploadProps {
  type?: 'document' | 'invoice' | 'spreadsheet';
  folder?: string;
  onUploadComplete?: (document: DocumentMetadata) => void;
  onDataExtracted?: (data: any) => void;
  form?: any;
  setForm?: (data: any) => void;
  maxSize?: number;
  acceptedTypes?: string[];
}

export default function UnifiedUpload({
  type = 'document',
  folder,
  onUploadComplete,
  onDataExtracted,
  form,
  setForm,
  maxSize = 50,
  acceptedTypes
}: UnifiedUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [processingStep, setProcessingStep] = useState('');

  const getTypeConfig = () => {
    switch (type) {
      case 'invoice':
        return {
          title: 'Upload de Invoice/Proforma',
          description: 'Envie sua invoice ou proforma para extração automática de dados',
          acceptedTypes: acceptedTypes || ['.pdf', '.docx', '.xlsx', '.xls', '.txt'],
          maxSize: maxSize || 10,
          features: ['NCM/HS Code', 'Preço Unitário', 'Quantidade', 'Peso/Volume', 'Fornecedor', 'País de Origem']
        };
      case 'spreadsheet':
        return {
          title: 'Importar Planilha',
          description: 'Envie arquivos CSV ou XLSX com dados para simulação em lote',
          acceptedTypes: acceptedTypes || ['.csv', '.xlsx', '.xls'],
          maxSize: maxSize || 10,
          features: ['Dados em lote', 'NCM', 'Valores FOB', 'UF destino']
        };
      default:
        return {
          title: 'Enviar Documento',
          description: 'Upload de documentos para o sistema',
          acceptedTypes: acceptedTypes || ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png', '.txt', '.csv'],
          maxSize: maxSize || 50,
          features: ['Armazenamento seguro', 'Múltiplos formatos', 'Organização por pastas']
        };
    }
  };

  const config = getTypeConfig();

  const validateFile = (file: File): string | null => {
    if (file.size > config.maxSize * 1024 * 1024) {
      return `Arquivo muito grande. Máximo ${config.maxSize}MB permitido.`;
    }

    const fileExtension = '.' + file.name.toLowerCase().split('.').pop();
    if (!config.acceptedTypes.includes(fileExtension)) {
      return `Tipo de arquivo não permitido. Use: ${config.acceptedTypes.join(', ')}`;
    }

    return null;
  };

  const updateProgress = (step: string, progress: number) => {
    setProcessingStep(step);
    setUploadProgress(progress);
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const validationError = validateFile(file);
    
    if (validationError) {
      setMessage(`❌ ${validationError}`);
      return;
    }

    setUploading(true);
    setMessage('');
    setUploadProgress(0);
    setProcessingStep('Preparando upload...');

    try {
      if (type === 'invoice') {
        await processInvoiceWithSmartExtraction(file);
      } else if (type === 'spreadsheet') {
        await processSpreadsheet(file);
      } else {
        await processDocument(file);
      }
    } catch (error: any) {
      setMessage(`❌ Erro: ${error.message || error}`);
      setUploadProgress(0);
      setProcessingStep('');
    } finally {
      setUploading(false);
    }
  };

  const processInvoiceWithSmartExtraction = async (file: File) => {
    updateProgress('Enviando arquivo...', 10);
    
    const formData = new FormData();
    formData.append('file', file);

    updateProgress('Processando documento...', 30);

    const response = await fetch('/api/extract-document', {
      method: 'POST',
      body: formData,
    });

    updateProgress('Analisando conteúdo...', 60);

    if (!response.ok) {
      throw new Error(`Erro ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    
    updateProgress('Extraindo dados...', 80);

    if (result.ok && result.fields) {
      // Mapear campos extraídos para o formato da calculadora
      const extractedData = mapExtractedFields(result.fields);
      
      updateProgress('Preenchendo formulário...', 95);

      // Atualizar formulário automaticamente
      if (setForm && form) {
        const updatedForm = { ...form };
        
        // Aplicar dados extraídos ao formulário
        Object.entries(extractedData).forEach(([key, value]) => {
          if (value !== null && value !== undefined && value !== '') {
            updatedForm[key] = value;
          }
        });

        setForm(updatedForm);
      }

      updateProgress('Concluído!', 100);

      // Preparar resumo dos dados extraídos
      const extractionSummary = {
        ...extractedData,
        confidence: result.confidence || 0,
        fileInfo: result.fileInfo,
        processingTime: result.processingTime,
        fieldsFound: Object.keys(result.fields).length,
        missing: result.missing || []
      };

      onDataExtracted?.(extractionSummary);
      setUploadedFiles(prev => [...prev, file.name]);
      
      // Mensagem baseada na confiança
      const confidence = result.confidence || 0;
      if (confidence >= 80) {
        setMessage(`✅ Dados extraídos com alta precisão! Confiança: ${confidence}%`);
      } else if (confidence >= 60) {
        setMessage(`⚡ Dados extraídos com boa precisão. Confiança: ${confidence}%`);
      } else if (confidence >= 40) {
        setMessage(`⚠️ Dados extraídos parcialmente. Confiança: ${confidence}% - Revise os campos`);
      } else {
        setMessage(`ℹ️ Poucos dados encontrados. Confiança: ${confidence}% - Complete manualmente`);
      }

      // Remover mensagem após 5 segundos
      setTimeout(() => {
        setMessage('');
        setUploadProgress(0);
        setProcessingStep('');
      }, 5000);

    } else {
      throw new Error(result.error || 'Falha na extração de dados');
    }
  };

  const mapExtractedFields = (fields: any) => {
    const mapped: any = {};

    // Mapear descrição do produto
    if (fields.title || fields.product_name || fields.description) {
      mapped.descricaoProduto = fields.title || fields.product_name || fields.description;
    }

    // Mapear NCM/HS Code
    if (fields.ncm || fields.hs_code || fields.hscode) {
      const ncmValue = fields.ncm || fields.hs_code || fields.hscode;
      mapped.ncm = String(ncmValue).replace(/\D/g, '').substring(0, 8);
    }

    // Mapear preço unitário
    if (fields.unit_price_usd || fields.price || fields.unit_price) {
      const priceStr = String(fields.unit_price_usd || fields.price || fields.unit_price);
      const price = parseFloat(priceStr.replace(/[^\d.,]/g, '').replace(',', '.'));
      if (!isNaN(price) && price > 0) {
        mapped.precoUnitarioUsd = price;
      }
    }

    // Mapear quantidade
    if (fields.quantity || fields.qty || fields.amount) {
      const qtyStr = String(fields.quantity || fields.qty || fields.amount);
      const qty = parseInt(qtyStr.replace(/\D/g, ''));
      if (!isNaN(qty) && qty > 0) {
        mapped.quantidade = qty;
      }
    }

    // Mapear peso
    if (fields.weight || fields.peso || fields.pesoKG || fields.weight_kg) {
      const weightStr = String(fields.weight || fields.peso || fields.pesoKG || fields.weight_kg);
      const weight = parseFloat(weightStr.replace(/[^\d.,]/g, '').replace(',', '.'));
      if (!isNaN(weight) && weight > 0) {
        mapped.pesoTotalKg = weight;
      }
    }

    // Mapear volume
    if (fields.volume || fields.volM3 || fields.volume_cbm || fields.cbm) {
      const volumeStr = String(fields.volume || fields.volM3 || fields.volume_cbm || fields.cbm);
      const volume = parseFloat(volumeStr.replace(/[^\d.,]/g, '').replace(',', '.'));
      if (!isNaN(volume) && volume > 0) {
        mapped.volumeTotalCbm = volume;
      }
    }

    // Informações adicionais (não mapeadas diretamente para o form)
    mapped.extractedInfo = {
      supplier: fields.supplier || fields.vendor || fields.fornecedor,
      origin: fields.origin || fields.country || fields.country_origin,
      incoterm: fields.incoterm || fields.terms,
      currency: fields.currency || fields.moeda,
      total_value: fields.total_value || fields.valor_total
    };

    return mapped;
  };

  const processSpreadsheet = async (file: File, progressInterval: NodeJS.Timeout) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Faça login para enviar');

    const path = `${user.id}/viabilidade/${Date.now()}-${file.name}`;
    const upload = await supabase.storage.from('uploads').upload(path, file, { 
      upsert: false, 
      contentType: file.type || 'application/octet-stream' 
    });
    
    if (upload.error) throw upload.error;

    const insert = await supabase.from('uploads').insert({
      user_id: user.id, 
      path, 
      original_name: file.name, 
      mime_type: file.type || null, 
      size: file.size, 
      tags: ['viabilidade']
    }).select().single();
    
    if (insert.error) throw insert.error;

    clearInterval(progressInterval);
    setUploadProgress(100);

    if (insert.data) {
      localStorage.setItem('lastUploadTime', Date.now().toString());
      onUploadComplete?.({ path, id: insert.data.id } as any);
      setUploadedFiles(prev => [...prev, file.name]);
      setMessage('✅ Planilha enviada com sucesso!');
    }
  };

  const processDocument = async (file: File, progressInterval: NodeJS.Timeout) => {
    const result = await DocumentStorageService.uploadFile(file, folder);
    
    clearInterval(progressInterval);
    setUploadProgress(100);

    if (result.success && result.data) {
      setMessage('✅ Documento enviado com sucesso!');
      onUploadComplete?.(result.data);
      setUploadedFiles(prev => [...prev, file.name]);
      
      setTimeout(() => {
        setMessage('');
        setUploadProgress(0);
      }, 2000);
    } else {
      throw new Error(result.error || 'Erro no upload');
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileUpload(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  return (
    <div className="space-y-4">
      {/* Header informativo melhorado */}
      {type === 'invoice' && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-file-upload-line text-blue-600 text-lg"></i>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-blue-900 mb-1">
                🤖 Extração Automática Inteligente
              </h3>
              <p className="text-sm text-blue-700 mb-2">
                {config.description}
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                {config.features.map((feature, index) => (
                  <span key={index} className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    <i className="ri-check-line mr-1"></i>{feature}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Área de upload melhorada */}
      <div className="border border-gray-200 rounded-lg p-6 space-y-4 bg-white">
        <div className="flex items-center space-x-2">
          <i className="ri-upload-cloud-2-line text-xl text-blue-600"></i>
          <div className="text-lg font-medium text-gray-900">
            {config.title} {folder && `- Pasta: ${folder}`}
          </div>
        </div>
        
        <div 
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
            dragActive 
              ? 'border-blue-400 bg-blue-50' 
              : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="ri-upload-cloud-2-line text-2xl text-blue-600"></i>
          </div>
          
          <p className="text-gray-900 font-medium mb-2">
            Arraste arquivos aqui ou clique para selecionar
          </p>
          <p className="text-gray-500 text-sm mb-4">
            {config.acceptedTypes.join(', ')} (máx. {config.maxSize}MB)
          </p>
          
          <input
            type="file"
            id="unified-upload"
            className="hidden"
            accept={config.acceptedTypes.join(',')}
            onChange={onFileInputChange}
            disabled={uploading}
          />
          
          <label 
            htmlFor="unified-upload"
            className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white transition-colors cursor-pointer whitespace-nowrap ${
              uploading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <i className={`${uploading ? 'ri-loader-4-line animate-spin' : 'ri-upload-line'} mr-2`}></i>
            {uploading ? 'Processando...' : 'Selecionar Arquivos'}
          </label>
        </div>

        {/* Barra de progresso melhorada */}
        {uploading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-blue-600 flex items-center">
                <i className="ri-loader-4-line mr-2 animate-spin"></i>
                {processingStep}
              </span>
              <span className="text-blue-600 font-medium">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Mensagem de status melhorada */}
        {message && (
          <div className={`text-sm p-4 rounded-lg border-l-4 ${
            message.includes('✅') || message.includes('⚡') 
              ? 'bg-green-50 text-green-800 border-green-400' 
              : message.includes('❌')
              ? 'bg-red-50 text-red-800 border-red-400'
              : message.includes('⚠️')
              ? 'bg-yellow-50 text-yellow-800 border-yellow-400'
              : 'bg-blue-50 text-blue-800 border-blue-400'
          }`}>
            <div className="flex items-center">
              <span className="font-medium">{message}</span>
            </div>
          </div>
        )}

        {/* Lista de arquivos processados */}
        {uploadedFiles.length > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-green-900 mb-2 flex items-center">
              <i className="ri-check-circle-line mr-2"></i>
              Arquivos processados com sucesso:
            </h4>
            <ul className="text-sm text-green-700 space-y-1">
              {uploadedFiles.map((fileName, index) => (
                <li key={index} className="flex items-center">
                  <i className="ri-file-check-line mr-2"></i>
                  {fileName}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Guia de formatação para invoices */}
        {type === 'invoice' && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-purple-900 mb-2 flex items-center">
              <i className="ri-lightbulb-line mr-2"></i>
              Dicas para melhor extração:
            </h4>
            <div className="text-xs text-purple-800 space-y-1">
              <div>• <strong>Estrutura clara:</strong> Use invoices com campos bem definidos</div>
              <div>• <strong>Qualidade:</strong> PDFs com texto selecionável funcionam melhor</div>
              <div>• <strong>Dados obrigatórios:</strong> NCM/HS Code, quantidade, preço unitário</div>
              <div>• <strong>Formatos aceitos:</strong> Invoice comercial, Proforma, Packing List</div>
            </div>
          </div>
        )}

        {/* Informações técnicas */}
        <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3 space-y-1">
          <p>📁 <strong>Tipos permitidos:</strong> {config.acceptedTypes.join(', ')}</p>
          <p>📏 <strong>Tamanho máximo:</strong> {config.maxSize}MB por arquivo</p>
          <p>🔒 <strong>Segurança:</strong> Processamento local, dados privados e criptografados</p>
          {type === 'invoice' && (
            <p>🤖 <strong>IA Integrada:</strong> Reconhecimento automático de campos e preenchimento inteligente</p>
          )}
        </div>
      </div>
    </div>
  );
}
