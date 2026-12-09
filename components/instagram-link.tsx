import React from 'react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/instagram';

/** Icono de Instagram (decorativo; el nombre accesible lo da el enlace). */
function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 shrink-0"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

/**
 * Enlace al Instagram @arumachile (footer y menú móvil). Icono decorativo + texto visible.
 * `aria-label` incluye el texto visible «@arumachile» (WCAG 2.5.3 label-in-name).
 * Objetivo táctil ≥ 44 px; foco visible.
 */
export function InstagramLink({ ariaLabel, className = '' }: { ariaLabel: string; className?: string }) {
  return (
    <a
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={`inline-flex min-h-11 items-center gap-2 rounded px-1 text-sm font-medium text-foreground transition-colors hover:text-botanical-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${className}`}
    >
      <InstagramIcon />
      <span>{INSTAGRAM_HANDLE}</span>
    </a>
  );
}
