
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../../components/Header';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';

interface ViabilidadeDetalheProps {
  viabilidadeId: string;
}

export default function ViabilidadeDetalhe({ viabilidadeId }: ViabilidadeDetalheProps) {
  const [loading, setLoading] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);
  const router = useRouter();
  
  const user = {
    name: 'João Silva',
    plan: 'Prata',
    type: 'client' as const
  };

  const viabilidadeData = {
    id: viabilidadeId,
    product: 'Smartphones Android',
    status: 'Viável',
    createdAt: '2024-01-15',
    ncm: '8517.12.31',
    quantity: '1000',
    unitPrice: 'USD 45.00',
    totalPrice: 'USD 45.000',
    estimatedTaxes: 'R$ 28.500',
    totalCostBRL: 'R$ 292.250',
    profitMargin: '15%',
    finalPrice: 'R$ 336.087',
    deliveryTime: '45-60 dias',
    supplier: 'TechWorld Electronics Co.',
    supplierLocation: 'Shenzhen, China',
    incoterm: 'FOB',
    paymentTerms: '30% antecipado, 70% contra BL',
    minimumOrder: '500 unidades',
    observations: 'Produto em conformidade com Anatel. Fornecedor com certificação ISO 9001.',
    breakdown: {
      productCost: 'USD 45.000',
      internationalFreight: 'USD 3.500',
      insurance: 'USD 450',
      importTaxes: 'R$ 28.500',
      nationalFreight: 'R$ 2.800',
      documentation: 'R$ 1.200',
      margin: 'R$ 43.837'
    }
  };

  const handleAcceptViability = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const companyData = {
        companyName: 'Tech Imports Ltda',
        cnpj: '12.345.678/0001-90',
        cep: '01310-100'
      };
      
      const queryParams = new URLSearchParams({
        from: 'viabilidade',
        viabilidadeId: viabilidadeData.id,
        companyName: companyData.companyName,
        cnpj: companyData.cnpj,
        cep: companyData.cep
      });
      
      router.push(`/onboarding-cambio?${queryParams.toString()}`);
    } catch (error) {
      console.error('Erro ao aceitar viabilidade:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setLoadingPDF(true);
    try {
      // Dados mock para demonstração - em produção, estes viriam da simulação real
      const mockInput = {
        ncm: viabilidadeData.ncm,
        descricao: viabilidadeData.product,
        precoUnitUsd: 45.00,
        quantidade: 1000,
        pesoTotalKg: 2000,
        volumeTotalCbm: 15,
        modoFrete: 'valor' as const,
        freteUsd: 3500,
        tipoSeguro: 'valor' as const,
        seguroValorUsd: 450,
        incluirAfrmm: true,
        afrmmDestino: false,
        ptaxAtual: 5.85,
        usarOverrideCambio: false,
        thcOrigemUsd: 150,
        pickupUsd: 50,
        docFeeUsd: 75,
        outrasOrigemUsd: 25,
        desembaracoBrl: 2500,
        siscomexBrl: 115,
        capataziaThcBrl: 300,
        armanazemBrl: 150,
        scannerBrl: 200,
        entregaLocalBrl: 400,
        outrasTaxasBrl: 200,
        ufDesembaraco: 'SP',
        aliqII: 16,
        aliqIPI: 15,
        aliqPIS: 1.65,
        aliqCOFINS: 7.6,
        aliqICMS: 18,
        incluirFecp: false,
        aliqFECP: 0,
        incluirIof: true,
        aliqIOF: 0.38,
        regime: 'real' as const,
        creditoPisCofins: true,
        creditoICMS: true,
        creditoIPI: false,
        margemDesejada: 15
      };

      const response = await fetch('/api/pdf/viabilidade-storage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: mockInput,
          clientName: user.name,
          simulationId: viabilidadeData.id,
          saveToStorage: true
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao gerar PDF');
      }

      const result = await response.json();
      
      if (result.success && result.file?.url) {
        // Abrir PDF em nova aba
        window.open(result.file.url, '_blank');
      } else {
        throw new Error('PDF não foi gerado corretamente');
      }

    } catch (error) {
      console.error('Erro ao baixar PDF:', error);
      alert('Erro ao gerar PDF. Tente novamente.');
    } finally {
      setLoadingPDF(false);
    }
  };

  const handleReject = () => {
    alert('Viabilidade rejeitada. Nossa equipe entrará em contato para discutir alternativas.');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Análise de Viabilidade {viabilidadeData.id}
              </h1>
              <p className="text-gray-600">{viabilidadeData.product}</p>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 text-sm rounded-full ${
                viabilidadeData.status === 'Viável' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {viabilidadeData.status}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card title="Resumo da Operação">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">NCM</label>
                  <p className="text-lg font-semibold">{viabilidadeData.ncm}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Quantidade</label>
                  <p className="text-lg font-semibold">{viabilidadeData.quantity} unidades</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Preço Unitário</label>
                  <p className="text-lg font-semibold">{viabilidadeData.unitPrice}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Total FOB</label>
                  <p className="text-lg font-semibold text-blue-600">{viabilidadeData.totalPrice}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Impostos Estimados</label>
                  <p className="text-lg font-semibold text-orange-600">{viabilidadeData.estimatedTaxes}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Preço Final</label>
                  <p className="text-lg font-semibold text-green-600">{viabilidadeData.finalPrice}</p>
                </div>
              </div>
            </Card>

            <Card title="Detalhamento de Custos">
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">Custo do Produto (FOB)</span>
                  <span className="font-semibold">{viabilidadeData.breakdown.productCost}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">Frete Internacional</span>
                  <span className="font-semibold">{viabilidadeData.breakdown.internationalFreight}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">Seguro</span>
                  <span className="font-semibold">{viabilidadeData.breakdown.insurance}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">Impostos de Importação</span>
                  <span className="font-semibold">{viabilidadeData.breakdown.importTaxes}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">Frete Nacional</span>
                  <span className="font-semibold">{viabilidadeData.breakdown.nationalFreight}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">Documentação e Despachante</span>
                  <span className="font-semibold">{viabilidadeData.breakdown.documentation}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">Margem ({viabilidadeData.profitMargin})</span>
                  <span className="font-semibold">{viabilidadeData.breakdown.margin}</span>
                </div>
                <div className="flex justify-between items-center py-3 bg-green-50 rounded-lg px-4">
                  <span className="font-semibold text-green-900">Total Final</span>
                  <span className="font-bold text-green-900 text-lg">{viabilidadeData.finalPrice}</span>
                </div>
              </div>
            </Card>

            <Card title="Informações do Fornecedor">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Fornecedor</label>
                  <p className="text-lg">{viabilidadeData.supplier}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Localização</label>
                  <p className="text-lg">{viabilidadeData.supplierLocation}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Incoterm</label>
                  <p className="text-lg">{viabilidadeData.incoterm}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Condições de Pagamento</label>
                  <p className="text-lg">{viabilidadeData.paymentTerms}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Pedido Mínimo</label>
                  <p className="text-lg">{viabilidadeData.minimumOrder}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Prazo de Entrega</label>
                  <p className="text-lg">{viabilidadeData.deliveryTime}</p>
                </div>
              </div>
              
              <div className="mt-6">
                <label className="text-sm font-medium text-gray-500">Observações</label>
                <p className="text-gray-900 mt-1">{viabilidadeData.observations}</p>
              </div>
            </Card>
          </div>

          <div>
            <Card title="Ações">
              <div className="space-y-4">
                <Button 
                  className="w-full whitespace-nowrap" 
                  onClick={handleAcceptViability}
                  loading={loading}
                >
                  <i className="ri-check-line w-4 h-4 mr-2 flex items-center justify-center"></i>
                  Aceitar Viabilidade
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full whitespace-nowrap"
                  onClick={handleReject}
                >
                  <i className="ri-close-line w-4 h-4 mr-2 flex items-center justify-center"></i>
                  Solicitar Ajustes
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full whitespace-nowrap"
                  onClick={handleDownloadPDF}
                  loading={loadingPDF}
                >
                  <i className="ri-file-pdf-line w-4 h-4 mr-2 flex items-center justify-center"></i>
                  Baixar Relatório PDF
                </Button>
                
                <Button variant="outline" className="w-full whitespace-nowrap">
                  <i className="ri-share-line w-4 h-4 mr-2 flex items-center justify-center"></i>
                  Compartilhar
                </Button>
              </div>
            </Card>

            <Card title="Próximos Passos" className="mt-6">
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-blue-600">1</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Aceitar Viabilidade</p>
                    <p className="text-gray-600">Confirme se os valores estão adequados</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-gray-600">2</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Onboarding Câmbio</p>
                    <p className="text-gray-600">Complete o cadastro para operações de câmbio</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-gray-600">3</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Aprovação e Contrato</p>
                    <p className="text-gray-600">Análise documental e assinatura</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-gray-600">4</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Início da Operação</p>
                    <p className="text-gray-600">Pagamento e processamento do pedido</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
