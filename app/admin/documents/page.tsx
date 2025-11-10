
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-client';
import { ContainerLoader } from '@/components/ui/ContainerLoader';

type Doc = {
  id: string;
  file_name: string;
  file_path: string;
  mime_type: string | null;
  file_size: number | null;
  uploaded_at: string;
  user_id: string;
  profiles?: { full_name?: string | null; email?: string | null } | null;
};

export default function AdminDocumentsPage() {
  const [rows, setRows] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');

  const load = async () => {
    setLoading(true);
    // Graças às políticas RLS, o admin só verá docs dos usuários vinculados a ele.
    const { data, error } = await supabase
      .from('documents_meta')
      .select(`
        id, file_name, file_path, mime_type, file_size, uploaded_at, user_id,
        profiles:user_id ( full_name, email )
      `)
      .order('uploaded_at', { ascending: false })
      .limit(200);

    if (error) console.error(error);
    setRows(data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleDownload = async (filePath: string, fileName: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('documents')
        .createSignedUrl(filePath, 3600); // 1 hora de validade

      if (error) {
        console.error('Erro ao gerar URL:', error);
        return;
      }

      // Criar link temporário para download
      const link = document.createElement('a');
      link.href = data.signedUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Erro no download:', error);
    }
  };

  const filteredRows = rows.filter(doc => {
    const matchesSearch = doc.file_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.profiles?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedType === 'all' || doc.mime_type?.includes(selectedType);
    
    return matchesSearch && matchesType;
  });

  const getFileIcon = (mimeType: string | null) => {
    if (!mimeType) return 'ri-file-line';
    if (mimeType.includes('pdf')) return 'ri-file-pdf-line';
    if (mimeType.includes('image')) return 'ri-image-line';
    if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'ri-file-excel-line';
    if (mimeType.includes('word') || mimeType.includes('document')) return 'ri-file-word-line';
    return 'ri-file-line';
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  const getUniqueTypes = () => {
    const types = new Set<string>();
    rows.forEach(doc => {
      if (doc.mime_type) {
        if (doc.mime_type.includes('pdf')) types.add('pdf');
        else if (doc.mime_type.includes('image')) types.add('image');
        else if (doc.mime_type.includes('excel') || doc.mime_type.includes('spreadsheet')) types.add('excel');
        else if (doc.mime_type.includes('word') || doc.mime_type.includes('document')) types.add('word');
        else types.add('outros');
      }
    });
    return Array.from(types);
  };

  if (loading) {
    return <ContainerLoader />;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documentos dos Clientes</h1>
          <p className="text-gray-600 mt-1">
            Gerencie todos os documentos enviados pelos clientes
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">
            {filteredRows.length} de {rows.length} documentos
          </span>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                placeholder="Buscar por nome do arquivo ou usuário..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Todos os tipos</option>
              {getUniqueTypes().map(type => (
                <option key={type} value={type}>
                  {type === 'pdf' ? 'PDF' : 
                   type === 'image' ? 'Imagens' :
                   type === 'excel' ? 'Excel' :
                   type === 'word' ? 'Word' : 'Outros'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tabela de Documentos */}
      <div className="bg-white rounded-lg border overflow-hidden">
        {filteredRows.length === 0 ? (
          <div className="p-8 text-center">
            <i className="ri-file-line text-4xl text-gray-300 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || selectedType !== 'all' ? 'Nenhum documento encontrado' : 'Nenhum documento enviado'}
            </h3>
            <p className="text-gray-500">
              {searchTerm || selectedType !== 'all' 
                ? 'Tente ajustar os filtros de busca'
                : 'Os documentos enviados pelos clientes aparecerão aqui'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Arquivo
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tamanho
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Enviado em
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRows.map(doc => (
                  <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 flex items-center justify-center">
                          <i className={`${getFileIcon(doc.mime_type)} text-lg text-gray-600`}></i>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 truncate max-w-xs" title={doc.file_name}>
                            {doc.file_name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm">
                        <div className="font-medium text-gray-900">
                          {doc.profiles?.full_name || 'Nome não informado'}
                        </div>
                        <div className="text-gray-500">
                          {doc.profiles?.email || doc.user_id}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {doc.mime_type?.split('/')[1]?.toUpperCase() || 'UNKNOWN'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-gray-900">
                      {formatFileSize(doc.file_size)}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {new Date(doc.uploaded_at).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        onClick={() => handleDownload(doc.file_path, doc.file_name)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
                        title="Baixar arquivo"
                      >
                        <i className="ri-download-line text-sm"></i>
                        Baixar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="ri-file-line text-blue-600"></i>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{rows.length}</div>
              <div className="text-sm text-gray-500">Total de Documentos</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-file-pdf-line text-green-600"></i>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {rows.filter(d => d.mime_type?.includes('pdf')).length}
              </div>
              <div className="text-sm text-gray-500">Arquivos PDF</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="ri-image-line text-purple-600"></i>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {rows.filter(d => d.mime_type?.includes('image')).length}
              </div>
              <div className="text-sm text-gray-500">Imagens</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-hard-drive-line text-orange-600"></i>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {(rows.reduce((acc, d) => acc + (d.file_size || 0), 0) / 1024 / 1024).toFixed(1)} MB
              </div>
              <div className="text-sm text-gray-500">Espaço Total</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
