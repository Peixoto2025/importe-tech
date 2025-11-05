
'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import SignOutButton from '@/components/auth/SignOutButton';
import { supabase } from '@/lib/supabase-client';

export default function TopActions(){
  const [role,setRole] = useState<string|null>(null);
  useEffect(()=>{
    let alive=true;
    supabase.auth.getUser().then(({data})=>{
      if(!alive) return;
      const r = (data.user?.app_metadata as any)?.role ?? null;
      setRole(r);
    });
    return ()=>{ alive=false; };
  },[]);
  return (
    <div className="flex items-center gap-2">
      <Link href="/configuracoes" className="btn btn-secondary" data-testid="btn-settings">
        Configurações
      </Link>
      {role === 'admin' && (
        <Link href="/admin/configuracoes" className="btn btn-secondary" data-testid="btn-admin-settings">
          Config Admin
        </Link>
      )}
      <SignOutButton />
    </div>
  );
}
