
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase-client';
import Link from 'next/link';

interface UploadedFile {
  name: string;
  updated_at: string;
  metadata: {
    size: number;
    mimetype: string;
  };
  publicUrl?: string;
}

export default function UploadsPage() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const getUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
        if (user) {
          await loadFiles(user);
        }
      } catch (err) {
        console.error('Erro ao buscar usuário:', err);
      } finally {
        setLoading(false);
      }
    };
    getUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** 
   * Carrega a lista de arquivos do usuário logado.
   * O parâmetro `currentUser` é passado explicitamente para evitar
   * dependências implícitas que podem causar inconsistências no hook.
   */
  const loadFiles = async (currentUser: any) => {
    if (!currentUser) {
      setFiles([]);
      return;
    }

    try {
      const { data, error } = await supabase.storage
        .from('uploads')
        .list(currentUser.id || '', {
          limit: 100,
          offset: 0,
          sortBy: { column: 'updated_at', order: 'desc' },
        });

      if (error) throw error;

      // Constrói a URL pública de cada arquivo usando concatenação de strings
      // (evita o uso de template literals que estavam gerando erro de sintaxe).
      const filesWithUrls = (data ?? []).map((file) => {
        const path = (currentUser.id ? currentUser.id + '/' : '') + file.name;
        const { data: publicData, error: publicError } = supabase.storage
          .from('uploads')
          .getPublicUrl(path);

        if (publicError) {
          console.warn('Não foi possível gerar URL pública para o arquivo:', file.name, publicError);
        }

        return {
          ...file,
          publicUrl: publicData?.publicUrl,
        };
      });

      setFiles(filesWithUrls);
    } catch (error) {
      console.error('Erro ao carregar arquivos:', error);
      // Mantém a interface estável mesmo em caso de falha
      setFiles([]);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const deleteFile = async (fileName: string) => {
    if (!user?.id) {
      alert('Usuário não autenticado.');
      return;
    }

    try {
      const { error } = await supabase.storage
        .from('uploads')
        .remove([`${user.id}/${fileName}`]);

      if (error) throw error;

      await loadFiles(user); // Recarrega a lista após exclusão
    } catch (error) {
      console.error('Erro ao deletar arquivo:', error);
      alert('Erro ao deletar arquivo');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 flex items-center justify-center bg-red-100 rounded-full mx-auto mb-4">
            <i className="ri-lock-line text-2xl text-red-600"></i>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Acesso Restrito</h2>
          <p className="text-gray-600 mb-6">Faça login para visualizar seus arquivos</p>
          <Link
            href="/auth/login"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Fazer Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Meus Arquivos</h1>
            <p className="text-gray-600">Gerencie suas planilhas e documentos enviados</p>
          </div>
          <Link
            href="/calculadora-viabilidade"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <i className="ri-arrow-left-line"></i>
            Voltar à Calculadora
          </Link>
        </div>

        {files.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 flex items-center justify-center bg-gray-100 rounded-full mx-auto mb-6">
              <i className="ri-file-line text-4xl text-gray-400"></i>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Nenhum arquivo encontrado</h3>
            <p className="text-gray-600 mb-6">Você ainda não enviou nenhuma planilha</p>
            <Link
              href="/calculadora-viabilidade"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <i className="ri-upload-cloud-line"></i>
              Enviar Primeira Planilha
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {files.map((file, index) => (
              <div key={index} className="bg-white/70 backdrop-blur-sm border border-white/20 rounded-xl p-6 hover:bg-white/80 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 flex items-center justify-center bg-blue-100 rounded-lg">
                      {file.metadata?.mimetype?.includes('sheet') ||
                      file.name.includes('.xlsx') ||
                      file.name.includes('.xls') ? (
                        <i className="ri-file-excel-line text-2xl text-green-600"></i>
                      ) : file.metadata?.mimetype?.includes('csv') ||
                        file.name.includes('.csv') ? (
                        <i className="ri-file-text-line text-2xl text-blue-600"></i>
                      ) : (
                        <i className="ri-file-line text-2xl text-gray-600"></i>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{file.name}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>{formatFileSize(file.metadata?.size || 0)}</span>
                        <span>•</span>
                        <span>{formatDate(file.updated_at)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {file.publicUrl && (
                      <a
                        href={file.publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                      >
                        <i className="ri-download-line"></i>
                        Baixar
                      </a>
                    )}
                    <button
                      onClick={() => deleteFile(file.name)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:text-red-700 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <i className="ri-delete-bin-line"></i>
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
