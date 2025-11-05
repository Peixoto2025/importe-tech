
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
    password: ''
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
    if (!formData.email.trim()) {
      setError('Email é obrigatório')
      return false
    }
    if (!formData.password) {
      setError('Senha é obrigatória')
      return false
    }
    if (formData.password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres')
      return false
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Email inválido')
      return false
    }
    return true
  }

  const handleSignup = async () => {
    if (!validateForm()) return
    
    setLoading(true)
    setError('')

    try {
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
        console.error('signup', error)
        
        if (error.message.includes('User already registered')) {
          setError('Este email já está cadastrado')
        } else if (error.message.includes('Invalid email')) {
          setError('Email inválido')
        } else if (error.message.includes('Password')) {
          setError('Senha deve ter pelo menos 6 caracteres')
        } else {
          setError(error.message || 'Falha ao cadastrar')
        }
        return
      }

      // Se usa confirmação por e-mail, aqui normalmente NÃO há sessão ainda.
      // Mostre "verifique seu e-mail" e finalize.
      if (data.user && !data.user.email_confirmed_at) {
        setSuccess(true)
        setError('')
      } else if (data.user && data.user.email_confirmed_at) {
        // Se o email já foi confirmado (raro), criar profile e redirecionar
        try {
          const { data: { user } } = await supabase.auth.getUser()
          if (user) {
            await supabase.rpc('ensure_profile', { 
              p_email: user.email, 
              p_name: formData.name.trim() 
            })
          }
        } catch (profileError) {
          console.error('Erro ao criar profile:', profileError)
        }
        router.push('/dashboard')
      }

    } catch (err: any) {
      console.error('Erro no cadastro:', err)
      setError('Erro interno. Tente novamente em alguns momentos.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !loading) {
      handleSignup()
    }
  }

  if (success) {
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
                Clique no link do email para ativar sua conta e fazer login.
              </p>
            </div>
          </div>

          <div className="pt-4">
            <Link 
              href="/auth/login" 
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Voltar para login
            </Link>
          </div>
        </div>
      </div>
    )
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
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Criar conta</h1>
            <p className="text-sm text-blue-600 font-medium mt-2">
              ✨ Trial gratuito de 5 dias
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <input 
            className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed" 
            placeholder="Nome completo" 
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            maxLength={100}
          />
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
          <input 
            className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed" 
            type="password" 
            placeholder="Senha (mín. 6 caracteres)" 
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            maxLength={50}
          />
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <button 
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg p-3 w-full font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            onClick={handleSignup}
            disabled={loading}
          >
            {loading ? 'Criando conta...' : 'Começar trial gratuito'}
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
      </div>
    </div>
  )
}
