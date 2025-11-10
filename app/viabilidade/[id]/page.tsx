
import ViabilidadeDetalhe from './ViabilidadeDetalhe';

export async function generateStaticParams() {
  return [
    { id: 'VIA-001' },
    { id: 'VIA-002' },
    { id: 'VIA-003' },
    { id: '1234' }
  ];
}

export default function ViabilidadeDetalhePage({ params }: { params: { id: string } }) {
  return <ViabilidadeDetalhe viabilidadeId={params.id} />;
}
