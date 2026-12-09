/**
 * ARUMA Design System - Footer Organism
 * 
 * Site-wide footer with links and info
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Logo } from '../molecules/logo';
import { Text, Caption } from '../atoms/typography';
import { BotanicalPattern } from '../patterns/botanical';
import { useI18n } from '@/lib/i18n/context';
import { fill } from '@/lib/i18n/dictionary';

export interface FooterProps {
  links?: Array<{
    title: string;
    items: Array<{
      label: string;
      href: string;
      /** Idioma del destino si difiere del de la página (p. ej. legales en español en /pt/). */
      lang?: string;
      /** Nota visible junto a la etiqueta, p. ej. «(em espanhol)». */
      note?: string;
    }>;
  }>;
  socialLinks?: Array<{ label: string; href: string; icon: React.ReactNode }>;
  copyright?: string;
  /** Enlace a Instagram (icono + @arumachile) bajo el tagline. */
  instagram?: React.ReactNode;
}

export function Footer({ links = [], socialLinks = [], copyright, instagram }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const { t } = useI18n();

  return (
    <footer className="relative mt-auto border-t border-line bg-background">
      <div className="absolute right-0 top-0 opacity-5">
        <BotanicalPattern variant="branch" size="xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo variant="compact" size="sm" as="p" />
            <Text size="sm" muted className="mt-4 max-w-xs">
              {t.footer.tagline}
            </Text>
            {instagram && <div className="mt-3">{instagram}</div>}
          </div>

          {links.map((section) => (
            <div key={section.title}>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      {...(item.lang ? { lang: item.lang, hrefLang: item.lang } : {})}
                      className="text-sm text-muted transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded"
                    >
                      {item.label}
                      {item.note && <> <span>{item.note}</span></>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {socialLinks.length > 0 && (
          <div className="mt-8 flex items-center gap-4 border-t border-line pt-8">
            {socialLinks.map((social) => (
              <a
                key={social.href}
                href={social.href}
                aria-label={social.label}
                className="text-muted transition-colors hover:text-botanical focus-visible:text-botanical focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded"
              >
                {social.icon}
              </a>
            ))}
          </div>
        )}

        <div className="mt-8 border-t border-line pt-8">
          <Caption>
            {copyright || fill(t.footer.rights, { year: currentYear })}
          </Caption>
        </div>
      </div>
    </footer>
  );
}
