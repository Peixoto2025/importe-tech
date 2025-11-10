
'use client';

import { usePathname } from 'next/navigation';
import { RBACProvider } from './admin/RBACProvider';
import RouteGuard from './auth/RouteGuard';
import Header from './Header';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-client';

interface ClientLayoutProps {
  children: React.ReactNode;
  publicRoutes: string[];
}

export default function ClientLayout({ children, publicRoutes }: ClientLayoutProps) {
  const pathname = usePathname();
  const isPublicRoute = publicRoutes.includes(pathname);
  const isAuthPage = pathname.startsWith('/auth/');
  const isHomePage = pathname === '/';
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Páginas de autenticação não mostram header
  if (isAuthPage) {
    return (
      <RBACProvider>
        <>{children}</>
      </RBACProvider>
    );
  }

  // Aguarda verificação de autenticação
  if (isAuthenticated === null) {
    return (
      <RBACProvider>
        <>{children}</>
      </RBACProvider>
    );
  }

  // Página inicial (landing page) - nunca mostra o header do sistema
  if (isHomePage) {
    return (
      <RBACProvider>
        <>{children}</>
      </RBACProvider>
    );
  }

  // Rotas públicas quando NÃO logado - sem header
  if (isPublicRoute && !isAuthenticated) {
    return (
      <RBACProvider>
        <>{children}</>
      </RBACProvider>
    );
  }

  // Usuário logado - sempre mostra header (exceto na home)
  if (isAuthenticated) {
    return (
      <RBACProvider>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <main>
            {children}
          </main>
        </div>
      </RBACProvider>
    );
  }

  // Rotas protegidas sem autenticação - redireciona para login
  return (
    <RBACProvider>
      <RouteGuard>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <main>
            {children}
          </main>
        </div>
      </RouteGuard>
    </RBACProvider>
  );
}
