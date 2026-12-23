/**
 * ARUMA Design System - Button Atom
 * 
 * Primary interactive component with variants and states
 * Follows accessibility guidelines (WCAG 2.1 AA)
 */

'use client';

import React from 'react';
import { m, type HTMLMotionProps } from 'framer-motion';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'botanical' | 'brand' | 'brandOutline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'size'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-foreground text-background hover:bg-muted disabled:bg-foreground/20 disabled:text-foreground/50',
  secondary: 'bg-botanical text-white hover:bg-botanical-strong disabled:bg-botanical/40 disabled:text-white',
  ghost: 'bg-transparent text-foreground border border-line-strong hover:border-foreground hover:bg-foreground/10 disabled:border-line disabled:text-foreground/40',
  botanical: 'bg-botanical text-white hover:bg-botanical-strong disabled:bg-botanical/40 disabled:text-white',
  // Identidad ARUMA (lámina de marca): píldora negra con borde acento cálido.
  brand:
    'bg-negro text-blanco uppercase tracking-[0.18em] border-2 border-acento shadow-[0_0_0_1px_var(--color-negro)] hover:bg-gris-texto disabled:opacity-50',
  // Identidad ARUMA: píldora clara delineada en negro.
  brandOutline:
    'bg-blanco text-negro uppercase tracking-[0.18em] border-2 border-negro hover:bg-acento disabled:opacity-50',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-14 px-6 text-base',
};

const baseStyles = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition-all duration-250 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background';

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <m.button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled || isLoading}
      whileHover={!disabled && !isLoading ? { scale: 1.02 } : undefined}
      whileTap={!disabled && !isLoading ? { scale: 0.98 } : undefined}
      {...props}
    >
      {isLoading ? (
        <>
          <LoadingSpinner size={size} />
          <span>Cargando...</span>
        </>
      ) : (
        <>
          {leftIcon && <span aria-hidden="true">{leftIcon}</span>}
          {children}
          {rightIcon && <span aria-hidden="true">{rightIcon}</span>}
        </>
      )}
    </m.button>
  );
}

export interface ButtonLinkProps extends Omit<HTMLMotionProps<'a'>, 'size'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href: string;
  children: React.ReactNode;
}

/** Enlace con apariencia de Button, para acciones de navegación/anclaje desde Server Components. */
export function ButtonLink({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}: ButtonLinkProps) {
  return (
    <m.a
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      {...props}
    >
      {children}
    </m.a>
  );
}

function LoadingSpinner({ size }: { size: ButtonSize }) {
  const spinnerSize = size === 'sm' ? 'h-4 w-4' : size === 'md' ? 'h-5 w-5' : 'h-6 w-6';

  return (
    <svg
      className={`animate-spin ${spinnerSize}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-label="Cargando"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
