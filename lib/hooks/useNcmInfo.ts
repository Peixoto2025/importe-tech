
'use client'
import { useEffect, useState } from 'react'

// Tipo com fallbacks para evitar quebras
type NcmInfo = { 
  ii: number; 
  ipi: number; 
  pis: number; 
  cofins: number; 
  descricao?: string 
};

export function useNcmInfo(ncm: string) {
  const [data, setData] = useState<NcmInfo | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ncm || ncm.length < 8) {
      setData(null);
      return;
    }

    setLoading(true);
    
    fetch(`/api/ncm/${ncm}`)
      .then(res => res.json())
      .then(result => {
        // Sempre retorna dados com fallback para 0
        const ncmData: NcmInfo = {
          ii: result.ii ?? 0,
          ipi: result.ipi ?? 0, 
          pis: result.pis ?? 0,
          cofins: result.cofins ?? 0,
          descricao: result.descricao
        };
        setData(ncmData);
      })
      .catch(error => {
        console.warn('Erro ao buscar NCM, usando valores padrão:', error);
        // Em caso de erro, usa valores zerados para não quebrar o fluxo
        setData({
          ii: 0,
          ipi: 0,
          pis: 0,
          cofins: 0,
          descricao: undefined
        });
      })
      .finally(() => setLoading(false));
  }, [ncm]);

  return { data, loading };
}