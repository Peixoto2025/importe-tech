'use client';

import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface IngestionStatus {
  fonte: string;
  status: 'idle' | 'running' | 'success' | 'error';
  ultimaAtualizacao?: string;
  registrosProcessados?: number;
  mensagem?: string;
}

export default function OfficialDataIngestion() {
  const [ingestionStatus, setIngestionStatus] = useState<IngestionStatus[]>([
    { fonte: 'ComexStat (MDIC)', status: 'idle' },
    { fonte: 'DI Agregada (RFB)', status: 'idle' },
    { fonte: 'PTAX (BCB)', status: 'idle' },
    { fonte: 'Balança Comercial', status: 'idle' }
  ]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString('pt-BR');
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev.slice(0, 49)]);
  };

  const updateStatus = (fonte: string, status: IngestionStatus['status'], data?: Partial<IngestionStatus>) => {
    setIngestionStatus(prev => prev.map(item => 
      item.fonte === fonte 
        ? { ...item, status, ...data }
        : item
    ));
  };

  const ingestComexStatData = async () => {
    updateStatus('ComexStat (MDIC)', 'running');
    addLog('Iniciando ingestão de dados do ComexStat...');

    try {
      const response = await fetch('/functions/v1/comex-data-ingestion?action=ingest_comexstat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          periodo_inicio: '2024-01',
          periodo_fim: '2024-11'
        })
      });

      const result = await response.json();

      if (result.success) {
        updateStatus('ComexStat (MDIC)', 'success', {
          ultimaAtualizacao: new Date().toISOString(),
          registrosProcessados: result.records_processed,
          mensagem: result.message
        });
        addLog(`✅ ComexStat: ${result.records_processed} registros processados`);
      } else {
        throw new Error(result.error || 'Erro desconhecido');
      }
    } catch (error) {
      updateStatus('ComexStat (MDIC)', 'error', {
        mensagem: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      });
      addLog(`❌ ComexStat: Falha na ingestão - ${error}`);
    }
  };

  const ingestDIData = async () => {
    updateStatus('DI Agregada (RFB)', 'running');
    addLog('Iniciando ingestão de dados de DI da Receita Federal...');

    try {
      const response = await fetch('/functions/v1/comex-data-ingestion?action=ingest_di_data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
        }
      });

      const result = await response.json();

      if (result.success) {
        updateStatus('DI Agregada (RFB)', 'success', {
          ultimaAtualizacao: new Date().toISOString(),
          registrosProcessados: result.records_processed,
          mensagem: result.message
        });
        addLog(`✅ DI Agregada: ${result.records_processed} registros processados`);
      } else {
        throw new Error(result.error || 'Erro desconhecido');
      }
    } catch (error) {
      updateStatus('DI Agregada (RFB)', 'error', {
        mensagem: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      });
      addLog(`❌ DI Agregada: Falha na ingestão - ${error}`);
    }
  };

  const ingestPTAXData = async () => {
    updateStatus('PTAX (BCB)', 'running');
    addLog('Iniciando ingestão de dados PTAX do Banco Central...');

    try {
      const response = await fetch('/functions/v1/comex-data-ingestion?action=ingest_ptax', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
        }
      });

      const result = await response.json();

      if (result.success) {
        updateStatus('PTAX (BCB)', 'success', {
          ultimaAtualizacao: new Date().toISOString(),
          registrosProcessados: result.records_processed,
          mensagem: result.message
        });
        addLog(`✅ PTAX: ${result.records_processed} cotações processadas`);
      } else {
        throw new Error(result.error || 'Erro desconhecido');
      }
    } catch (error) {
      updateStatus('PTAX (BCB)', 'error', {
        mensagem: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      });
      addLog(`❌ PTAX: Falha na ingestão - ${error}`);
    }
  };

  const runFullIngestion = async () => {
    setIsProcessing(true);
    addLog('🚀 Iniciando ingestão completa de dados oficiais...');

    try {
      await ingestComexStatData();
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await ingestDIData();
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await ingestPTAXData();
      
      addLog('✅ Ingestão completa finalizada com sucesso!');
    } catch (error) {
      addLog(`❌ Erro na ingestão completa: ${error}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusIcon = (status: IngestionStatus['status']) => {
    switch (status) {
      case 'idle': return 'ri-timer-line';
      case 'running': return 'ri-loader-4-line animate-spin';
      case 'success': return 'ri-check-line';
      case 'error': return 'ri-error-warning-line';
      default: return 'ri-question-line';
    }
  };

  const getStatusColor = (status: IngestionStatus['status']) => {
    switch (status) {
      case 'idle': return 'text-gray-500';
      case 'running': return 'text-blue-500';
      case 'success': return 'text-green-500';
      case 'error': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Ingestão de Dados Oficiais</h3>
              <p className="text-sm text-gray-600">
                Conecte-se às fontes governamentais para obter dados atualizados de comércio exterior
              </p>
            </div>
            <Button 
              onClick={runFullIngestion}
              disabled={isProcessing}
              className="whitespace-nowrap"
            >
              {isProcessing ? (
                <>
                  <i className="ri-loader-4-line animate-spin mr-2"></i>
                  Processando...
                </>
              ) : (
                <>
                  <i className="ri-download-cloud-line mr-2"></i>
                  Executar Ingestão Completa
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ingestionStatus.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">{item.fonte}</h4>
                  <div className={`flex items-center ${getStatusColor(item.status)}`}>
                    <i className={`${getStatusIcon(item.status)} mr-2`}></i>
                    <span className="text-sm capitalize">
                      {item.status === 'idle' ? 'Aguardando' : 
                       item.status === 'running' ? 'Executando' :
                       item.status === 'success' ? 'Concluído' : 'Erro'}
                    </span>
                  </div>
                </div>

                {item.ultimaAtualizacao && (
                  <p className="text-xs text-gray-500 mb-2">
                    Última atualização: {new Date(item.ultimaAtualizacao).toLocaleString('pt-BR')}
                  </p>
                )}

                {item.registrosProcessados && (
                  <p className="text-xs text-blue-600 mb-2">
                    {item.registrosProcessados} registros processados
                  </p>
                )}

                {item.mensagem && (
                  <p className={`text-xs ${item.status === 'error' ? 'text-red-600' : 'text-green-600'}`}>
                    {item.mensagem}
                  </p>
                )}

                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center text-xs text-gray-500">
                    <i className="ri-database-2-line mr-2"></i>
                    <span>
                      {item.fonte === 'ComexStat (MDIC)' && 'CSV de dados brutos de importação/exportação'}
                      {item.fonte === 'DI Agregada (RFB)' && 'Estatísticas de declarações de importação'}
                      {item.fonte === 'PTAX (BCB)' && 'Cotações oficiais de câmbio'}
                      {item.fonte === 'Balança Comercial' && 'Dados consolidados mensais'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card title="Log de Processamento">
        <div className="max-h-80 overflow-y-auto">
          {logs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <i className="ri-file-list-3-line text-2xl mb-2 block"></i>
              <p>Nenhum log disponível</p>
              <p className="text-xs">Execute uma ingestão para ver os logs aqui</p>
            </div>
          ) : (
            <div className="space-y-1">
              {logs.map((log, index) => (
                <div key={index} className="font-mono text-sm p-2 bg-gray-50 rounded border-l-2 border-gray-300">
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      <Card title="Fontes de Dados Oficiais">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
              <h4 className="font-medium text-blue-900 mb-2 flex items-center">
                <i className="ri-government-line mr-2"></i>
                ComexStat (MDIC)
              </h4>
              <p className="text-sm text-blue-700 mb-2">
                Base de dados bruta de comércio exterior brasileiro
              </p>
              <a 
                href="https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/estatisticas/base-de-dados-bruta"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline flex items-center"
              >
                <i className="ri-external-link-line mr-1"></i>
                Acessar fonte oficial
              </a>
            </div>

            <div className="border border-green-200 rounded-lg p-4 bg-green-50">
              <h4 className="font-medium text-green-900 mb-2 flex items-center">
                <i className="ri-bank-line mr-2"></i>
                Receita Federal (dados.gov.br)
              </h4>
              <p className="text-sm text-green-700 mb-2">
                Estatísticas de declarações de importação agregadas
              </p>
              <a 
                href="https://dados.gov.br/dados/conjuntos-dados/estatisticas-de-declaracoes-de-importacao"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-green-600 hover:underline flex items-center"
              >
                <i className="ri-external-link-line mr-1"></i>
                Acessar fonte oficial
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border border-purple-200 rounded-lg p-4 bg-purple-50">
              <h4 className="font-medium text-purple-900 mb-2 flex items-center">
                <i className="ri-exchange-dollar-line mr-2"></i>
                PTAX (Banco Central)
              </h4>
              <p className="text-sm text-purple-700 mb-2">
                Cotações oficiais de câmbio para importação
              </p>
              <a 
                href="https://dadosabertos.bcb.gov.br/dataset/dolar-americano-usd-todos-os-boletins-diarios"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-purple-600 hover:underline flex items-center"
              >
                <i className="ri-external-link-line mr-1"></i>
                Acessar fonte oficial
              </a>
            </div>

            <div className="border border-orange-200 rounded-lg p-4 bg-orange-50">
              <h4 className="font-medium text-orange-900 mb-2 flex items-center">
                <i className="ri-bar-chart-line mr-2"></i>
                Balança Comercial
              </h4>
              <p className="text-sm text-orange-700 mb-2">
                Dados consolidados mensais do Ministério da Economia
              </p>
              <a 
                href="https://balanca.economia.gov.br/balanca/publicacoes_dados_consolidados/pg.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-orange-600 hover:underline flex items-center"
              >
                <i className="ri-external-link-line mr-1"></i>
                Acessar fonte oficial
              </a>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}