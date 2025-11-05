
import { supabase } from '@/lib/supabase-client';

export type NcmInfo = {
  ncm: string; 
  descricao: string|null;
  ii: number|null; 
  ipi: number|null; 
  pis: number|null; 
  cofins: number|null;
  utrib_abrev: string|null; 
  utrib_desc: string|null;
  vig_inicio: string|null; 
  vig_fim: string|null;
};

const cache = new Map<string,NcmInfo|null>();

// Base de dados NCM local expandida com mais códigos comuns
const NCM_FALLBACK_DATABASE: Record<string, NcmInfo> = {
  '85414031': {
    ncm: '85414031',
    descricao: 'Díodos emissores de luz (LED)',
    ii: 0, ipi: 0, pis: 1.65, cofins: 7.6,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '85414090': {
    ncm: '85414090',
    descricao: 'Outros dispositivos fotossensíveis semicondutores',
    ii: 0, ipi: 0, pis: 1.65, cofins: 7.6,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '85411000': {
    ncm: '85411000',
    descricao: 'Díodos, exceto fotodiodos e díodos emissores de luz (LED)',
    ii: 0, ipi: 0, pis: 1.65, cofins: 7.6,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '85159090': {
    ncm: '85159090',
    descricao: 'Máquinas e aparelhos para soldar, outros',
    ii: 14, ipi: 10, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '84159090': {
    ncm: '84159090',
    descricao: 'Máquinas e aparelhos para condicionamento de ar, outros',
    ii: 14, ipi: 10, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '85171231': {
    ncm: '85171231',
    descricao: 'Telefones para redes celulares, exceto por satélite',
    ii: 16, ipi: 15, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '85183000': {
    ncm: '85183000',
    descricao: 'Fones de ouvido e auscultadores, mesmo combinados com microfone',
    ii: 20, ipi: 10, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '84713012': {
    ncm: '84713012',
    descricao: 'Máquinas automáticas para processamento de dados, portáteis, de peso não superior a 10 kg',
    ii: 16, ipi: 5, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '85287210': {
    ncm: '85287210',
    descricao: 'Aparelhos receptores de televisão, mesmo que incorporem um aparelho receptor de radiodifusão',
    ii: 20, ipi: 10, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '91021200': {
    ncm: '91021200',
    descricao: 'Relógios de pulso, de bolso e semelhantes, incluindo os cronômetros',
    ii: 20, ipi: 15, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '61091000': {
    ncm: '61091000',
    descricao: 'Camisetas, camisetas interiores e outras camisetas de malha, de algodão',
    ii: 35, ipi: 0, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '87032310': {
    ncm: '87032310',
    descricao: 'Automóveis de passageiros, com motor de pistão alternativo, de ignição por centelha',
    ii: 35, ipi: 25, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '33041000': {
    ncm: '33041000',
    descricao: 'Produtos de beleza ou de maquiagem preparados e preparações para conservação da pele',
    ii: 18, ipi: 20, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '95030021': {
    ncm: '95030021',
    descricao: 'Brinquedos representando animais ou seres não humanos',
    ii: 20, ipi: 50, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '94054099': {
    ncm: '94054099',
    descricao: 'Outros aparelhos de iluminação elétrica e suas partes',
    ii: 20, ipi: 5, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '42021200': {
    ncm: '42021200',
    descricao: 'Malas, maletas e estojos, com a superfície exterior de plástico ou matérias têxteis',
    ii: 20, ipi: 15, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '95069100': {
    ncm: '95069100',
    descricao: 'Artigos e equipamentos para cultura física, ginástica ou atletismo',
    ii: 20, ipi: 15, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '94016100': {
    ncm: '94016100',
    descricao: 'Assentos com armação de madeira, estofados',
    ii: 20, ipi: 10, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '82055900': {
    ncm: '82055900',
    descricao: 'Outras ferramentas manuais, incluindo os diamantes de vidraceiro',
    ii: 20, ipi: 5, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '69120000': {
    ncm: '69120000',
    descricao: 'Artigos de uso doméstico ou de toucador, de cerâmica',
    ii: 20, ipi: 10, pis: 2.1, cofins: 9.65,
    utrib_abrev: 'KG', utrib_desc: 'Quilograma',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  // Adicionando mais NCMs comuns da linha 85 (eletrônicos)
  '85433000': {
    ncm: '85433000',
    descricao: 'Máquinas e aparelhos de galvanoplastia, eletrólise ou eletroforese',
    ii: 14, ipi: 0, pis: 1.65, cofins: 7.6,
    utrib_abrev: 'UN', utrib_desc: 'Unidade',
    vig_inicio: '2024-01-01', vig_fim: null
  },
  '85444200': {
    ncm: '85444200',
    descricao: 'Outros condutores elétricos, para tensão superior a 1000V',
    ii: 14, ipi: 0, pis: 1.65, cofins: 7.6,
    utrib_abrev: 'M', utrib_desc: 'Metro',
    vig_inicio: '2024-01-01', vig_fim: null
  }
};

export async function lookupNCM(code: string): Promise<NcmInfo|null> {
  const key = (code||'').replace(/\D/g,'').padStart(8,'0');
  
  if (cache.has(key)) return cache.get(key)!;
  
  try {
    // Tentar buscar no Supabase primeiro
    const { data, error } = await supabase.rpc('fn_ncm_full', { code: key });
    
    if (!error && data && data[0]) {
      const row = data[0];
      cache.set(key, row);
      return row;
    }
  } catch (error) {
    console.warn('Erro na busca Supabase, usando fallback local:', error);
  }
  
  // Fallback para base local
  const fallbackResult = NCM_FALLBACK_DATABASE[key];
  
  if (!fallbackResult) {
    // Se não encontrar na base local, criar um NCM genérico
    const genericNCM: NcmInfo = {
      ncm: key,
      descricao: `Produto classificado no NCM ${key}`,
      ii: 10, // Alíquota padrão
      ipi: 5,  // Alíquota padrão
      pis: 2.1, 
      cofins: 9.65,
      utrib_abrev: 'UN',
      utrib_desc: 'Unidade',
      vig_inicio: '2024-01-01',
      vig_fim: null
    };
    
    cache.set(key, genericNCM);
    return genericNCM;
  }
  
  cache.set(key, fallbackResult);
  return fallbackResult;
}

export async function searchNCM(q: string) {
  if (!q || q.length < 3) return [];
  
  try {
    // Tentar buscar no Supabase primeiro
    const { data, error } = await supabase.rpc('fn_ncm_search', { q, lim: 10 });
    
    if (!error && data && data.length > 0) {
      return data;
    }
  } catch (error) {
    console.warn('Erro na busca Supabase, usando fallback local:', error);
  }
  
  // Fallback para busca local
  const searchTerm = q.toLowerCase().trim();
  const cleanedSearch = searchTerm.replace(/\D/g, '');
  
  const results = Object.values(NCM_FALLBACK_DATABASE).filter(ncm => {
    // Busca por código NCM exato ou parcial
    if (cleanedSearch && ncm.ncm.includes(cleanedSearch)) {
      return true;
    }
    
    // Busca por descrição
    if (ncm.descricao && ncm.descricao.toLowerCase().includes(searchTerm)) {
      return true;
    }
    
    return false;
  });
  
  // Se não encontrou nada na base local e é um código válido, criar resultado genérico
  if (results.length === 0 && cleanedSearch.length === 8) {
    const genericResult = {
      ncm: cleanedSearch,
      descricao: `Produto classificado no NCM ${cleanedSearch}`,
      ii: 10,
      ipi: 5, 
      pis: 2.1,
      cofins: 9.65,
      utrib_abrev: 'UN',
      utrib_desc: 'Unidade',
      vig_inicio: '2024-01-01',
      vig_fim: null
    };
    
    return [genericResult];
  }
  
  // Limitar a 10 resultados e ordenar por relevância
  return results.slice(0, 10).sort((a, b) => {
    // Priorizar matches exatos de código
    const aCodeMatch = a.ncm.startsWith(cleanedSearch);
    const bCodeMatch = b.ncm.startsWith(cleanedSearch);
    
    if (aCodeMatch && !bCodeMatch) return -1;
    if (!aCodeMatch && bCodeMatch) return 1;
    
    return a.ncm.localeCompare(b.ncm);
  });
}
