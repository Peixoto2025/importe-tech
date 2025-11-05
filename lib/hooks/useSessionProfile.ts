
import { useState, useEffect, useRef } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase-client'

interface Profile {
  id: string
  full_name?: string
  role?: string
  org_id?: string
  is_test?: boolean
  created_at?: string
}

export function useSessionProfile() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const mountedRef = useRef(false)
  const loadingProfile = useRef(false)

  useEffect(() => {
    mountedRef.current = true

    const loadProfile = async (userId: string, currentUser: User) => {
      // Prevenir múltiplas execuções simultâneas
      if (loadingProfile.current || !mountedRef.current) return
      
      loadingProfile.current = true
      
      try {
        let { data: existingProfile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()

        if (!mountedRef.current) return

        if (error && error.code === 'PGRST116') {
          // Perfil não existe, criar um novo
          const newProfile = {
            id: userId,
            full_name: currentUser?.user_metadata?.full_name || 'Usuário',
            org_id: crypto.randomUUID(),
            role: 'client',
            is_test: false
          }

          const { data: createdProfile, error: createError } = await supabase
            .from('profiles')
            .insert(newProfile)
            .select()
            .single()

          if (!createError && mountedRef.current) {
            existingProfile = createdProfile
          } else if (createError) {
            console.error('Erro ao criar perfil:', createError)
          }
        }

        if (mountedRef.current && existingProfile) {
          setProfile(existingProfile)
        }
      } catch (error) {
        console.error('Erro ao carregar perfil:', error)
      } finally {
        loadingProfile.current = false
        if (mountedRef.current) {
          setLoading(false)
        }
      }
    }

    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!mountedRef.current) return

        if (session?.user) {
          setUser(session.user)
          await loadProfile(session.user.id, session.user)
        } else {
          setUser(null)
          setProfile(null)
          if (mountedRef.current) {
            setLoading(false)
          }
        }
      } catch (error) {
        console.error('Erro ao carregar sessão:', error)
        if (mountedRef.current) {
          setUser(null)
          setProfile(null)
          setLoading(false)
        }
      }
    }

    // Carregar sessão inicial
    getSession()

    // Escutar mudanças na autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mountedRef.current) return

        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user)
          await loadProfile(session.user.id, session.user)
        } else if (event === 'SIGNED_OUT') {
          if (mountedRef.current) {
            setUser(null)
            setProfile(null)
            setLoading(false)
          }
        }
      }
    )

    return () => {
      mountedRef.current = false
      subscription.unsubscribe()
    }
  }, [])

  return { user, profile, loading }
}
