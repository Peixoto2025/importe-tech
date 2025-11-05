
'use client';

import { useSearchParams } from 'next/navigation';
import PedidoDetalhe from './PedidoDetalhe';
import PublicView from './PublicView';

export default function PedidoPageContent({ params }: { params: { id: string } }) {
  const searchParams = useSearchParams();
  const isPublic = searchParams.get('public') === 'true';

  if (isPublic) {
    return <PublicView pedidoId={params.id} />;
  }

  return <PedidoDetalhe pedidoId={params.id} />;
}
