'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { Button } from '@/components/ui/Button';

interface NavLink {
  href: string;
  label: string;
}

const primaryLinks: NavLink[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/todos/new', label: 'New Todo' },
  { href: '/profile', label: 'Profile' }
];

export function Navigation() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="border-b border-border bg-white">
      <nav className="container mx-auto flex items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-foreground">
          Todo Dashboard
        </Link>

        <button
          className="md:hidden inline-flex items-center justify-center rounded-md border border-border p-2"
          aria-label="Toggle navigation"
          onClick={() => setOpen(prev => !prev)}
        >
          <span className="block h-0.5 w-5 bg-foreground" />
          <span className="mt-1 block h-0.5 w-5 bg-foreground" />
          <span className="mt-1 block h-0.5 w-5 bg-foreground" />
        </button>

        <div className="hidden items-center gap-6 md:flex">
          {isAuthenticated && (
            <div className="flex items-center gap-4">
              {primaryLinks.map(link => (
                <Link key={link.href} href={link.href} className="text-sm font-medium text-foreground hover:text-primary">
                  {link.label}
                </Link>
              ))}
            </div>
          )}
          {!isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm font-medium text-foreground hover:text-primary">
                Login
              </Link>
              <Button asChild size="sm">
                <Link href="/register">Sign up</Link>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-sm text-secondary">{user?.name}</span>
              <Button size="sm" variant="outline" onClick={logout}>
                Logout
              </Button>
            </div>
          )}
        </div>
      </nav>

      {open && (
        <div className="border-t border-border bg-white md:hidden">
          <div className="container mx-auto flex flex-col gap-3 px-4 py-4">
            {isAuthenticated && primaryLinks.map(link => (
              <Link key={link.href} href={link.href} className="text-sm font-medium text-foreground hover:text-primary" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
            {!isAuthenticated ? (
              <div className="flex flex-col gap-2">
                <Link href="/login" className="text-sm font-medium text-foreground hover:text-primary" onClick={() => setOpen(false)}>
                  Login
                </Link>
                <Button asChild size="sm" fullWidth>
                  <Link href="/register" onClick={() => setOpen(false)}>
                    Sign up
                  </Link>
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="outline" onClick={() => { logout(); setOpen(false); }}>
                Logout
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navigation;
