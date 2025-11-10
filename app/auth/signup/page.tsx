
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase-client'
import Link from 'next/link'

export default function Signup() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (error) setError('')
  }

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Nome completo é obrigatório')
      return false
    }
    if (formData.name.trim().length < 2) {
      setError('Nome deve ter pelo menos 2 caracteres')
      return false
    }
    if (!formData.email.trim()) {
      setError('Email é obrigatório')
      return false
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Email inválido')
      return false
    }
    if (!formData.password) {
      setError('Senha é obrigatória')
      return false
    }
    if (formData.password.length < 8) {
      setError('A senha deve ter pelo menos 8 caracteres')
      return false
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      setError('A senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula e 1 número')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem')
      return false
    }
    return true
  }

  const handleSignup = async () => {
    if (!validateForm()) return
    
    setLoading(true)
    setError('')

    try {
      // Primeiro, verificar se o email já existe
      const { data: existingUser } = await supabase.auth.signInWithPassword({
        email: formData.email.trim(),
        password: 'test'
      })

      if (existingUser?.user) {
        setError('Este email já está cadastrado. Tente fazer login.')
        setLoading(false)
        return
      }

      // Criar nova conta
      const { data, error } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
        options: { 
          data: { 
            full_name: formData.name.trim(),
            role: 'client'
          }
        }
      })

      if (error) {
        console.error('Erro no cadastro:', error)
        
        if (error.message.includes('User already registered')) {
          setError('Este email já está cadastrado. Tente fazer login.')
        } else if (error.message.includes('Invalid email')) {
          setError('Email inválido')
        } else if (error.message.includes('Password')) {
          setError('Senha deve atender aos critérios de segurança')
        } else if (error.message.includes('signup_disabled')) {
          setError('Cadastros temporariamente desabilitados. Tente novamente mais tarde.')
        } else {
          setError(error.message || 'Falha ao cadastrar. Tente novamente.')
        }
        return
      }

      if (data.user && !data.user.email_confirmed_at) {
        // Criar perfil imediatamente após o signup
        try {
          await supabase.rpc('ensure_profile', { 
            p_email: formData.email.trim(), 
            p_name: formData.name.trim() 
          })
        } catch (profileError) {
          console.error('Erro ao criar perfil:', profileError)
        }
        
        setSuccess(true)
        setError('')
      } else if (data.user && data.user.email_confirmed_at) {
        // Email já confirmado, criar perfil e redirecionar
        try {
          await supabase.rpc('ensure_profile', { 
            p_email: formData.email.trim(), 
            p_name: formData.name.trim() 
          })
        } catch (profileError) {
          console.error('Erro ao criar perfil:', profileError)
        }
        router.push('/dashboard')
      }

    } catch (err: any) {
      console.error('Erro no cadastro:', err)
      if (err.message?.includes('already registered')) {
        setError('Este email já está cadastrado. Tente fazer login.')
      } else {
        setError('Erro interno. Tente novamente em alguns momentos.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !loading) {
      handleSignup()
    }
  }

  const getPasswordStrength = () => {
    const password = formData.password
    if (!password) return { strength: 0, text: '', color: '' }
    
    let strength = 0
    if (password.length >= 8) strength++
    if (/[a-z]/.test(password)) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/\d/.test(password)) strength++
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++
    
    if (strength <= 2) return { strength, text: 'Fraca', color: 'text-red-600' }
    if (strength <= 3) return { strength, text: 'Média', color: 'text-yellow-600' }
    if (strength <= 4) return { strength, text: 'Forte', color: 'text-green-600' }
    return { strength, text: 'Muito Forte', color: 'text-green-700' }
  }

  const passwordStrength = getPasswordStrength()

  if (success) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center p-6"
        style={{
          backgroundImage: 'url(https://readdy.ai/api/search-image?query=Modern%20office%20workspace%20with%20clean%20white%20background%20and%20subtle%20blue%20accents%20professional%20business%20environment%20minimalist%20design%20soft%20lighting%20technology%20elements&width=1920&height=1080&seq=signup-bg&orientation=landscape)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-white/90"></div>
        
        <div className="relative bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl shadow-xl max-w-md w-full p-8 space-y-6 text-center">
          <div className="space-y-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <i className="ri-mail-check-line text-2xl text-green-600"></i>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Verifique seu email</h1>
              <p className="text-gray-600 mt-2">
                Enviamos um link de confirmação para <strong>{formData.email}</strong>
              </p>
              <p className="text-sm text-gray-500 mt-3">
                Clique no link do email para ativar sua conta e começar seu trial gratuito de 5 dias.
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <i className="ri-information-line text-blue-600"></i>
              <p className="text-sm text-blue-700">
                <strong>Não recebeu o email?</strong> Verifique sua pasta de spam ou lixo eletrônico.
              </p>
            </div>
          </div>

          <div className="pt-4 space-y-3">
            <Link 
              href="/auth/login" 
              className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors whitespace-nowrap"
            >
              Ir para login
            </Link>
            <button
              onClick={() => setSuccess(false)}
              className="text-gray-600 hover:text-gray-700 text-sm"
            >
              Voltar ao cadastro
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        backgroundImage: 'url(https://readdy.ai/api/search-image?query=Modern%20office%20workspace%20with%20clean%20white%20background%20and%20subtle%20blue%20accents%20professional%20business%20environment%20minimalist%20design%20soft%20lighting%20technology%20elements&width=1920&height=1080&seq=signup-bg&orientation=landscape)',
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
            className="h-12 w-auto object-contain mx-auto"
          />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Criar conta</h1>
            <p className="text-sm text-blue-600 font-medium mt-2 flex items-center justify-center space-x-1">
              <i className="ri-gift-line"></i>
              <span>Trial gratuito de 5 dias</span>
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <input 
              className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed" 
              placeholder="Nome completo" 
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              maxLength={100}
            />
          </div>

          <div>
            <input 
              className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed" 
              placeholder="Email" 
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              maxLength={100}
            />
          </div>

          <div>
            <input 
              className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed" 
              type="password" 
              placeholder="Senha (mín. 8 caracteres)" 
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              maxLength={50}
            />
            {formData.password && (
              <div className="mt-2 flex items-center space-x-2">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      passwordStrength.strength <= 2 ? 'bg-red-500' :
                      passwordStrength.strength <= 3 ? 'bg-yellow-500' :
                      passwordStrength.strength <= 4 ? 'bg-green-500' : 'bg-green-600'
                    }`}
                    style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                  ></div>
                </div>
                <span className={`text-xs font-medium ${passwordStrength.color}`}>
                  {passwordStrength.text}
                </span>
              </div>
            )}
          </div>

          <div>
            <input 
              className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed" 
              type="password" 
              placeholder="Confirmar senha" 
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              maxLength={50}
            />
            {formData.confirmPassword && formData.password !== formData.confirmPassword && (
              <p className="text-red-600 text-xs mt-1">As senhas não coincidem</p>
            )}
          </div>
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <button 
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg p-3 w-full font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            onClick={handleSignup}
            disabled={loading || !formData.name || !formData.email || !formData.password || !formData.confirmPassword}
          >
            {loading ? (
              <span className="flex items-center justify-center space-x-2">
                <i className="ri-loader-4-line animate-spin"></i>
                <span>Criando conta...</span>
              </span>
            ) : (
              'Começar trial gratuito'
            )}
          </button>
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Já tem conta?{' '}
            <Link href="/auth/login" className="text-blue-600 hover:text-blue-700 font-medium">
              Entrar
            </Link>
          </p>
        </div>

        <div className="text-xs text-gray-500 text-center">
          Ao criar uma conta, você concorda com nossos{' '}
          <Link href="/termos-uso" className="text-blue-600 hover:text-blue-700">
            Termos de Uso
          </Link>{' '}
          e{' '}
          <Link href="/politica-privacidade" className="text-blue-600 hover:text-blue-700">
            Política de Privacidade
          </Link>
        </div>
      </div>
    </div>
  )
}
