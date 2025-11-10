
import ClientDetailContent from './ClientDetailContent';

export async function generateStaticParams() {
  return [
    { id: '1' },
    { id: '2' },
    { id: '3' },
    { id: '4' },
    { id: '5' },
    { id: '1234' }
  ];
}

export default function ClientDetailPage({ params }: { params: { id: string } }) {
  return <ClientDetailContent clientId={params.id} />;
}
