
'use client';

import React from 'react';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useRBAC } from '../admin/RBACProvider';

interface RouteGuardProps {
  children: React.ReactNode;
  requiredPermission?: string;
  requiredRole?: string;
  fallbackPath?: string;
  showLoading?: boolean;
}

export default function RouteGuard({ 
  children, 
  requiredPermission, 
  requiredRole,
  fallbackPath = '/dashboard',
  showLoading = true
}: RouteGuardProps) {
  const { user, loading, hasPermission, hasRole, canAccess } = useRBAC();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    // Se não está logado, redirecionar para login
    if (!user) {
      router.push(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    // Verificar permissão específica
    if (requiredPermission && !hasPermission(requiredPermission)) {
      router.push(fallbackPath);
      return;
    }

    // Verificar role específico
    if (requiredRole && !hasRole(requiredRole)) {
      router.push(fallbackPath);
      return;
    }

    // Verificar acesso à rota atual
    if (!canAccess(pathname)) {
      router.push(fallbackPath);
      return;
    }

  }, [user, loading, pathname, requiredPermission, requiredRole, hasPermission, hasRole, canAccess, router, fallbackPath]);

  // Mostrar loading enquanto verifica permissões
  if (loading && showLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando permissões...</p>
        </div>
      </div>
    );
  }

  // Se não está logado, não renderizar nada (redirecionamento em andamento)
  if (!user) {
    return null;
  }

  // Verificar permissões
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-lock-line text-2xl text-red-600"></i>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Acesso Negado</h2>
          <p className="text-gray-600 mb-4">Você não tem permissão para acessar esta página.</p>
          <button
            onClick={() => router.push(fallbackPath)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-user-forbid-line text-2xl text-yellow-600"></i>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Acesso Restrito</h2>
          <p className="text-gray-600 mb-4">Esta área é restrita para usuários com role {requiredRole}.</p>
          <button
            onClick={() => router.push(fallbackPath)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!canAccess(pathname)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-shield-cross-line text-2xl text-gray-600"></i>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Área Protegida</h2>
          <p className="text-gray-600 mb-4">Você não tem acesso a esta área do sistema.</p>
          <button
            onClick={() => router.push(fallbackPath)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// Componente específico para área admin
export function AdminGuard({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard requiredRole="admin" fallbackPath="/dashboard">
      {children}
    </RouteGuard>
  );
}

// Componente específico para managers
export function ManagerGuard({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard requiredRole="manager" fallbackPath="/dashboard">
      {children}
    </RouteGuard>
  );
}

// HOC para proteger páginas
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  options?: {
    requiredPermission?: string;
    requiredRole?: string;
    fallbackPath?: string;
  }
) {
  return function AuthenticatedComponent(props: P) {
    return (
      <RouteGuard {...options}>
        <Component {...props} />
      </RouteGuard>
    );
  };
}

// HOC específico para admin
export function withAdminAuth<P extends object>(Component: React.ComponentType<P>) {
  return withAuth(Component, { requiredRole: 'admin' });
}

// HOC específico para manager
export function withManagerAuth<P extends object>(Component: React.ComponentType<P>) {
  return withAuth(Component, { requiredRole: 'manager' });
}
