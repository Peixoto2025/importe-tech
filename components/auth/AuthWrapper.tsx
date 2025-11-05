
'use client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '../../lib/supabase-client';
import ContainerLoader from '../ui/ContainerLoader';

interface AuthWrapperProps {
  children: React.ReactNode;
  redirectTo?: string;
  requireAdmin?: boolean;
}

export function AuthWrapper({ children, redirectTo = '/auth/login', requireAdmin = false }: AuthWrapperProps) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const mountedRef = useRef(false);
  const checkingAuth = useRef(false);

  useEffect(() => {
    mountedRef.current = true;

    const checkAuth = async () => {
      // Prevenir múltiplas execuções simultâneas
      if (checkingAuth.current || !mountedRef.current) return;
      
      checkingAuth.current = true;

      try {
        // Verificar primeiro se há usuário demo no localStorage
        const demoUser = localStorage.getItem('demo_user');
        if (demoUser) {
          const user = JSON.parse(demoUser);
          
          if (requireAdmin && user.user_type !== 'admin') {
            if (mountedRef.current) {
              window.location.href = '/dashboard';
            }
            return;
          }
          
          if (!requireAdmin || user.user_type === 'admin') {
            if (mountedRef.current) {
              setAuthenticated(true);
              setLoading(false);
            }
            return;
          }
        }

        // Verificar autenticação Supabase
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!mountedRef.current) return;
        
        if (session?.user) {
          // Verificar se email foi confirmado
          if (!session.user.email_confirmed_at) {
            window.location.href = redirectTo;
            return;
          }

          if (requireAdmin) {
            // Verificar se é o super admin
            const isSuperAdmin = session.user.email === 'superadmin@comextech.com.br';
            
            if (isSuperAdmin) {
              if (mountedRef.current) {
                setAuthenticated(true);
                setLoading(false);
              }
              return;
            }

            // Para demo, permitir acesso com credenciais específicas
            const isDemoAdmin = session.user.email === 'admin@demo.com';
            
            if (isDemoAdmin) {
              if (mountedRef.current) {
                setAuthenticated(true);
                setLoading(false);
              }
              return;
            }

            // Tentar verificar no banco de dados
            try {
              const { data: profile, error } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', session.user.id)
                .single();

              if (!mountedRef.current) return;

              if (error && error.code === 'PGRST116') {
                // Perfil não encontrado
                if (session.user.email === 'admin@demo.com' || session.user.email === 'superadmin@comextech.com.br') {
                  if (mountedRef.current) {
                    setAuthenticated(true);
                    setLoading(false);
                  }
                  return;
                }
                
                window.location.href = '/dashboard';
                return;
              }

              if (profile?.role !== 'admin') {
                window.location.href = '/dashboard';
                return;
              }
            } catch (dbError) {
              console.error('Erro ao verificar perfil:', dbError);
              if (session.user.email === 'admin@demo.com' || session.user.email === 'superadmin@comextech.com.br') {
                if (mountedRef.current) {
                  setAuthenticated(true);
                  setLoading(false);
                }
                return;
              }
              window.location.href = '/dashboard';
              return;
            }
          }
          
          if (mountedRef.current) {
            setAuthenticated(true);
          }
        } else {
          window.location.href = redirectTo;
          return;
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        if (mountedRef.current) {
          window.location.href = redirectTo;
        }
        return;
      } finally {
        checkingAuth.current = false;
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    };

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mountedRef.current) return;

      if (event === 'SIGNED_OUT' || !session) {
        localStorage.removeItem('demo_user');
        window.location.href = redirectTo;
      } else if (event === 'SIGNED_IN' && session) {
        // Verificar se email foi confirmado
        if (!session.user.email_confirmed_at) {
          window.location.href = redirectTo;
          return;
        }

        if (requireAdmin) {
          const isSuperAdmin = session.user.email === 'superadmin@comextech.com.br';
          const isDemoAdmin = session.user.email === 'admin@demo.com';
          
          if (isSuperAdmin || isDemoAdmin) {
            if (mountedRef.current) {
              setAuthenticated(true);
            }
            return;
          }

          try {
            const { data: profile } = await supabase
              .from('profiles')
              .select('role')
              .eq('id', session.user.id)
              .single();

            if (!mountedRef.current) return;

            if (profile?.role !== 'admin') {
              window.location.href = '/dashboard';
              return;
            }
          } catch (error) {
            console.error('Erro ao verificar perfil na mudança de auth:', error);
            if (!isSuperAdmin && !isDemoAdmin) {
              window.location.href = '/dashboard';
              return;
            }
          }
        }
        
        if (mountedRef.current) {
          setAuthenticated(true);
        }
      }
    });

    return () => {
      mountedRef.current = false;
      subscription.unsubscribe();
    };
  }, [redirectTo, requireAdmin]);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  if (loading) {
    return <ContainerLoader message="Verificando autenticação..." />;
  }

  if (!authenticated) {
    return null;
  }

  return <>{children}</>;
}
