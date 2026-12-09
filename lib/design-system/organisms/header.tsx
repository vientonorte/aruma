/**
 * ARUMA Design System - Header Organism
 *
 * Site-wide navigation header with mobile-first disclosure menu.
 */

'use client';

import React, { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { m, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Logo } from '../molecules/logo';
import { useI18n } from '@/lib/i18n/context';

export interface HeaderProps {
  showSubtitle?: boolean;
  navigation?: Array<{ label: string; href: string }>;
  actions?: React.ReactNode;
  /** Contenido extra al final del menú móvil (p. ej. Instagram). */
  mobileFooter?: React.ReactNode;
}

export function Header({
  showSubtitle = false,
  navigation = [],
  actions,
  mobileFooter,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const { t } = useI18n();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <m.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-50 border-b border-line bg-background/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 py-3 sm:px-6 sm:py-4 lg:px-8">
        <Logo variant="compact" size="md" showSubtitle={showSubtitle} as="p" />

        {navigation.length > 0 && (
          <nav
            className="hidden items-center gap-6 lg:flex"
            role="navigation"
            aria-label={t.header.navMain}
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded px-2 py-1 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2 sm:gap-3">
          {actions}
          {navigation.length > 0 && (
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line text-foreground transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:hidden"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? t.header.closeMenu : t.header.openMenu}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && navigation.length > 0 && (
          <>
            <m.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              aria-label={t.header.closeBackdrop}
              onClick={() => setMenuOpen(false)}
            />
            <m.nav
              id={menuId}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="absolute left-0 right-0 top-full z-50 border-b border-line bg-background px-4 py-3 shadow-lg lg:hidden"
              aria-label={t.header.navMobile}
            >
              <ul className="space-y-1" role="list">
                {navigation.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-foreground hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              {mobileFooter && <div className="mt-2 border-t border-line px-2 pt-2">{mobileFooter}</div>}
            </m.nav>
          </>
        )}
      </AnimatePresence>
    </m.header>
  );
}