'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase-client';

export default function SignOutButton({ className = '' }: { className?: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  
  async function onOut() {
    try {
      setLoading(true);
      await supabase.auth.signOut();
      router.replace('/auth/login');
    } finally { 
      setLoading(false); 
    }
  }
  
  return (
    <button
      data-testid="btn-signout"
      onClick={onOut}
      disabled={loading}
      className={`btn btn-secondary ${className}`}
    >
      {loading ? 'Saindo...' : 'Sair'}
    </button>
  );
}