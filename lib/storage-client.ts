import { supabase } from './supabase-client'

export interface DocumentMetadata {
  id?: string
  user_id?: string
  org_id?: string
  file_name: string
  file_path: string
  file_size: number
  mime_type: string
  folder_name?: string
  description?: string
  tags?: string[]
  upload_date?: string
  last_modified?: string
  status?: 'active' | 'archived' | 'deleted'
  public_url?: string
}

export interface FolderMetadata {
  id?: string
  user_id?: string
  org_id?: string
  folder_name: string
  parent_folder_id?: string
  description?: string
  created_at?: string
  updated_at?: string
}

export class DocumentStorageService {
  // Upload de arquivo para o Supabase Storage
  static async uploadFile(
    file: File, 
    folder?: string,
    description?: string,
    tags?: string[]
  ): Promise<{ success: boolean; data?: DocumentMetadata; error?: string }> {
    try {
      // Verificar usuário logado
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return { success: false, error: 'Usuário não autenticado' }
      }

      // Buscar org_id do usuário
      const { data: profile } = await supabase
        .from('profiles')
        .select('org_id')
        .eq('id', user.id)
        .single()

      if (!profile?.org_id) {
        return { success: false, error: 'Organização não encontrada' }
      }

      // Gerar nome único para o arquivo
      const fileExtension = file.name.split('.').pop()
      const uniqueFileName = `${crypto.randomUUID()}-${file.name}`
      const filePath = `org/${profile.org_id}/user/${user.id}/${folder ? `${folder}/` : ''}${uniqueFileName}`

      // Fazer upload para o Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) {
        return { success: false, error: `Erro no upload: ${uploadError.message}` }
      }

