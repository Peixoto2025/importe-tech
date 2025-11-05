'use client'

import { useEffect, useState } from 'react'
import { DocumentStorageService, DocumentMetadata } from '@/lib/storage-client'
import UploadArea from '@/components/UploadArea'

export default function DocumentsPage() {
  const [profile, setProfile] = useState<any>(null)
  const [documents, setDocuments] = useState<DocumentMetadata[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    totalSize: 0,
    folders: 0,
    byType: {} as Record<string, number>
  })
  const [selectedFolder, setSelectedFolder] = useState<string>('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    loadUserData()
  }, [selectedFolder])

  const loadUserData = async () => {
    try {
      setLoading(true)
      
      // Carregar documentos
      const result = await DocumentStorageService.listUserDocuments(selectedFolder || undefined)
      if (result.success && result.data) {
        setDocuments(result.data)
      }

      // Carregar estatísticas
      const statsResult = await DocumentStorageService.getUserStats()
      if (statsResult.success && statsResult.data) {
        setStats({
          total: statsResult.data.totalDocuments,
          totalSize: statsResult.data.totalSize,
          folders: statsResult.data.totalFolders,
          byType: statsResult.data.byMimeType
        })
      }

    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUploadComplete = (document: DocumentMetadata) => {
    // Adicionar documento à lista
    setDocuments(prev => [document, ...prev])
    
    // Atualizar estatísticas
    setStats(prev => ({
      ...prev,
      total: prev.total + 1,
      totalSize: prev.totalSize + document.file_size,
      byType: {
        ...prev.byType,
        [document.mime_type]: (prev.byType[document.mime_type] || 0) + 1
      }
    }))
  }

  const handleDownload = async (document: DocumentMetadata) => {
    try {
      const result = await DocumentStorageService.getSignedUrl(document.file_path)
      if (result.success && result.signedUrl) {
        // Criar link temporário para download
        const link = document.createElement('a')
        link.href = result.signedUrl
        link.download = document.file_name
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      } else {
        alert(`Erro ao baixar: ${result.error}`)
      }
    } catch (error) {
      alert(`Erro inesperado: ${error}`)
    }
  }

  const handleDelete = async (document: DocumentMetadata) => {
    if (!document.id) return
    
    if (confirm(`Tem certeza que deseja deletar "${document.file_name}"?`)) {
      try {
        const result = await DocumentStorageService.deleteFile(document.id)
        if (result.success) {
          // Remover da lista
          setDocuments(prev => prev.filter(doc => doc.id !== document.id))
          
          // Atualizar estatísticas
          setStats(prev => ({
            ...prev,
            total: prev.total - 1,
            totalSize: prev.totalSize - document.file_size,
            byType: {
              ...prev.byType,
              [document.mime_type]: Math.max(0, (prev.byType[document.mime_type] || 1) - 1)
            }
          }))
        } else {
          alert(`Erro ao deletar: ${result.error}`)
        }
      } catch (error) {
        alert(`Erro inesperado: ${error}`)
      }
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return 'ri-file-pdf-line text-red-500'
    if (mimeType.includes('word') || mimeType.includes('msword')) return 'ri-file-word-line text-blue-500'
    if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'ri-file-excel-line text-green-500'
    if (mimeType.includes('image')) return 'ri-image-line text-purple-500'
    if (mimeType.includes('text')) return 'ri-file-text-line text-gray-500'
    return 'ri-file-line text-gray-500'
  }

  const getFileTypeName = (mimeType: string) => {
    if (mimeType.includes('pdf')) return 'PDF'
    if (mimeType.includes('word') || mimeType.includes('msword')) return 'Word'
    if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'Excel'
    if (mimeType.includes('image')) return 'Imagem'
    if (mimeType.includes('text')) return 'Texto'
    return 'Arquivo'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#0F3D6D] border-t-transparent rounded-full"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-[#0F172A]">Meus Documentos</h1>
                <p className="text-[#0F172A]/70 mt-1">Gerencie seus arquivos de forma segura</p>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                  className="flex items-center px-3 py-2 text-sm text-[#0F3D6D] border border-[#0F3D6D] rounded-lg hover:bg-[#0F3D6D]/5 transition-colors"
                >
                  <i className={`${viewMode === 'grid' ? 'ri-list-check' : 'ri-grid-line'} mr-2`}></i>
                  {viewMode === 'grid' ? 'Lista' : 'Grade'}
                </button>
              </div>
            </div>
          </div>

          {/* Estatísticas */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm border border-[#E5E7EB] p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-[#0F3D6D]/10 rounded-lg flex items-center justify-center">
                  <i className="ri-file-list-3-line text-[#0F3D6D] text-xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-[#0F172A]/60">Total de Documentos</p>
                  <p className="text-2xl font-bold text-[#0F172A]">{stats.total}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-[#E5E7EB] p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <i className="ri-database-2-line text-green-600 text-xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-[#0F172A]/60">Espaço Usado</p>
                  <p className="text-2xl font-bold text-green-600">{formatFileSize(stats.totalSize)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-[#E5E7EB] p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <i className="ri-folder-3-line text-yellow-600 text-xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-[#0F172A]/60">Pastas</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.folders}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-[#E5E7EB] p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="ri-cloud-line text-blue-600 text-xl"></i>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-[#0F172A]/60">Armazenamento</p>
                  <p className="text-2xl font-bold text-blue-600">Ilimitado</p>
                </div>
              </div>
            </div>
          </div>

          {/* Área de Upload */}
          <div className="mb-8">
            <UploadArea 
              folder={selectedFolder}
              onUploadComplete={handleUploadComplete}
            />
          </div>

          {/* Lista de Documentos */}
          <div className="bg-white rounded-lg shadow-sm border border-[#E5E7EB]">
            <div className="p-6 border-b border-[#E5E7EB]">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#0F172A]">
                  Documentos {selectedFolder && `- ${selectedFolder}`}
                </h2>
                
                {/* Filtro por pasta */}
                <div className="flex items-center space-x-3">
                  <select
                    value={selectedFolder}
                    onChange={(e) => setSelectedFolder(e.target.value)}
                    className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:ring-2 focus:ring-[#0F3D6D] focus:border-transparent pr-8"
                  >
                    <option value="">Todas as pastas</option>
                    <option value="Documentos Fiscais">Documentos Fiscais</option>
                    <option value="Contratos">Contratos</option>
                    <option value="Certificados">Certificados</option>
                    <option value="Licenças">Licenças</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="p-6">
              {documents.length === 0 ? (
                <div className="text-center py-12">
                  <i className="ri-file-line text-4xl text-[#0F172A]/30 mb-4"></i>
                  <h3 className="text-lg font-medium text-[#0F172A] mb-2">Nenhum documento encontrado</h3>
                  <p className="text-[#0F172A]/60">Faça upload dos seus primeiros documentos usando a área acima.</p>
                </div>
              ) : (
                <div className={viewMode === 'grid' 
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
                  : 'space-y-4'
                }>
                  {documents.map((doc) => (
                    <div key={doc.id} className={`border border-[#E5E7EB] rounded-lg hover:bg-[#F8FAFC] transition-colors ${
                      viewMode === 'list' ? 'flex items-center justify-between p-4' : 'p-4'
                    }`}>
                      {viewMode === 'grid' ? (
                        <>
                          <div className="flex items-center space-x-3 mb-4">
                            <div className="w-10 h-10 flex items-center justify-center">
                              <i className={`${getFileIcon(doc.mime_type)} text-2xl`}></i>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-[#0F172A] truncate" title={doc.file_name}>
                                {doc.file_name}
                              </h4>
                              <p className="text-xs text-[#0F172A]/60">
                                {getFileTypeName(doc.mime_type)} • {formatFileSize(doc.file_size)}
                              </p>
                            </div>
                          </div>
                          
                          {doc.folder_name && (
                            <div className="mb-3">
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-[#F8FAFC] text-[#0F172A]/70 border border-[#E5E7EB]">
                                <i className="ri-folder-line mr-1"></i>
                                {doc.folder_name}
                              </span>
                            </div>
                          )}
                          
                          <div className="text-xs text-[#0F172A]/70 mb-4">
                            <p>Enviado: {new Date(doc.upload_date || '').toLocaleDateString('pt-BR')}</p>
                            {doc.description && (
                              <p className="mt-1 truncate" title={doc.description}>{doc.description}</p>
                            )}
                          </div>
                          
                          {doc.tags && doc.tags.length > 0 && (
                            <div className="mb-4">
                              <div className="flex flex-wrap gap-1">
                                {doc.tags.slice(0, 3).map((tag, index) => (
                                  <span key={index} className="px-2 py-1 bg-[#0F3D6D]/10 text-[#0F3D6D] text-xs rounded border border-[#0F3D6D]/20">
                                    {tag}
                                  </span>
                                ))}
                                {doc.tags.length > 3 && (
                                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                                    +{doc.tags.length - 3}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                          
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleDownload(doc)}
                              className="flex-1 px-3 py-2 bg-[#0F3D6D] text-white text-xs rounded-lg hover:bg-[#0F3D6D]/90 transition-colors flex items-center justify-center"
                            >
                              <i className="ri-download-line mr-2"></i>
                              Baixar
                            </button>
                            <button
                              onClick={() => handleDelete(doc)}
                              className="px-3 py-2 border border-red-200 text-red-600 text-xs rounded-lg hover:bg-red-50 transition-colors flex items-center justify-center"
                            >
                              <i className="ri-delete-bin-line"></i>
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center space-x-4 flex-1">
                            <div className="w-10 h-10 flex items-center justify-center">
                              <i className={`${getFileIcon(doc.mime_type)} text-2xl`}></i>
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-[#0F172A]">{doc.file_name}</h4>
                              <div className="flex items-center gap-4 text-sm text-[#0F172A]/70">
                                <span>{getFileTypeName(doc.mime_type)}</span>
                                <span>{formatFileSize(doc.file_size)}</span>
                                <span>{new Date(doc.upload_date || '').toLocaleDateString('pt-BR')}</span>
                                {doc.folder_name && (
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-[#F8FAFC] text-[#0F172A]/70 border border-[#E5E7EB]">
                                    <i className="ri-folder-line mr-1"></i>
                                    {doc.folder_name}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleDownload(doc)}
                              className="px-4 py-2 bg-[#0F3D6D] text-white text-sm rounded-lg hover:bg-[#0F3D6D]/90 transition-colors flex items-center"
                            >
                              <i className="ri-download-line mr-2"></i>
                              Baixar
                            </button>
                            <button
                              onClick={() => handleDelete(doc)}
                              className="px-3 py-2 border border-red-200 text-red-600 text-sm rounded-lg hover:bg-red-50 transition-colors"
                            >
                              <i className="ri-delete-bin-line"></i>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}