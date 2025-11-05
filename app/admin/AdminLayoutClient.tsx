
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import RealtimeNotifications from '@/components/notifications/RealtimeNotifications';

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const pathname = usePathname();

  const menuItems = [
    { href: '/admin', icon: 'ri-dashboard-line', label: 'Dashboard Admin' },
    
    // Gestão de Clientes
    { href: '/admin/clients', icon: 'ri-building-line', label: 'Clientes', section: 'clients' },
    { href: '/admin/client-management', icon: 'ri-user-settings-line', label: 'Gestão de Clientes' },
    
    // Funcionalidades do Cliente com Poder Admin
    { href: '/admin/calculadora', icon: 'ri-calculator-line', label: 'Calculadora (Admin)', section: 'client-functions' },
    { href: '/admin/sourcing', icon: 'ri-shopping-bag-line', label: 'Sourcing (Admin)' },
    { href: '/admin/requests', icon: 'ri-file-list-3-line', label: 'Solicitações (Admin)' },
    { href: '/admin/tracking', icon: 'ri-truck-line', label: 'Tracking (Admin)' },
    { href: '/admin/financeiro', icon: 'ri-money-dollar-circle-line', label: 'Financeiro (Admin)' },
    { href: '/admin/currency-onboarding', icon: 'ri-exchange-dollar-line', label: 'Câmbio (Admin)' },
    { href: '/admin/documents', icon: 'ri-file-text-line', label: 'Documentos (Admin)' },
    { href: '/admin/chat-consultores', icon: 'ri-message-3-line', label: 'Chat Consultores' },
    { href: '/admin/chat-ia', icon: 'ri-robot-line', label: 'Chat IA (Admin)' },
    
    // Relatórios e Analytics
    { href: '/admin/analytics', icon: 'ri-bar-chart-line', label: 'Analytics Avançado', section: 'analytics' },
    { href: '/admin/reports', icon: 'ri-file-chart-line', label: 'Relatórios' },
    
    // Gestão de Fornecedores
    { href: '/admin/suppliers', icon: 'ri-truck-line', label: 'Fornecedores', section: 'suppliers' },
    
    // Configurações e Sistema
    { href: '/admin/users', icon: 'ri-user-line', label: 'Usuários', section: 'system' },
    { href: '/admin/client-permissions', icon: 'ri-shield-user-line', label: 'Permissões' },
    { href: '/admin/integrations', icon: 'ri-links-line', label: 'Integrações' },
    { href: '/admin/audit', icon: 'ri-shield-check-line', label: 'Auditoria' },
    { href: '/admin/settings', icon: 'ri-settings-line', label: 'Configurações' }
  ];

  const getSectionTitle = (section: string) => {
    const sections = {
      'clients': 'Gestão de Clientes',
      'client-functions': 'Funções do Cliente (Admin)',
      'analytics': 'Relatórios & Analytics',
      'suppliers': 'Fornecedores',
      'system': 'Sistema & Configurações'
    };
    return sections[section] || '';
  };

  const groupedMenuItems = menuItems.reduce((acc, item) => {
    const section = item.section || 'main';
    if (!acc[section]) acc[section] = [];
    acc[section].push(item);
    return acc;
  }, {} as Record<string, typeof menuItems>);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <RealtimeNotifications />

      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-lg transform ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex-shrink-0`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-blue-600 rounded-lg flex items-center justify-center">
              <i className="ri-admin-line text-white"></i>
            </div>
            <span className="font-semibold text-gray-900">Portal administrativo</span>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-1 rounded-md hover:bg-gray-100"
          >
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>

        <nav className="mt-4 flex-1 overflow-y-auto">
          <div className="px-4 space-y-6">
            {Object.entries(groupedMenuItems).map(([section, items]) => (
              <div key={section}>
                {section !== 'main' && (
                  <div className="px-3 py-2">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {getSectionTitle(section)}
                    </h3>
                  </div>
                )}
                <div className="space-y-1">
                  {items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors text-sm ${
                        pathname === item.href
                          ? 'bg-red-50 text-red-700 border-r-2 border-red-700'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <i className={`${item.icon} text-lg`}></i>
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Access Panel */}
          <div className="px-4 py-6 border-t border-gray-200 mt-6">
            <div className="bg-gradient-to-r from-blue-50 to-red-50 p-4 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Acesso Rápido</h4>
              <div className="space-y-2">
                <Link
                  href="/dashboard"
                  className="flex items-center space-x-2 text-xs text-blue-600 hover:text-blue-700"
                >
                  <i className="ri-external-link-line"></i>
                  <span>Área do Cliente</span>
                </Link>
                <Link
                  href="/admin/client-management"
                  className="flex items-center space-x-2 text-xs text-red-600 hover:text-red-700"
                >
                  <i className="ri-user-settings-line"></i>
                  <span>Painel de Controle</span>
                </Link>
              </div>
            </div>
          </div>
        </nav>
      </div>

      <div className="flex-1 flex flex-col lg:ml-0">
        <div className="lg:hidden bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-md hover:bg-gray-100"
            >
              <i className="ri-menu-line text-xl"></i>
            </button>
            <h1 className="font-semibold text-gray-900">Portal administrativo</h1>
            <div></div>
          </div>
        </div>

        <main className="flex-1 p-6 w-full max-w-none">
          {children}
        </main>
      </div>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
}
