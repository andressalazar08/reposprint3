'use client';

import { AuthProvider } from '@/lib/auth/context';
import { VehicleProvider } from '@/lib/contexts/VehicleContext';
import { Toaster } from '@/components/ui/sonner';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <VehicleProvider>
        {children}
        <Toaster 
          theme="dark" 
          className="toaster group"
          toastOptions={{
            classNames: {
              toast: "group toast group-[.toaster]:bg-gray-900 group-[.toaster]:text-gray-100 group-[.toaster]:border-gray-800 group-[.toaster]:shadow-lg",
              description: "group-[.toast]:text-gray-400",
              actionButton: "group-[.toast]:bg-blue-600 group-[.toast]:text-white",
              cancelButton: "group-[.toast]:bg-gray-600 group-[.toast]:text-gray-100",
            },
          }}
        />
      </VehicleProvider>
    </AuthProvider>
  );
}
