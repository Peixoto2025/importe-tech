import { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase-server';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

interface ViabilidadeImportRow {
  ncm?: string;
  descricao?: string;
  valor_produto?: number;
  peso_kg?: number;
  quantidade?: number;
  origem?: string;
  destino?: string;
  regime_tributario?: string;
  modal_transporte?: string;
  observacoes?: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { path, userId } = req.body;
    
    if (!path) {
      return res.status(400).json({ error: 'Caminho do arquivo é obrigatório' });
    }

    // Cria URL assinada temporária para download
    const { data: urlData, error: urlError } = await supabase.storage
      .from('uploads')
      .createSignedUrl(path, 300);
    
    if (urlError) {
      return res.status(400).json({ error: urlError.message });
    }

    // Baixa o arquivo
    const response = await fetch(urlData.signedUrl);
    if (!response.ok) {
      return res.status(400).json({ error: 'Erro ao baixar arquivo' });
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    const fileName = path.split('/').pop() || '';
    const fileExtension = fileName.split('.').pop()?.toLowerCase();

    let parsedData: any[] = [];

    // Parse baseado na extensão do arquivo
    if (fileExtension === 'csv') {
      const csvText = buffer.toString('utf-8');
      const result = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        transform: (value) => value.trim()
      });
      parsedData = result.data;
    } else if (['xlsx', 'xls'].includes(fileExtension || '')) {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      parsedData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
    } else {
      return res.status(400).json({ 
        error: 'Formato de arquivo não suportado. Use CSV, XLS ou XLSX.' 
      });
    }

    if (parsedData.length === 0) {
      return res.status(400).json({ 
        error: 'Nenhum dado encontrado no arquivo' 
      });
    }

    // Mapear e validar dados
    const mappedRows: ViabilidadeImportRow[] = parsedData.map((row: any) => {
      // Mapear colunas comuns (case-insensitive)
      const normalizedRow: any = {};
      Object.keys(row).forEach(key => {
        const normalizedKey = key.toLowerCase()
          .replace(/\s+/g, '_')
          .replace(/[áàâã]/g, 'a')
          .replace(/[éèê]/g, 'e')
          .replace(/[íìî]/g, 'i')
          .replace(/[óòôõ]/g, 'o')
          .replace(/[úùû]/g, 'u')
          .replace(/ç/g, 'c');
        normalizedRow[normalizedKey] = row[key];
      });

      return {
        ncm: normalizedRow.ncm || normalizedRow.codigo_ncm || normalizedRow.ncm_code || '',
        descricao: normalizedRow.descricao || normalizedRow.produto || normalizedRow.description || '',
        valor_produto: parseFloat(normalizedRow.valor || normalizedRow.preco || normalizedRow.price || normalizedRow.valor_produto || '0') || 0,
        peso_kg: parseFloat(normalizedRow.peso || normalizedRow.weight || normalizedRow.peso_kg || '0') || 0,
        quantidade: parseInt(normalizedRow.quantidade || normalizedRow.qtd || normalizedRow.quantity || '1') || 1,
        origem: normalizedRow.origem || normalizedRow.origin || normalizedRow.pais_origem || 'China',
        destino: normalizedRow.destino || normalizedRow.destination || normalizedRow.uf_destino || 'SP',
        regime_tributario: normalizedRow.regime || normalizedRow.regime_tributario || normalizedRow.tax_regime || 'importacao_comum',
        modal_transporte: normalizedRow.modal || normalizedRow.transporte || normalizedRow.modal_transporte || 'maritimo',
        observacoes: normalizedRow.observacoes || normalizedRow.obs || normalizedRow.notes || ''
      };
    });

    // Filtrar linhas válidas (pelo menos NCM ou descrição)
    const validRows = mappedRows.filter(row => 
      (row.ncm && row.ncm.length >= 4) || 
      (row.descricao && row.descricao.length > 3)
    );

    if (validRows.length === 0) {
      return res.status(400).json({ 
        error: 'Nenhuma linha válida encontrada. Verifique se as colunas NCM ou Descrição estão preenchidas.' 
      });
    }

    // Preparar dados para inserção na tabela
    const insertData = validRows.map(row => ({
      ncm: row.ncm || null,
      produto_descricao: row.descricao || null,
      valor_produto_usd: row.valor_produto || 0,
      peso_liquido_kg: row.peso_kg || 0,
      quantidade: row.quantidade || 1,
      pais_origem: row.origem || 'China',
      uf_destino: row.destino || 'SP',
      regime_tributario: row.regime_tributario || 'importacao_comum',
      modal_transporte: row.modal_transporte || 'maritimo',
      observacoes: row.observacoes || null,
      status: 'pendente',
      origem_dados: 'importacao_planilha',
      arquivo_origem: fileName,
      user_id: userId || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));

    // Inserir em lotes para performance
    const batchSize = 100;
    const insertResults = [];
    
    for (let i = 0; i < insertData.length; i += batchSize) {
      const batch = insertData.slice(i, i + batchSize);
      
      const { data, error } = await supabase
        .from('simulacoes_viabilidade')
        .insert(batch)
        .select('id');
      
      if (error) {
        console.error('Erro no lote:', error);
        return res.status(500).json({ 
          error: `Erro ao inserir dados: ${error.message}` 
        });
      }
      
      insertResults.push(...(data || []));
    }

    // Log da importação
    await supabase
      .from('mi_ingest_log')
      .insert({
        source: 'viabilidade_import',
        operation: 'planilha_import',
        records_processed: validRows.length,
        records_success: insertResults.length,
        records_failed: validRows.length - insertResults.length,
        file_path: path,
        user_id: userId,
        metadata: {
          arquivo_original: fileName,
          total_linhas: parsedData.length,
          linhas_validas: validRows.length,
          formato: fileExtension
        }
      });

    return res.status(200).json({
      success: true,
      message: `${insertResults.length} registros importados com sucesso!`,
      stats: {
        total_linhas: parsedData.length,
        linhas_validas: validRows.length,
        registros_inseridos: insertResults.length,
        arquivo: fileName
      },
      simulacoes_ids: insertResults.map(r => r.id)
    });

  } catch (error: any) {
    console.error('Erro na importação:', error);
    return res.status(500).json({ 
      error: 'Erro interno do servidor: ' + error.message 
    });
  }
}