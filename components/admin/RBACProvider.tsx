
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-client';

interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  phone?: string;
  company_name?: string;
  cnpj?: string;
  plan?: string;
  is_admin?: boolean;
  permissions?: string[];
  role?: 'client' | 'admin' | 'manager';
}

interface RBACContextType {
  user: User | null;
  loading: boolean;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
  isAdmin: () => boolean;
  canAccess: (resource: string, action?: string) => boolean;
  refreshUser: () => Promise<void>;
}

const RBACContext = createContext<RBACContextType | undefined>(undefined);

// Definição de permissões por role
const ROLE_PERMISSIONS = {
  client: [
    'dashboard.view',
    'sourcing.view',
    'sourcing.create',
    'calculadora.view',
    'calculadora.use',
    'historico.view',
    'market-intelligence.view',
    'documents.view',
    'documents.upload',
    'profile.view',
    'profile.edit',
    'notifications.view'
  ],
  manager: [
    'dashboard.view',
    'sourcing.view',
    'sourcing.create',
    'sourcing.manage',
    'calculadora.view',
    'calculadora.use',
    'historico.view',
    'historico.manage',
    'market-intelligence.view',
    'market-intelligence.advanced',
    'documents.view',
    'documents.upload',
    'documents.manage',
    'profile.view',
    'profile.edit',
    'notifications.view',
    'reports.view',
    'analytics.view'
  ],
  admin: [
    '*' // Acesso total
  ]
};

// Recursos protegidos
const PROTECTED_RESOURCES = {
  '/admin': ['admin'],
  '/admin/*': ['admin'],
  '/sourcing/manage': ['manager', 'admin'],
  '/analytics': ['manager', 'admin'],
  '/reports': ['manager', 'admin'],
  '/users': ['admin'],
  '/settings': ['admin']
};

export function RBACProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
    
    // Escutar mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        await loadUser();
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUser = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      // Buscar dados do perfil
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      // Buscar permissões específicas do usuário (se houver)
      const { data: userPermissions } = await supabase
        .from('user_permissions')
        .select('permission')
        .eq('user_id', authUser.id);

      const role = profile?.is_admin ? 'admin' : 
                   profile?.is_manager ? 'manager' : 'client';

      // Combinar permissões do role com permissões específicas
      const rolePerms = ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.client;
      const specificPerms = userPermissions?.map(p => p.permission) || [];
      const allPermissions = [...new Set([...rolePerms, ...specificPerms])];

      setUser({
        id: authUser.id,
        email: authUser.email || '',
        full_name: profile?.full_name,
        avatar_url: profile?.avatar_url,
        phone: profile?.phone,
        company_name: profile?.company_name,
        cnpj: profile?.cnpj,
        plan: profile?.plan || 'Básico',
        is_admin: profile?.is_admin || false,
        permissions: allPermissions,
        role
      });

    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    if (user.permissions?.includes('*')) return true;
    return user.permissions?.includes(permission) || false;
  };

  const hasRole = (role: string): boolean => {
    if (!user) return false;
    return user.role === role;
  };

  const isAdmin = (): boolean => {
    return user?.is_admin || false;
  };

  const canAccess = (resource: string, action?: string): boolean => {
    if (!user) return false;
    
    // Admin tem acesso total
    if (isAdmin()) return true;

    // Verificar permissão específica se fornecida
    if (action) {
      const permission = `${resource}.${action}`;
      return hasPermission(permission);
    }

    // Verificar acesso ao recurso
    const resourceKey = Object.keys(PROTECTED_RESOURCES).find(key => {
      if (key.endsWith('/*')) {
        return resource.startsWith(key.replace('/*', ''));
      }
      return resource === key;
    });

    if (resourceKey) {
      const allowedRoles = PROTECTED_RESOURCES[resourceKey];
      return allowedRoles.includes(user.role || 'client');
    }

    // Se não está protegido, permitir acesso
    return true;
  };

  const refreshUser = async () => {
    await loadUser();
  };

  const value: RBACContextType = {
    user,
    loading,
    hasPermission,
    hasRole,
    isAdmin,
    canAccess,
    refreshUser
  };

  return (
    <RBACContext.Provider value={value}>
      {children}
    </RBACContext.Provider>
  );
}

export function useRBAC() {
  const context = useContext(RBACContext);
  if (context === undefined) {
    throw new Error('useRBAC deve ser usado dentro de um RBACProvider');
  }
  return context;
}

// Hook para verificar permissões
export function usePermission(permission: string) {
  const { hasPermission } = useRBAC();
  return hasPermission(permission);
}

// Hook para verificar roles
export function useRole(role: string) {
  const { hasRole } = useRBAC();
  return hasRole(role);
}

// Hook para verificar se é admin
export function useIsAdmin() {
  const { isAdmin } = useRBAC();
  return isAdmin();
}

// Componente para renderização condicional baseada em permissões
interface PermissionGateProps {
  permission?: string;
  role?: string;
  resource?: string;
  action?: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function PermissionGate({ 
  permission, 
  role, 
  resource, 
  action, 
  fallback = null, 
  children 
}: PermissionGateProps) {
  const { hasPermission, hasRole, canAccess } = useRBAC();

  let hasAccess = false;

  if (permission) {
    hasAccess = hasPermission(permission);
  } else if (role) {
    hasAccess = hasRole(role);
  } else if (resource) {
    hasAccess = canAccess(resource, action);
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

// Utilitários para verificação de permissões
export const PermissionUtils = {
  // Verificar se usuário pode acessar área admin
  canAccessAdmin: (user: User | null): boolean => {
    return user?.is_admin || false;
  },

  // Verificar se usuário pode gerenciar outros usuários
  canManageUsers: (user: User | null): boolean => {
    return user?.permissions?.includes('users.manage') || user?.is_admin || false;
  },

  // Verificar se usuário pode ver relatórios avançados
  canViewAdvancedReports: (user: User | null): boolean => {
    return user?.permissions?.includes('reports.advanced') || 
           user?.role === 'manager' || 
           user?.is_admin || false;
  },

  // Verificar se usuário pode editar configurações
  canEditSettings: (user: User | null): boolean => {
    return user?.permissions?.includes('settings.edit') || user?.is_admin || false;
  },

  // Verificar limites do plano
  checkPlanLimits: (user: User | null, feature: string): boolean => {
    if (user?.is_admin) return true;
    
    const planLimits = {
      'Básico': {
        'sourcing.requests': 10,
        'calculadora.simulations': 50,
        'documents.storage': 1000, // MB
        'market-intelligence.access': false
      },
      'Professional': {
        'sourcing.requests': 50,
        'calculadora.simulations': 200,
        'documents.storage': 5000, // MB
        'market-intelligence.access': true
      },
      'Enterprise': {
        'sourcing.requests': -1, // Ilimitado
        'calculadora.simulations': -1,
        'documents.storage': -1,
        'market-intelligence.access': true
      }
    };

    const userPlan = user?.plan || 'Básico';
    const limits = planLimits[userPlan];
    
    return limits?.[feature] !== false;
  }
};
