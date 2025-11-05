'use client'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase-client'
import Link from 'next/link'

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showResendEmail, setShowResendEmail] = useState(false)
  const mountedRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const resendConfirmationEmail = async () => {
    if (!email || !mountedRef.current) return

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim()
      })

      if (!mountedRef.current) return

      if (error) {
        setError('Erro ao reenviar email de confirmação')
      } else {
        setError('Email de confirmação reenviado! Verifique sua caixa de entrada.')
        setShowResendEmail(false)
      }
    } catch (err) {
      if (mountedRef.current) {
        setError('Erro ao reenviar email de confirmação')
      }
    }
  }

  const handleLogin = async () => {
    if (!mountedRef.current || loading) return
    
    if (!email || !password) {
      if (mountedRef.current) {
        setError('Email e senha são obrigatórios')
      }
      return
    }

    if (mountedRef.current) {
      setError('')
      setLoading(true)
      setShowResendEmail(false)
    }

    try {
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      })

      if (!mountedRef.current) return

      if (signInError) {
        console.error('Erro no login:', signInError)
        
        let errorMessage = 'Erro ao fazer login. Tente novamente.'
        let showResend = false
        
        if (signInError.message.includes('Invalid login credentials') || 
            signInError.message.includes('invalid_credentials')) {
          errorMessage = 'Email ou senha incorretos. Verifique suas credenciais.'
        } else if (signInError.message.includes('Email not confirmed') ||
                   signInError.message.includes('email_not_confirmed')) {
          errorMessage = 'Email não confirmado. Verifique sua caixa de entrada ou reenvie o email de confirmação.'
          showResend = true
        } else if (signInError.message.includes('Too many requests')) {
          errorMessage = 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
        } else if (signInError.message.includes('signup_disabled')) {
          errorMessage = 'Cadastros temporariamente desabilitados. Tente novamente mais tarde.'
        }
        
        if (mountedRef.current) {
          setError(errorMessage)
          setShowResendEmail(showResend)
          setLoading(false)
        }
        return
      }

      if (!signInData.user) {
        if (mountedRef.current) {
          setError('Erro ao fazer login. Tente novamente.')
          setLoading(false)
        }
        return
      }

      if (!signInData.user.email_confirmed_at) {
        if (mountedRef.current) {
          setError('Email não confirmado. Verifique sua caixa de entrada ou reenvie o email de confirmação.')
          setShowResendEmail(true)
          setLoading(false)
        }
        return
      }

      // Verificar se é admin antes de redirecionar
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', signInData.user.id)
          .single()

        if (mountedRef.current) {
          setTimeout(() => {
            if (mountedRef.current) {
              // Redirecionar baseado no role
              if (profile?.role === 'admin') {
                router.replace('/admin')
              } else {
                router.replace('/dashboard')
              }
            }
          }, 0)
        }
      } catch (profileError) {
        console.error('Erro ao verificar perfil:', profileError)
        // Em caso de erro, redirecionar para dashboard por padrão
        if (mountedRef.current) {
          setTimeout(() => {
            if (mountedRef.current) {
              router.replace('/dashboard')
            }
          }, 0)
        }
      }
      
    } catch (err: any) {
      if (!mountedRef.current) return
      console.error('Erro no login:', err)
      setError('Erro inesperado ao fazer login. Tente novamente.')
      setLoading(false)
    }
  }

  // Usar useEffect para verificar/criar profile após login
  useEffect(() => {
    const checkAndCreateProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user || !mountedRef.current) return

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (profileError && profileError.code === 'PGRST116' && mountedRef.current) {
          const orgId = crypto.randomUUID()
          
          await supabase
            .from('profiles')
            .insert({
              id: user.id,
              full_name: user.user_metadata?.full_name || 'Usuário',
              org_id: orgId,
              role: 'client',
              is_test: false
            })
        }
      } catch (profileErr) {
        console.error('Erro ao verificar/criar profile:', profileErr)
      }
    }

    // Só executar se componente estiver montado
    if (mountedRef.current) {
      checkAndCreateProfile()
    }
  }, [])

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !loading && mountedRef.current) {
      e.preventDefault()
      handleLogin()
    }
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        backgroundImage: 'url(https://static.readdy.ai/image/78b629e0819c2fa5ead857f8021c8c90/5facc2c7d253316dd171212ef76e9a4c.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="absolute inset-0 bg-white/90"></div>
      
      <div className="relative bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl shadow-xl max-w-md w-full p-8 space-y-6">
        <div className="text-center space-y-4">
          <img 
            src="https://static.readdy.ai/image/78b629e0819c2fa5ead857f8021c8c90/a134efa4508d2664a10ea0cb83548f83.png" 
            alt="ImporteTech" 
            className="h-18 w-auto mx-auto"
          />
          <h1 className="text-2xl font-bold text-gray-900">Entrar</h1>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} className="space-y-4">
          <input 
            className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
            placeholder="Email" 
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            autoComplete="email"
          />
          <input 
            className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
            type="password" 
            placeholder="Senha" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            autoComplete="current-password"
          />
          
          {error && (
            <div className={`border rounded-lg p-3 ${
              error.includes('reenviado') ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
            }`}>
              <p className={`text-sm ${
                error.includes('reenviado') ? 'text-green-600' : 'text-red-600'
              }`}>
                {error}
              </p>
              {showResendEmail && (
                <button
                  type="button"
                  onClick={resendConfirmationEmail}
                  className="mt-2 text-blue-600 hover:text-blue-700 text-sm underline"
                >
                  Reenviar email de confirmação
                </button>
              )}
            </div>
          )}

          <button 
            type="submit"
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg p-3 w-full font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            disabled={loading}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="text-center space-y-2">
          <Link href="/auth/forgot-password" className="text-sm text-blue-600 hover:text-blue-700">
            Esqueci minha senha
          </Link>
          <p className="text-sm text-gray-600">
            Não tem conta?{' '}
            <Link href="/auth/signup" className="text-blue-600 hover:text-blue-700 font-medium">
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}