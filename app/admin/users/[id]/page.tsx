
import UserProfileContent from './UserProfileContent';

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

export default function UserProfilePage({ params }: { params: { id: string } }) {
  return <UserProfileContent userId={params.id} />;
}
