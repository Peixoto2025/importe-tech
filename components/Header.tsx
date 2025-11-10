
'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase-client';
import NotificationCenter from '@/components/notifications/NotificationCenter';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  document: string;
  plan: string;
  avatar: string;
  type: 'client' | 'admin';
}

export default function Header() {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  const isAdminArea = pathname?.startsWith('/admin');

  const [profile, setProfile] = useState<UserProfile>({
    id: '',
    name: '',
    email: '',
    phone: '',
    company: '',
    document: '',
    plan: 'Básico',
    avatar: '',
    type: 'client'
  });

  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      checkAuthAndLoadProfile();
    }
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
      if (session) {
        loadUserProfile(session.user.id);
      } else {
        setProfile({
          id: '',
          name: '',
          email: '',
          phone: '',
          company: '',
          document: '',
          plan: 'Básico',
          avatar: '',
          type: 'client'
        });
      }
    });

    return () => subscription.unsubscribe();
  }, [mounted]);

  const checkAuthAndLoadProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
      
      if (session?.user) {
        await loadUserProfile(session.user.id);
      }
    } catch (error) {
      console.error('Erro ao verificar autenticação:', error);
      setIsAuthenticated(false);
    } finally {
      setProfileLoading(false);
    }
  };

  const loadUserProfile = async (userId: string) => {
    try {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      const { data: { user } } = await supabase.auth.getUser();

      if (profileData && user) {
        setProfile({
          id: userId,
          name: profileData.full_name || user.email?.split('@')[0] || 'Usuário',
          email: user.email || '',
          phone: profileData.phone || '',
          company: profileData.company_name || '',
          document: profileData.cnpj || '',
          plan: profileData.plan || 'Básico',
          avatar: profileData.avatar_url || '',
          type: profileData.is_admin ? 'admin' : 'client'
        });
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
    }
  };

  useEffect(() => {
    if (!mounted) return;

    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mounted]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setIsUserMenuOpen(false);
      router.push('/auth/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  // Não renderiza header se não estiver montado, carregando ou não autenticado
  if (!mounted || profileLoading || !isAuthenticated) {
    return null;
  }

  // Header completo para usuários autenticados
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href={isAdminArea ? "/admin" : "/dashboard"} className="flex items-center space-x-3">
            <img
              src="https://static.readdy.ai/image/78b629e0819c2fa5ead857f8021c8c90/a134efa4508d2664a10ea0cb83548f83.png"
              alt="ImporteTech"
              className="h-12 w-auto object-contain"
            />
          </Link>

          {/* Menu de navegação para usuários logados */}
          {!isAdminArea && (
            <nav className="hidden md:flex items-center space-x-6">
              <Link
                href="/dashboard"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname === '/dashboard' 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/nova-solicitacao"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname === '/nova-solicitacao' 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Nova Solicitação
              </Link>
              <Link
                href="/historico"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname === '/historico' 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Histórico
              </Link>
              <Link
                href="/calculadora-viabilidade"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname === '/calculadora-viabilidade' 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Calculadora
              </Link>
              <Link
                href="/sourcing"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname?.startsWith('/sourcing') 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Sourcing
              </Link>
              <Link
                href="/market-intelligence"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname === '/market-intelligence' 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Market Intelligence
              </Link>
            </nav>
          )}

          {/* Menu de navegação para área admin */}
          {isAdminArea && (
            <nav className="hidden md:flex items-center space-x-6">
              <Link
                href="/admin"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname === '/admin' 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/admin/requests"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname === '/admin/requests' 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Solicitações
              </Link>
              <Link
                href="/admin/suppliers"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname === '/admin/suppliers' 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Fornecedores
              </Link>
              <Link
                href="/admin/analytics"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname?.startsWith('/admin/analytics') 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Analytics
              </Link>
              <Link
                href="/admin/users"
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  pathname?.startsWith('/admin/users') 
                    ? 'text-[#0F3D6D] border-b-2 border-[#0F3D6D] pb-1' 
                    : 'text-gray-600 hover:text-[#0F3D6D]'
                }`}
              >
                Usuários
              </Link>
            </nav>
          )}

          {/* Área de usuário */}
          <div className="flex items-center space-x-4">
            {/* Botão de Notificações */}
            <button
              onClick={() => setShowNotifications(true)}
              className="relative p-2 text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg transition-colors"
              title="Notificações"
            >
              <i className="ri-notification-line text-xl w-5 h-5 flex items-center justify-center"></i>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {/* Menu do usuário */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-center w-8 h-8 bg-[#0F3D6D] text-white rounded-full text-sm font-medium">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-900">{profile.name}</p>
                  <p className="text-xs text-gray-500">Plano {profile.plan}</p>
                </div>
                <i className={`ri-arrow-down-s-line text-gray-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`}></i>
              </button>

              {/* Dropdown do usuário */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{profile.name}</p>
                    <p className="text-sm text-gray-500 truncate">{profile.email}</p>
                    {profile.company && (
                      <p className="text-xs text-gray-400 mt-1">{profile.company}</p>
                    )}
                  </div>
                  
                  <Link
                    href="/perfil"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <i className="ri-user-line mr-3 text-gray-400 w-4 h-4 flex items-center justify-center"></i>
                    Meu Perfil
                  </Link>
                  
                  <Link
                    href="/configuracoes"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <i className="ri-settings-line mr-3 text-gray-400 w-4 h-4 flex items-center justify-center"></i>
                    Configurações
                  </Link>

                  <Link
                    href="/planos"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <i className="ri-vip-crown-line mr-3 text-gray-400 w-4 h-4 flex items-center justify-center"></i>
                    Planos e Assinatura
                  </Link>

                  <Link
                    href="/financeiro"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <i className="ri-money-dollar-circle-line mr-3 text-gray-400 w-4 h-4 flex items-center justify-center"></i>
                    Financeiro
                  </Link>

                  {profile.type === 'admin' && (
                    <>
                      <div className="border-t border-gray-100 my-1"></div>
                      <Link
                        href="/admin"
                        className="flex items-center px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <i className="ri-admin-line mr-3 text-blue-500 w-4 h-4 flex items-center justify-center"></i>
                        Painel Administrativo
                      </Link>
                    </>
                  )}
                  
                  <div className="border-t border-gray-100 mt-1">
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <i className="ri-logout-box-line mr-3 w-4 h-4 flex items-center justify-center"></i>
                      Sair da Conta
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Notificações */}
      <NotificationCenter
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        onUnreadCountChange={setUnreadCount}
      />
    </header>
  );
}
