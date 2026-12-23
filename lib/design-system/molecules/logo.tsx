/**
 * ARUMA Design System - Logo Molecule
 * 
 * Brand logo component with variants
 */

'use client';

import React from 'react';
import { Overline } from '../atoms/typography';

export type LogoVariant = 'full' | 'compact' | 'icon';
export type LogoSize = 'sm' | 'md' | 'lg' | 'xl';

export interface LogoProps {
  variant?: LogoVariant;
  size?: LogoSize;
  showSubtitle?: boolean;
  className?: string;
  /**
   * Etiqueta del texto de la marca. Por defecto `h1` (especímenes de /design-system).
   * El header y el footer pasan `p` para que la página tenga un solo h1 (el del hero).
   */
  as?: 'h1' | 'p';
}

/** Texto de la marca con el estilo de Heading h1 «brand», pero como `h1` o `p` (ver LogoProps.as). */
function LogoText({ as: Tag, className, children }: { as: 'h1' | 'p'; className: string; children: React.ReactNode }) {
  return (
    <Tag className={`text-5xl font-semibold leading-tight tracking-[0.3em] text-foreground ${className}`}>
      {children}
    </Tag>
  );
}

const sizeStyles: Record<LogoSize, { heading: string; subtitle: string }> = {
  sm: { heading: 'text-2xl', subtitle: 'text-[0.5rem]' },
  md: { heading: 'text-[1.75rem]! min-[360px]:text-[2rem]! sm:text-5xl!', subtitle: 'text-xs' },
  lg: { heading: 'text-5xl', subtitle: 'text-sm' },
  xl: { heading: 'text-7xl', subtitle: 'text-base' },
};

export function Logo({ variant = 'full', size = 'md', showSubtitle = false, className = '', as: HeadingTag = 'h1' }: LogoProps) {
  const styles = sizeStyles[size];

  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <div className="relative">
          <span className={`font-bold ${styles.heading}`}>Ā</span>
          <div className="absolute inset-0 flex items-center justify-center opacity-20">
            <svg width="100%" height="100%" viewBox="0 0 100 100">
              <path
                d="M50 20 Q30 35, 40 50 Q30 65, 50 80"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-botanical"
              />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex flex-col ${className}`}>
        <LogoText as={HeadingTag} className={styles.heading}>
          ĀRŪḾA
        </LogoText>
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col ${className}`}>
      <Overline className={`mb-1 ${styles.subtitle}`}>High-End Booking & Identity</Overline>
      <LogoText as={HeadingTag} className={styles.heading}>
        ĀRŪḾA
      </LogoText>
      {showSubtitle && (
        <p className={`mt-2 ${styles.subtitle} text-muted`}>
          &apos;RIGGER / TANTRA&apos; • Fotografía y Espacio Seguro
        </p>
      )}
    </div>
  );
}
