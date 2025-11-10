'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import CalculadoraComponent from './CalculadoraComponent';

interface PublicCalculatorWrapperProps {
  isAuthenticated: boolean;
}

export default function PublicCalculatorWrapper({ isAuthenticated }: PublicCalculatorWrapperProps) {
  const [showResults, setShowResults] = useState(false);
  const [calculationData, setCalculationData] = useState(null);
  const router = useRouter();

  const handleCalculationComplete = (results: any, formData: any) => {
    if (!isAuthenticated) {
      // Salvar dados da simulação temporariamente
      setCalculationData({ results, formData });
      setShowResults(true);
      return;
    }
    
    // Se autenticado, mostrar resultados normalmente
    // A lógica normal do componente já cuida disso
  };

  const handleSignup = () => {
    // Salvar dados no localStorage para recuperar após cadastro
    if (calculationData) {
      localStorage.setItem('pendingCalculation', JSON.stringify(calculationData));
    }
    router.push('/auth/signup?redirect=/calculadora-viabilidade');
  };

  const handleLogin = () => {
    // Salvar dados no localStorage para recuperar após login
    if (calculationData) {
      localStorage.setItem('pendingCalculation', JSON.stringify(calculationData));
    }
    router.push('/auth/login?redirect=/calculadora-viabilidade');
  };

  if (!isAuthenticated && showResults) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="text-center p-8">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="ri-calculator-line text-3xl text-blue-600"></i>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Simulação Concluída!
          </h2>
          
          <p className="text-lg text-gray-600 mb-6">
            Sua análise de viabilidade foi calculada com sucesso. 
            Para visualizar os resultados detalhados, você precisa criar uma conta gratuita.
          </p>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center space-x-2 text-green-800">
              <i className="ri-check-circle-line text-xl"></i>
              <span className="font-medium">Cálculo realizado com sucesso</span>
            </div>
            <p className="text-sm text-green-700 mt-2">
              Todos os impostos, custos e margem foram calculados conforme os dados informados
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={handleSignup}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg whitespace-nowrap"
              >
                <i className="ri-user-add-line mr-2"></i>
                Criar Conta Gratuita
              </Button>
              
              <Button 
                onClick={handleLogin}
                variant="outline"
                className="border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-3 text-lg whitespace-nowrap"
              >
                <i className="ri-login-box-line mr-2"></i>
                Já Tenho Conta
              </Button>
            </div>

            <div className="text-sm text-gray-500">
              <p>✓ Conta 100% gratuita</p>
              <p>✓ Acesso completo aos resultados</p>
              <p>✓ Histórico de simulações</p>
              <p>✓ Exportação em PDF</p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <Button 
              variant="outline" 
              onClick={() => {
                setShowResults(false);
                setCalculationData(null);
              }}
              className="whitespace-nowrap"
            >
              <i className="ri-arrow-left-line mr-2"></i>
              Fazer Nova Simulação
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <CalculadoraComponent 
      onCalculationComplete={handleCalculationComplete}
      isPublicAccess={!isAuthenticated}
    />
  );
}