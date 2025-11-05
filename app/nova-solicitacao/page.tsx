
'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';

export default function NovaSolicitacao() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quantity: '',
    target_price: '',
    supplier_url: '',
    comments: ''
  });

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

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;
    
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Você precisa estar logado para criar uma solicitação');
        setLoading(false);
        return;
      }

      // Usar a tabela correta: sourcing_requests (com s)
      const { data: req, error } = await supabase
        .from('sourcing_requests')
        .insert({
          created_by: user.id,
          title: formData.title,
          description: formData.description,
          quantity: parseInt(formData.quantity) || 1,
          target_price_usd: parseFloat(formData.target_price) || null,
          supplier_url: formData.supplier_url || null,
          comments: formData.comments || null,
          status: 'novo', // Mudado de 'pending' para 'novo'
          sla_due: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      // Upload de arquivos se houver
      for (const file of files) {
        const fileName = `${req.id}/${Date.now()}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from('sourcing_attachments')
          .upload(fileName, file);
        
        if (!uploadError) {
          const { data: urlData } = supabase.storage
            .from('sourcing_attachments')
            .getPublicUrl(fileName);
          
          await supabase.from('sourcing_attachment').insert({
            request_id: req.id,
            file_url: urlData.publicUrl,
            mime: file.type,
            file_name: file.name,
            file_size: file.size
          });
        }
      }

      alert('Solicitação criada com sucesso!');
      router.push('/sourcing/requests');
    } catch (error) {
      console.error('Erro ao criar solicitação:', error);
      alert('Erro ao criar solicitação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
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
            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-time-line text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">SLA por Plano</h3>
              <div className="text-blue-100 space-y-1">
                <p className="text-sm">Premium: até 24h</p>
                <p className="text-sm">Standard: até 48h</p>
              </div>
            </div>
            
            {/* Global Sourcing */}
            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-global-line text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">Sourcing Global</h3>
              <div className="text-blue-100 space-y-1">
                <p className="text-sm">Fornecedores verificados</p>
                <p className="text-sm">Certificados internacionais</p>
              </div>
            </div>
            
            {/* Best Practices */}
            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-shield-check-line text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">Boas Práticas</h3>
              <div className="text-blue-100 space-y-1">
                <p className="text-sm">Due diligence completa</p>
                <p className="text-sm">Compliance internacional</p>
              </div>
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
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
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
                      accept="image/*,.pdf,.doc,.docx"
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
