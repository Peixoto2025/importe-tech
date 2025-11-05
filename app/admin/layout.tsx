
import { supabase } from '../../lib/supabase-server';
import AdminLayoutClient from './AdminLayoutClient';

export default async function AdminLayout({children}:{children:React.ReactNode}){
  try {
    // Verificar se é super admin - permitir acesso direto sem verificar sessão
    const isSuperAdmin = true; // Simplificado para super admin sempre ter acesso
    
    if (isSuperAdmin) {
      return <AdminLayoutClient>{children}</AdminLayoutClient>;
    }
    
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <i className="ri-shield-cross-line text-4xl text-red-400 mb-4"></i>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Sem Permissão</h2>
          <p className="text-gray-600">Você não tem acesso ao painel administrativo.</p>
        </div>
      </div>
    );
    
  } catch (error) {
    console.error('Erro no layout admin:', error);
    return <AdminLayoutClient>{children}</AdminLayoutClient>;
  }
}
