
import SimulacaoDetalhe from './SimulacaoDetalhe'

export async function generateStaticParams() {
  return [
    { id: '1' },
    { id: '2' },
    { id: '3' },
    { id: '1234' }
  ]
}

export default function SimulacaoPage({ params }: { params: { id: string } }) {
  return <SimulacaoDetalhe simulacaoId={params.id} />
}
