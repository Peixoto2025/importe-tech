
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import ClientLayout from '@/components/ClientLayout';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Portal de apoio do importador',
  description: 'Sistema de importação',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Pacifico&display=swap" rel="stylesheet" />
        <link href="https://cdn.jsdelivr.net/npm/remixicon@3.5.0/fonts/remixicon.css" rel="stylesheet" />
      </head>
      <body className={inter.className}>
        <ClientLayout>
          {children}
        </ClientLayout>
        <script 
          src="https://readdy.ai/api/public/assistant/widget?projectId=proj_2JKL9M8N7P6Q5R4S3T2U1V0W"
          mode="hybrid"
          voice-show-transcript="true"
          theme="light"
          size="compact"
          accent-color="#14B8A6"
          button-base-color="#1F2937"
          button-accent-color="#FFFFFF"
          main-label="Fale Conosco"
          start-button-text="Iniciar"
          end-button-text="Encerrar Chamada"
          defer
        ></script>
      </body>
    </html>
  )
}
