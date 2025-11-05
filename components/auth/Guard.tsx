'use client'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useSessionProfile } from '@/lib/hooks/useSessionProfile'

export default function Guard({ children }: { children: any }) {
  const r = useRouter()
  const { user, profile, loading } = useSessionProfile()
  
  useEffect(() => {
    if (!loading && !user) r.replace('/auth/login')
  }, [loading, user, r])
  
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="text-sm text-slate-500">Carregando...</p>
      </div>
    </div>
  )
  
  if (!user) return null
  
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Olá, <span className="font-semibold text-slate-900">{profile?.full_name || 'Usuário'}</span>
            {profile?.org_id && (
              <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                Org: {profile.org_id.slice(0, 8)}...
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-xs text-slate-500">Online</span>
          </div>
        </div>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  )
}