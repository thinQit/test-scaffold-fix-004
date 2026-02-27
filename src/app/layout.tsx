import './globals.css';
import type { Metadata } from 'next';
import { Navigation } from '@/components/layout/Navigation';
import { Toaster } from '@/components/ui/Toaster';
import { AuthProvider } from '@/providers/AuthProvider';
import { ToastProvider } from '@/providers/ToastProvider';

export const metadata: Metadata = {
  title: 'Todo Dashboard',
  description: 'A simple todo list web application with authentication and task management.'
};

export function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground">
        <ToastProvider>
          <AuthProvider>
            <Navigation />
            <main className="container mx-auto px-4 py-6">{children}</main>
            <Toaster />
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}

export default RootLayout;
