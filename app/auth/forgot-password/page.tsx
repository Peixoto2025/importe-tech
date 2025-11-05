
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase-client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`
      });

      if (error) {
        setError('Erro ao enviar email de recuperação: ' + error.message);
      } else {
        setSuccess(true);
      }
    } catch (error: any) {
      setError('Ocorreu um erro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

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
            <h2 className="text-2xl font-bold text-gray-900">Recuperar Senha</h2>
            <p className="text-gray-600 mt-2">
              Digite seu email para receber as instruções de recuperação
            </p>
          </div>
        </div>

        {success ? (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <i className="ri-mail-check-line text-green-600 text-2xl"></i>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Email Enviado!
              </h3>
              <p className="text-gray-600 mb-6">
                Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.
              </p>
            </div>
            <Link href="/auth/login">
              <button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg p-3 w-full font-medium transition-all duration-200 whitespace-nowrap">
                Voltar ao Login
              </button>
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="seu@email.com"
                  disabled={loading}
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex items-center text-red-700">
                    <i className="ri-error-warning-line mr-2"></i>
                    <span className="text-sm">{error}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg p-3 w-full font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                disabled={loading}
              >
                {loading ? 'Enviando...' : 'Enviar Recuperação'}
              </button>
            </form>

            <div className="text-center">
              <Link href="/auth/login" className="text-sm text-blue-600 hover:text-blue-700">
                ← Voltar ao login
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
