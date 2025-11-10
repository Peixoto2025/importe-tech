
import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import ClientLayout from '@/components/ClientLayout';
import { AuthWrapper } from '@/components/auth/AuthWrapper';
import NotificationSystem from '@/components/notifications/NotificationSystem';
import RealtimeNotifications from '@/components/notifications/RealtimeNotifications';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ImporteTech - Plataforma de Comércio Exterior',
  description: 'Plataforma completa para gestão de importações e exportações',
};

const publicRoutes = [
  '/',
  '/calculadora-viabilidade',
  '/auth/login',
  '/auth/signup',
  '/auth/forgot-password',
  '/contato',
  '/politica-privacidade',
  '/termos-uso',
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link
          href="https://cdn.jsdelivr.net/npm/remixicon@3.5.0/fonts/remixicon.css"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Pacifico&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={inter.className}>
        <ClientLayout publicRoutes={publicRoutes}>
          {children}
        </ClientLayout>
        <RealtimeNotifications />
      </body>
    </html>
  );
}
