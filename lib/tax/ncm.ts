
import { createClient } from '@supabase/supabase-js'

export type NCMInfo = {
  descricao: string;
  ii: number;
  ipi: number;
  pis: number;
  cofins: number;
}

export const padrao = { ii: .18, ipi: .10, pis: .0165, cofins: .076 }

export function icmsUF(uf?: string) {
  const a: Record<string, number> = {
    AC: .19, AL: .19, AP: .18, AM: .20, BA: .19, CE: .20, DF: .20, ES: .17,
    GO: .19, MA: .22, MT: .17, MS: .17, MG: .18, PA: .19, PB: .20, PR: .19,
    PE: .205, PI: .21, RJ: .20, RN: .20, RS: .17, RO: .195, RR: .20, SC: .17,
    SP: .18, SE: .19, TO: .20
  };
  return a[(uf || '').toUpperCase()] ?? .18
}

// Dados locais como fallback
const MAP: Record<string, NCMInfo> = {
  '85171231': { descricao: 'Celulares', ii: .16, ipi: .15, pis: .021, cofins: .0965 },
  '84715010': { descricao: 'Laptops', ii: .12, ipi: .12, pis: .021, cofins: .0965 },
  '85287200': { descricao: 'Monitores', ii: .20, ipi: .20, pis: .021, cofins: .0965 },
  '33030010': { descricao: 'Perfumes', ii: .18, ipi: .42, pis: .022, cofins: .10 }
}

const norm = (n?: string) => n?.replace(/\D/g, '').padStart(8, '0') || ''

// Busca local (fallback)
export function lookupNCMLocal(n?: string) {
  const k = norm(n);
  return MAP[k] || null
}

// Alias para compatibilidade
export const lookupNCM = lookupNCMLocal;

// Busca no Supabase com fallback para dados locais
export async function fetchNCM(n?: string): Promise<NCMInfo | null> {
  const k = norm(n);
  if (!k) return null
  
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  
  if (!url || !key) return lookupNCMLocal(k)
  
  try {
    const s = createClient(url, key)
    const { data, error } = await s
      .from('ref_ncm')
      .select('descricao,ii,ipi,pis,cofins')
      .eq('ncm', k)
      .single()
    
    if (error || !data) return lookupNCMLocal(k)
    
    return {
      descricao: data.descricao,
      ii: Number(data.ii) || 0,
      ipi: Number(data.ipi) || 0,
      pis: Number(data.pis) || 0,
      cofins: Number(data.cofins) || 0
    }
  } catch (error) {
    console.error('Erro ao buscar NCM:', error)
    return lookupNCMLocal(k)
  }
}

// Busca com sugestões (para autocomplete)
export async function searchNCM(query?: string): Promise<NCMInfo[]> {
  if (!query || query.length < 3) return []
  
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  
  if (!url || !key) {
    // Fallback para busca local
    const q = query.toLowerCase()
    return Object.entries(MAP)
      .filter(([ncm, info]) => 
        ncm.includes(q) || info.descricao.toLowerCase().includes(q)
      )
      .map(([, info]) => info)
      .slice(0, 10)
  }
  
  try {
    const s = createClient(url, key)
    const { data, error } = await s
      .from('ref_ncm')
      .select('*')
      .or(`ncm.ilike.%${query}%,descricao.ilike.%${query}%`)
      .limit(10)
    
    if (error || !data) return []
    
    return data.map(item => ({
      descricao: item.descricao,
      ii: Number(item.ii) || 0,
      ipi: Number(item.ipi) || 0,
      pis: Number(item.pis) || 0,
      cofins: Number(item.cofins) || 0
    }))
  } catch (error) {
    console.error('Erro ao buscar NCM:', error)
    return []
  }
}
