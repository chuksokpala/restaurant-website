'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Menu, X, ShoppingCart, User, Sun, Moon, LogOut, UtensilsCrossed,
} from 'lucide-react';
import useAuthStore from '@/store/authStore';
import useCartStore from '@/store/cartStore';
import useThemeStore from '@/store/themeStore';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/reservations', label: 'Reserve' },
  { href: '/about', label: 'About' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const itemCount = useCartStore((s) => s.getItemCount());
  const { theme, toggleTheme } = useThemeStore();

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  return (
    <header className="sticky top-0 z-50 border-b border-dark-100 bg-white/80 backdrop-blur-lg dark:border-dark-800 dark:bg-dark-950/80">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-bold text-dark-900 dark:text-white">
            Savory<span className="text-brand-600">Kitchen</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'text-sm font-medium transition-colors hover:text-brand-600',
                pathname === link.href
                  ? 'text-brand-600'
                  : 'text-dark-600 dark:text-dark-300'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-dark-500 hover:bg-dark-100 dark:hover:bg-dark-800"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <Link href="/cart" className="relative rounded-lg p-2 text-dark-500 hover:bg-dark-100 dark:hover:bg-dark-800">
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="hidden items-center gap-3 md:flex">
              <Link href="/profile" className="flex items-center gap-2 text-sm font-medium text-dark-600 dark:text-dark-300">
                <User className="h-4 w-4" />
                {user?.name?.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} className="rounded-lg p-2 text-dark-500 hover:bg-dark-100 dark:hover:bg-dark-800">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link href="/login" className="btn-secondary text-sm">Login</Link>
              <Link href="/register" className="btn-primary text-sm">Sign Up</Link>
            </div>
          )}

          <button
            className="rounded-lg p-2 md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-dark-100 px-4 py-4 dark:border-dark-800 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-dark-50 dark:hover:bg-dark-800"
              >
                {link.label}
              </Link>
            ))}
            {!isAuthenticated ? (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)} className="btn-secondary">Login</Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="btn-primary">Sign Up</Link>
              </>
            ) : (
              <>
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="btn-secondary">Profile</Link>
                <button onClick={handleLogout} className="btn-danger">Logout</button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
