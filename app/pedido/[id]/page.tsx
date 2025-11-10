
import { Suspense } from 'react';
import PedidoPageContent from './PedidoPageContent';

export async function generateStaticParams() {
  return [
    { id: '1' },
    { id: '2' },
    { id: '3' },
    { id: '4' },
    { id: '5' },
    { id: '1234' },
    { id: 'SOL-2024-001' },
    { id: 'SOL-2024-002' },
    { id: 'SOL-2024-003' },
    { id: 'SOL-2024-004' },
    { id: 'SOL-2024-005' }
  ];
}

export default function PedidoPage({ params }: { params: { id: string } }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    }>
      <PedidoPageContent params={params} />
    </Suspense>
  );
}
