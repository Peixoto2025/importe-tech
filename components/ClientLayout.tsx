
'use client';

import { RBACProvider } from '@/components/admin/RBACProvider';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Header from './Header';
import { supabase } from '@/lib/supabase-client';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Páginas que não devem mostrar o header
  const hideHeaderPages = ['/', '/auth/login', '/auth/signup', '/auth/forgot-password'];
  const shouldShowHeader = mounted && !hideHeaderPages.includes(pathname || '');

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <RBACProvider>
      <div className="min-h-screen bg-gray-50">
        {shouldShowHeader && <Header />}
        <main className={shouldShowHeader ? '' : 'min-h-screen'}>
          {children}
        </main>
      </div>
    </RBACProvider>
  );
}
