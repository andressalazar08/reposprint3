import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from '@/components/Providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'FleetGuard360 - Sistema de Gestión de Flotas',
  description: 'Sistema integral para la gestión y monitoreo de flotas vehiculares',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-gray-950 text-gray-100`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}