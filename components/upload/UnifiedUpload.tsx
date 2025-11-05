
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
  maxSize?: number; // em MB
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

  // Configurações por tipo
  const getTypeConfig = () => {
    switch (type) {
      case 'invoice':
        return {
          title: 'Upload de Invoice/Proforma',
          description: 'Envie sua invoice ou proforma para extração automática de dados',
          acceptedTypes: acceptedTypes || ['.pdf', '.docx', '.xlsx', '.xls', '.txt'],
          maxSize: maxSize || 10,
          features: ['NCM/HS Code', 'Preço Unitário', 'Quantidade', 'Peso/Volume']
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
    // Validar tamanho
    if (file.size > config.maxSize * 1024 * 1024) {
      return `Arquivo muito grande. Máximo ${config.maxSize}MB permitido.`;
    }

    // Validar tipo
    const fileExtension = '.' + file.name.toLowerCase().split('.').pop();
    if (!config.acceptedTypes.includes(fileExtension)) {
      return `Tipo de arquivo não permitido. Use: ${config.acceptedTypes.join(', ')}`;
    }

    return null;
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

    try {
      // Simular progresso realista
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev < 30) return prev + 5;
          if (prev < 60) return prev + 3;
          if (prev < 90) return prev + 2;
          return prev;
        });
      }, 150);

      if (type === 'invoice') {
        // Processar invoice para extração de dados
        await processInvoice(file, progressInterval);
      } else if (type === 'spreadsheet') {
        // Processar planilha
        await processSpreadsheet(file, progressInterval);
      } else {
        // Upload padrão de documento
        await processDocument(file, progressInterval);
      }

    } catch (error: any) {
      setMessage(`❌ Erro: ${error.message || error}`);
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const processInvoice = async (file: File, progressInterval: NodeJS.Timeout) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/viabilidade/extract', {
      method: 'POST',
      body: formData,
    });

    clearInterval(progressInterval);
    setUploadProgress(95);

    if (!response.ok) {
      throw new Error(`Erro ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    setUploadProgress(100);

    if (result.ok && result.fields) {
      const extractedData = {
        productName: result.fields?.title || result.fields?.product_name || '',
        hsCode: result.fields?.ncm || result.fields?.hs_code || '',
        unitPrice: result.fields?.unit_price_usd || result.fields?.price || '',
        quantity: result.fields?.quantity || result.fields?.qty || '',
        weight: result.fields?.pesoKG || result.fields?.weight || '',
        volume: result.fields?.volM3 || result.fields?.volume || '',
        supplier: result.fields?.supplier || result.fields?.vendor || '',
        origin: result.fields?.origin || result.fields?.country || '',
        confidence: result.confidence || 0
      };

      // Atualizar formulário se disponível
      if (setForm && form) {
        const updatedForm = { ...form };
        
        if (extractedData.productName) updatedForm.descricaoProduto = extractedData.productName;
        if (extractedData.hsCode) updatedForm.ncm = extractedData.hsCode.replace(/\D/g, '').substring(0, 8);
        if (extractedData.unitPrice) {
          const price = parseFloat(String(extractedData.unitPrice).replace(/[^\d.,]/g, '').replace(',', '.'));
          if (!isNaN(price) && price > 0) updatedForm.precoUnitarioUsd = price;
        }
        if (extractedData.quantity) {
          const qty = parseInt(String(extractedData.quantity).replace(/\D/g, ''));
          if (!isNaN(qty) && qty > 0) updatedForm.quantidade = qty;
        }
        if (extractedData.weight) {
          const weight = parseFloat(String(extractedData.weight).replace(/[^\d.,]/g, '').replace(',', '.'));
          if (!isNaN(weight) && weight > 0) updatedForm.pesoTotalKg = weight;
        }

        setForm(updatedForm);
      }

      onDataExtracted?.(extractedData);
      setUploadedFiles(prev => [...prev, file.name]);
      
      const confidence = result.confidence || 0;
      if (confidence >= 70) {
        setMessage(`✅ Dados extraídos com sucesso! Confiança: ${confidence}%`);
      } else if (confidence >= 40) {
        setMessage(`⚠️ Dados extraídos parcialmente. Confiança: ${confidence}%`);
      } else {
        setMessage(`ℹ️ Poucos dados encontrados. Confiança: ${confidence}%`);
      }
    }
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

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      {/* Header informativo */}
      {type === 'invoice' && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-file-upload-line text-blue-600 text-lg"></i>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-blue-900 mb-1">
                Extração Automática de Dados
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

      {/* Área de upload */}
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
            {uploading ? 'Enviando...' : 'Selecionar Arquivos'}
          </label>
        </div>

        {/* Barra de progresso */}
        {uploading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-blue-600">
                {uploadProgress < 30 ? 'Enviando arquivo...' :
                 uploadProgress < 60 ? 'Processando...' :
                 uploadProgress < 90 ? 'Extraindo dados...' :
                 'Finalizando...'}
              </span>
              <span className="text-blue-600">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Mensagem de status */}
        {message && (
          <div className={`text-sm p-3 rounded-lg border ${
            message.includes('✅') 
              ? 'bg-green-50 text-green-700 border-green-200' 
              : message.includes('❌')
              ? 'bg-red-50 text-red-700 border-red-200'
              : message.includes('⚠️')
              ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
              : 'bg-blue-50 text-blue-700 border-blue-200'
          }`}>
            {message}
          </div>
        )}

        {/* Lista de arquivos enviados */}
        {uploadedFiles.length > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <h4 className="text-sm font-medium text-green-900 mb-2">
              <i className="ri-check-circle-line mr-1"></i>
              Arquivos processados:
            </h4>
            <ul className="text-sm text-green-700 space-y-1">
              {uploadedFiles.map((fileName, index) => (
                <li key={index} className="flex items-center">
                  <i className="ri-file-line mr-2"></i>
                  {fileName}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Informações de suporte */}
        <div className="text-xs text-gray-500 space-y-1">
          <p>📁 <strong>Tipos permitidos:</strong> {config.acceptedTypes.join(', ')}</p>
          <p>📏 <strong>Tamanho máximo:</strong> {config.maxSize}MB por arquivo</p>
          <p>🔒 <strong>Segurança:</strong> Arquivos privados e criptografados</p>
          {type === 'invoice' && (
            <p>✨ <strong>Extração automática:</strong> NCM, preços, quantidades e fornecedor</p>
          )}
        </div>

        {/* Guia de formato para planilhas */}
        {type === 'spreadsheet' && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Formato esperado:</h4>
            <div className="text-xs text-blue-800 space-y-1">
              <div>• <strong>NCM:</strong> 8 dígitos (ex: 84433210)</div>
              <div>• <strong>Valor FOB:</strong> em USD (ex: 1500.50)</div>
              <div>• <strong>UF destino:</strong> sigla (ex: SP)</div>
              <div>• <strong>Peso:</strong> em kg (opcional)</div>
              <div>• <strong>Descrição:</strong> produto (opcional)</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