      // Obter URL pública (mesmo sendo privado, precisamos da referência)
      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath)

      // Salvar metadados no banco
      const documentMetadata: DocumentMetadata = {
        user_id: user.id,
        org_id: profile.org_id,
        file_name: file.name,
        file_path: filePath,
        file_size: file.size,
        mime_type: file.type,
        folder_name: folder,
        description,
        tags,
        public_url: publicUrl,
        status: 'active'
      }

      const { data: docData, error: docError } = await supabase
        .from('user_documents')
        .insert(documentMetadata)
        .select()
        .single()

      if (docError) {
        // Se falhar ao salvar metadados, remover arquivo do storage
        await supabase.storage.from('documents').remove([filePath])
        return { success: false, error: `Erro ao salvar metadados: ${docError.message}` }
      }

      return { success: true, data: docData }

    } catch (error) {
      return { success: false, error: `Erro inesperado: ${error}` }
    }
  }

  // Listar documentos do usuário
  static async listUserDocuments(
    folder?: string, 
    status: 'active' | 'archived' | 'deleted' = 'active'
  ): Promise<{ success: boolean; data?: DocumentMetadata[]; error?: string }> {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return { success: false, error: 'Usuário não autenticado' }
      }

      let query = supabase
        .from('user_documents')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', status)
        .order('upload_date', { ascending: false })

      if (folder) {
        query = query.eq('folder_name', folder)
      }

      const { data, error } = await query

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true, data: data || [] }

    } catch (error) {
      return { success: false, error: `Erro inesperado: ${error}` }
    }
  }

  // Download de arquivo
  static async downloadFile(filePath: string): Promise<{ success: boolean; data?: Blob; error?: string }> {
    try {
      const { data, error } = await supabase.storage
        .from('documents')
        .download(filePath)

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true, data }

    } catch (error) {
      return { success: false, error: `Erro inesperado: ${error}` }
    }
  }

  // Gerar URL assinada para download temporário
  static async getSignedUrl(filePath: string, expiresIn: number = 3600): Promise<{ success: boolean; signedUrl?: string; error?: string }> {
    try {
      const { data, error } = await supabase.storage
        .from('documents')
        .createSignedUrl(filePath, expiresIn)

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true, signedUrl: data.signedUrl }

    } catch (error) {
      return { success: false, error: `Erro inesperado: ${error}` }
    }
  }

  // Deletar arquivo
  static async deleteFile(documentId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return { success: false, error: 'Usuário não autenticado' }
      }

      // Buscar documento para obter o file_path
      const { data: doc, error: docError } = await supabase
        .from('user_documents')
        .select('file_path')
        .eq('id', documentId)
        .eq('user_id', user.id)
        .single()

      if (docError || !doc) {
        return { success: false, error: 'Documento não encontrado' }
      }

      // Remover arquivo do storage
      const { error: storageError } = await supabase.storage
        .from('documents')
        .remove([doc.file_path])

      if (storageError) {
        return { success: false, error: `Erro ao deletar arquivo: ${storageError.message}` }
      }

      // Marcar documento como deletado no banco
      const { error: updateError } = await supabase
        .from('user_documents')
        .update({ status: 'deleted', updated_at: new Date().toISOString() })
        .eq('id', documentId)

      if (updateError) {
        return { success: false, error: `Erro ao atualizar status: ${updateError.message}` }
      }

      return { success: true }

    } catch (error) {
      return { success: false, error: `Erro inesperado: ${error}` }
    }
  }

  // Atualizar metadados do documento
  static async updateDocument(
    documentId: string, 
    updates: Partial<DocumentMetadata>
  ): Promise<{ success: boolean; data?: DocumentMetadata; error?: string }> {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return { success: false, error: 'Usuário não autenticado' }
      }

      const { data, error } = await supabase
        .from('user_documents')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', documentId)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true, data }

    } catch (error) {
      return { success: false, error: `Erro inesperado: ${error}` }
    }
  }

  // Gerenciamento de pastas
  static async createFolder(
    folderName: string, 
    parentFolderId?: string, 
    description?: string
  ): Promise<{ success: boolean; data?: FolderMetadata; error?: string }> {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return { success: false, error: 'Usuário não autenticado' }
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('org_id')
        .eq('id', user.id)
        .single()

      if (!profile?.org_id) {
        return { success: false, error: 'Organização não encontrada' }
      }

      const folderData: FolderMetadata = {
        user_id: user.id,
        org_id: profile.org_id,
        folder_name: folderName,
        parent_folder_id: parentFolderId,
        description
      }

      const { data, error } = await supabase
        .from('user_folders')
        .insert(folderData)
        .select()
        .single()

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true, data }

    } catch (error) {
      return { success: false, error: `Erro inesperado: ${error}` }
    }
  }

  // Listar pastas do usuário
  static async listUserFolders(): Promise<{ success: boolean; data?: FolderMetadata[]; error?: string }> {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return { success: false, error: 'Usuário não autenticado' }
      }

      const { data, error } = await supabase
        .from('user_folders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true, data: data || [] }

    } catch (error) {
      return { success: false, error: `Erro inesperado: ${error}` }
    }
  }

  // Estatísticas de uso
  static async getUserStats(): Promise<{ 
    success: boolean; 
    data?: { 
      totalDocuments: number; 
      totalSize: number; 
      totalFolders: number;
      byMimeType: Record<string, number>;
    }; 
    error?: string 
  }> {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return { success: false, error: 'Usuário não autenticado' }
      }

      // Buscar documentos ativos
      const { data: documents, error: docsError } = await supabase
        .from('user_documents')
        .select('file_size, mime_type')
        .eq('user_id', user.id)
        .eq('status', 'active')

      if (docsError) {
        return { success: false, error: docsError.message }
      }

      // Buscar pastas
      const { data: folders, error: foldersError } = await supabase
        .from('user_folders')
        .select('id')
        .eq('user_id', user.id)

      if (foldersError) {
        return { success: false, error: foldersError.message }
      }

      // Calcular estatísticas
      const totalDocuments = documents?.length || 0
      const totalSize = documents?.reduce((sum, doc) => sum + (doc.file_size || 0), 0) || 0
      const totalFolders = folders?.length || 0

      const byMimeType: Record<string, number> = {}
      documents?.forEach(doc => {
        if (doc.mime_type) {
          byMimeType[doc.mime_type] = (byMimeType[doc.mime_type] || 0) + 1
        }
      })

      return {
        success: true,
        data: {
          totalDocuments,
          totalSize,
          totalFolders,
          byMimeType
        }
      }

    } catch (error) {
      return { success: false, error: `Erro inesperado: ${error}` }
    }
  }
}