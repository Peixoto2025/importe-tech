'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase-client'

interface DocumentFile {
  name: string
  created_at: string
  metadata?: {
    size?: number
    mimetype?: string
  }
}

export default function DocsList() {
  const [docs, setDocs] = useState<DocumentFile[]>([])
  const [loading, setLoading] = useState(true)
  const [org, setOrg] = useState<string>('')
  const [uid, setUid] = useState<string>('')

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      
      setUid(user.id)
      const { data } = await supabase.from('profiles').select('org_id').eq('id', user.id).single()
      const orgId = data?.org_id || ''
      setOrg(orgId)
      
      if (orgId) {
        await loadDocs(orgId, user.id)
      }
    })()
  }, [])

  const loadDocs = async (orgId: string, userId: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('documents')
        .list(`org/${orgId}/user/${userId}`, {
          limit: 100,
          sortBy: { column: 'created_at', order: 'desc' }
        })

      if (error) {
        console.error('Erro ao carregar documentos:', error)
        return
      }

      setDocs(data || [])
    } catch (error) {
      console.error('Erro ao carregar documentos:', error)
    } finally {
      setLoading(false)
    }
  }

  const downloadDoc = async (fileName: string) => {
    if (!org || !uid) return

    try {
      const fullPath = `org/${org}/user/${uid}/${fileName}`
      const { data, error } = await supabase.storage
        .from('documents')
        .createSignedUrl(fullPath, 300) // 5 minutos

      if (error) {
        alert(`Erro ao gerar link: ${error.message}`)
        return
      }

      if (data?.signedUrl) {
        window.open(data.signedUrl, '_blank')
      }
    } catch (error) {
      alert(`Erro: ${String(error)}`)
    }
  }

  const deleteDoc = async (fileName: string) => {
    if (!org || !uid) return
    
    if (!confirm('Tem certeza que deseja excluir este documento?')) return

    try {
      const fullPath = `org/${org}/user/${uid}/${fileName}`
      const { error } = await supabase.storage
        .from('documents')
        .remove([fullPath])

      if (error) {
        alert(`Erro ao excluir: ${error.message}`)
        return
      }

      // Recarregar lista
      await loadDocs(org, uid)
    } catch (error) {
      alert(`Erro: ${String(error)}`)
    }
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '—'
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase()
    switch (ext) {
      case 'pdf': return 'ri-file-pdf-line text-red-500'
      case 'doc':
      case 'docx': return 'ri-file-word-line text-blue-500'
      case 'xls':
      case 'xlsx': return 'ri-file-excel-line text-green-500'
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return 'ri-image-line text-purple-500'
      default: return 'ri-file-line text-gray-500'
    }
  }

  if (loading) {
    return (
      <div className="border border-gray-200 rounded-lg p-6 bg-white">
        <div className="flex items-center space-x-2 mb-4">
          <i className="ri-folder-line text-xl text-gray-600"></i>
          <div className="text-lg font-medium text-gray-900">Meus documentos</div>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          <span className="ml-2 text-gray-600">Carregando...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <i className="ri-folder-line text-xl text-gray-600"></i>
          <div className="text-lg font-medium text-gray-900">Meus documentos</div>
        </div>
        <div className="text-sm text-gray-500">{docs.length} arquivo(s)</div>
      </div>

      {docs.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <i className="ri-file-line text-4xl mb-2 block"></i>
          <div>Nenhum documento encontrado</div>
          <div className="text-sm">Faça upload do seu primeiro documento acima</div>
        </div>
      ) : (
        <div className="space-y-2">
          {docs.map((doc) => (
            <div
              key={doc.name}
              className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <i className={`${getFileIcon(doc.name)} text-lg flex-shrink-0`}></i>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-gray-900 truncate">
                    {doc.name.replace(/^[a-f0-9-]+-/, '')}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatFileSize(doc.metadata?.size)} • {new Date(doc.created_at).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  onClick={() => downloadDoc(doc.name)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Baixar"
                >
                  <i className="ri-download-line"></i>
                </button>
                <button
                  onClick={() => deleteDoc(doc.name)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Excluir"
                >
                  <i className="ri-delete-bin-line"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}