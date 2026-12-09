/**
 * ARUMA Design System - Textarea Atom
 * 
 * Multi-line text input component
 */

'use client';

import React from 'react';

export type TextareaVariant = 'default' | 'botanical';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: TextareaVariant;
  isInvalid?: boolean;
}

const variantStyles: Record<TextareaVariant, string> = {
  default: 'border-line-strong focus:border-foreground',
  botanical: 'border-botanical focus:border-botanical-strong',
};

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ variant = 'default', isInvalid = false, className = '', disabled, ...props }, ref) => {
    const baseStyles = 'w-full min-h-24 rounded-xl border bg-background px-3 py-2 text-foreground transition-all duration-250 placeholder:text-muted/80 focus:outline-none focus:ring-2 focus:ring-focus/20 disabled:cursor-not-allowed disabled:opacity-40 resize-y';
    const invalidStyles = isInvalid ? 'border-danger focus:border-danger focus:ring-danger/20' : '';

    return (
      <textarea
        ref={ref}
        className={`${baseStyles} ${variantStyles[variant]} ${invalidStyles} ${className}`}
        disabled={disabled}
        aria-invalid={isInvalid}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';
