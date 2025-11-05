
'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase-client';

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
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      loadUserProfile();
    }
  }, [mounted]);

  const loadUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setProfileLoading(false);
        return;
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileData) {
        setProfile({
          id: user.id,
          name: profileData.full_name || user.email?.split('@')[0] || 'Usuário',
          email: user.email || '',
          phone: profileData.phone || '',
          company: profileData.company_name || '',
          document: profileData.cnpj || '',
          plan: profileData.plan || 'Básico',
          avatar: profileData.avatar_url || '',
          type: profileData.is_admin ? 'admin' : 'client'
        });
      } else {
        setProfile({
          id: user.id,
          name: user.email?.split('@')[0] || 'Usuário',
          email: user.email || '',
          phone: '',
          company: '',
          document: '',
          plan: 'Básico',
          avatar: '',
          type: 'client'
        });
      }
    } catch (error) {
      console.error('Erro ao carregar perfil no header:', error);
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    if (!mounted) return;

    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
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
      router.push('/auth/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const [menuOpen, setMenuOpen] = useState(false);

  if (!mounted || profileLoading) {
    return (
      <header className="bg-[#F8FAFC] border-b-2 border-[#E5E7EB] px-4 sm:px-6 lg:px-8 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="flex items-center space-x-3">
            <img
              src="https://static.readdy.ai/image/78b629e0819c2fa5ead857f8021c8c90/a134efa4508d2664a10ea0cb83548f83.png"
              alt="ImporteTech"
              className="h-12 w-auto object-contain"
            />
          </Link>
          <div className="animate-pulse w-8 h-8 bg-gray-200 rounded-full"></div>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="bg-[#F8FAFC] border-b-2 border-[#E5E7EB] px-4 sm:px-6 lg:px-8 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center space-x-3">
            <img
              src="https://static.readdy.ai/image/78b629e0819c2fa5ead857f8021c8c90/a134efa4508d2664a10ea0cb83548f83.png"
              alt="ImporteTech"
              className="h-12 w-auto object-contain"
            />
          </Link>

          {/* Right Actions */}
          <div className="flex items-center space-x-4">
            {/* Notificações */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className="flex items-center justify-center w-10 h-10 text-[#0F172A] hover:text-[#0F3D6D] hover:bg-[#F8FAFC] rounded-full transition-colors relative"
                title="Notificações"
              >
                <i className="ri-notification-line text-lg"></i>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#E0202A] text-white text-xs rounded-full flex items-center justify-center">
                  3
                </span>
              </button>

              {isNotificationOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5E7EB] rounded-xl shadow-xl z-50">
                  <div className="p-4 border-b border-[#E5E7EB] bg-[#F8FAFC]">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-[#0F172A]">Notificações</h3>
                      <span className="text-xs text-[#0F172A]/60 bg-[#E0202A] text-white px-2 py-1 rounded-full">3 novas</span>
                    </div>
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    <div 
                      className="p-3 border-b border-[#E5E7EB] hover:bg-[#F8FAFC] cursor-pointer"
                      onClick={() => {
                        setIsNotificationOpen(false);
                        router.push('/pedido/1234');
                      }}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-[#E0202A] rounded-full mt-2 flex-shrink-0"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-[#0F172A]">Cotação atualizada</p>
                          <p className="text-xs text-[#0F172A]/60">Pedido #1234 - Nova cotação recebida</p>
                          <p className="text-xs text-[#0F172A]/40 mt-1">Há 5 minutos</p>
                        </div>
                      </div>
                    </div>

                    <div 
                      className="p-3 border-b border-[#E5E7EB] hover:bg-[#F8FAFC] cursor-pointer"
                      onClick={() => {
                        setIsNotificationOpen(false);
                        router.push('/gerenciamento-documentos?filter=Licenças');
                      }}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-[#16A34A] rounded-full mt-2 flex-shrink-0"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-[#0F172A]">Documentos aprovados</p>
                          <p className="text-xs text-[#0F172A]/60">Licença de importação liberada</p>
                          <p className="text-xs text-[#0F172A]/40 mt-1">Há 1 hora</p>
                        </div>
                      </div>
                    </div>

                    <div 
                      className="p-3 border-b border-[#E5E7EB] hover:bg-[#F8FAFC] cursor-pointer"
                      onClick={() => {
                        setIsNotificationOpen(false);
                        router.push('/historico?filter=transporte');
                      }}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-[#F59E0B] rounded-full mt-2 flex-shrink-0"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-[#0F172A]">Carga em trânsito</p>
                          <p className="text-xs text-[#0F172A]/60">Container chegará em 3 dias</p>
                          <p className="text-xs text-[#0F172A]/40 mt-1">Há 2 horas</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 border-t border-[#E5E7EB]">
                    <button 
                      className="w-full text-center text-sm text-[#0F3D6D] hover:text-[#0EA5E9] font-medium cursor-pointer transition-colors"
                      onClick={() => setIsNotificationOpen(false)}
                    >
                      Ver todas as notificações
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Menu de Perfil do Usuário */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-3 text-[#111827] hover:text-[#0F3D6D] hover:bg-[#F8FAFC] px-3 py-2 rounded-lg transition-colors"
              >
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    className="w-8 h-8 rounded-full object-cover border-2 border-[#E5E7EB]"
                  />
                ) : (
                  <div className="w-8 h-8 bg-[#0F3D6D] rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
                <div className="hidden md:block text-left">
                  <div className="text-sm font-medium text-[#0F172A]">
                    {profile.name || 'Usuário'}
                  </div>
                  <div className="text-xs text-[#0F172A]/60">
                    {!isAdminArea ? (
                      <Link href="/planos" className="hover:text-[#0F3D6D] cursor-pointer">
                        Plano {profile.plan}
                      </Link>
                    ) : (
                      <span>Administrador</span>
                    )}
                  </div>
                </div>
                <i className={`ri-arrow-down-s-line transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`}></i>
              </button>

              {/* User Menu Dropdown */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E5E7EB] rounded-xl shadow-xl z-50">
                  <div className="p-4 border-b border-[#E5E7EB] bg-[#F8FAFC]">
                    <div className="flex items-center space-x-3">
                      {profile.avatar ? (
                        <img
                          src={profile.avatar}
                          alt={profile.name}
                          className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-[#0F3D6D] rounded-full flex items-center justify-center text-white text-lg font-bold shadow-sm">
                          {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="font-semibold text-[#0F172A]">
                          {profile.name || 'Usuário'}
                        </div>
                        <div className="text-sm text-[#0F172A]/60">{profile.email}</div>
                        <div className="flex items-center space-x-2 mt-1">
                          {!isAdminArea ? (
                            <Link
                              href="/planos"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="px-2 py-1 bg-[#0F3D6D]/10 text-[#0F3D6D] rounded-full text-xs font-medium border border-[#0F3D6D]/20 hover:bg-[#0F3D6D]/20 transition-colors cursor-pointer"
                            >
                              Plano {profile.plan}
                            </Link>
                          ) : (
                            <div className="px-2 py-1 bg-[#E0202A]/10 text-[#E0202A] rounded-full text-xs font-medium border border-[#E0202A]/20">
                              <i className="ri-shield-user-line mr-1"></i>
                              Administrador
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-2">
                    <Link
                      href="/perfil"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center space-x-3 w-full p-3 text-left hover:bg-[#F8FAFC] rounded-lg transition-colors"
                    >
                      <i className="ri-user-line text-[#0F3D6D]"></i>
                      <span className="text-sm font-medium text-[#0F172A]">Meu Perfil</span>
                    </Link>
                    
                    <Link
                      href="/configuracoes"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center space-x-3 w-full p-3 text-left hover:bg-[#F8FAFC] rounded-lg transition-colors"
                    >
                      <i className="ri-settings-line text-[#0F3D6D]"></i>
                      <span className="text-sm font-medium text-[#0F172A]">Configurações</span>
                    </Link>

                    {!isAdminArea && (
                      <Link
                        href="/planos"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center space-x-3 w-full p-3 text-left hover:bg-[#F8FAFC] rounded-lg transition-colors"
                      >
                        <i className="ri-vip-crown-line text-[#F59E0B]"></i>
                        <span className="text-sm font-medium text-[#0F172A]">Upgrade Plano</span>
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        setShowSupportModal(true);
                      }}
                      className="flex items-center space-x-3 w-full p-3 text-left hover:bg-[#F8FAFC] rounded-lg transition-colors"
                    >
                      <i className="ri-customer-service-line text-[#16A34A]"></i>
                      <span className="text-sm font-medium text-[#0F172A]">Suporte</span>
                    </button>
                  </div>

                  <div className="p-2 border-t border-[#E5E7EB]">
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        handleLogout();
                      }}
                      className="flex items-center space-x-3 w-full p-3 text-left hover:bg-[#E0202A]/5 rounded-lg transition-colors"
                    >
                      <i className="ri-logout-box-line text-[#E0202A]"></i>
                      <span className="text-sm font-medium text-[#E0202A]">Sair</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Menu Principal Simplificado */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center justify-center w-9 h-9 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all duration-200 group"
              >
                <i className={`ri-menu-3-line text-lg text-slate-600 group-hover:text-slate-800 transition-colors duration-200 ${menuOpen ? 'rotate-90' : ''}`}></i>
              </button>

              {menuOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-30" 
                    onClick={() => setMenuOpen(false)}
                  ></div>
                  
                  <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 z-40 overflow-hidden animate-in slide-in-from-top-2 duration-200">
                    <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                          <i className="ri-apps-2-line text-white text-lg"></i>
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800">Menu Principal</h3>
                          <p className="text-xs text-slate-500">Navegue pelas funcionalidades</p>
                        </div>
                      </div>
                    </div>

                    <div className="py-2">
                      {[
                        { href: '/dashboard', icon: 'ri-dashboard-3-line', label: 'Dashboard', desc: 'Visão geral do sistema' },
                        { href: '/sourcing', icon: 'ri-search-line', label: 'Sourcing', desc: 'Encontrar fornecedores' },
                        { href: '/calculadora-viabilidade', icon: 'ri-calculator-line', label: 'Calculadora', desc: 'Simular custos' },
                        { href: '/historico', icon: 'ri-history-line', label: 'Histórico', desc: 'Solicitações anteriores' },
                        { href: '/market-intelligence', icon: 'ri-line-chart-line', label: 'Market Intelligence', desc: 'Análises de mercado' },
                        { href: '/gerenciamento-documentos', icon: 'ri-file-text-line', label: 'Documentos', desc: 'Gerenciar documentação' },
                        { href: '/cambio', icon: 'ri-exchange-dollar-line', label: 'Câmbio', desc: 'Cotações e conversões' },
                        { href: '/radar-control', icon: 'ri-radar-line', label: 'Controle RADAR', desc: 'Monitorar limites' }
                      ].map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-4 px-6 py-3 hover:bg-slate-50 transition-colors duration-150 group"
                        >
                          <div className="w-9 h-9 rounded-lg bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center transition-colors duration-150">
                            <i className={`${item.icon} text-slate-600 group-hover:text-blue-600 transition-colors duration-150`}></i>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-slate-800 group-hover:text-slate-900 transition-colors duration-150">
                              {item.label}
                            </div>
                            <div className="text-xs text-slate-500 group-hover:text-slate-600 transition-colors duration-150 truncate">
                              {item.desc}
                            </div>
                          </div>
                          <i className="ri-arrow-right-s-line text-slate-400 group-hover:text-slate-600 transition-all duration-150 group-hover:translate-x-0.5"></i>
                        </Link>
                      ))}
                    </div>

                    <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-slate-500">
                          Versão 2.1.0
                        </div>
                        <div className="flex items-center gap-2">
                          <Link
                            href="/docs"
                            className="text-xs text-slate-500 hover:text-blue-600 transition-colors duration-150"
                          >
                            Ajuda
                          </Link>
                          <span className="text-slate-300">•</span>
                          <Link
                            href="/contato"
                            className="text-xs text-slate-500 hover:text-blue-600 transition-colors duration-150"
                          >
                            Suporte
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Support Modal */}
      {showSupportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#0F172A]">Ajuda e Suporte</h3>
              <button
                onClick={() => setShowSupportModal(false)}
                className="text-[#0F172A]/60 hover:text-[#0F172A]"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <div className="space-y-4 mb-6">
              <div className="p-4 bg-[#0F3D6D]/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <i className="ri-chat-3-line text-[#0F3D6D] text-xl"></i>
                  <div>
                    <h4 className="font-medium text-[#0F172A]">Chat ao Vivo</h4>
                    <p className="text-sm text-[#0F172A]/70">Fale conosco agora</p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-[#16A34A]/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <i className="ri-whatsapp-line text-[#16A34A] text-xl"></i>
                  <div>
                    <h4 className="font-medium text-[#0F172A]">WhatsApp</h4>
                    <p className="text-sm text-[#0F172A]/70">+55 11 98765-4321</p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-[#E0202A]/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <i className="ri-mail-line text-[#E0202A] text-xl"></i>
                  <div>
                    <h4 className="font-medium text-[#0F172A]">E-mail</h4>
                    <p className="text-sm text-[#0F172A]/70">suporte@importetech.com</p>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowSupportModal(false)}
              className="w-full px-4 py-2 bg-[#0F3D6D] text-white rounded-lg hover:bg-[#0EA5E9] transition-colors whitespace-nowrap"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
