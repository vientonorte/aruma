/**
 * ARUMA Design System - Card Atom
 * 
 * Container component for content grouping
 */

'use client';

import React from 'react';
import { m, type HTMLMotionProps } from 'framer-motion';

export type CardVariant = 'default' | 'elevated' | 'outlined' | 'botanical';

export interface CardProps extends HTMLMotionProps<'div'> {
  variant?: CardVariant;
  children: React.ReactNode;
}

const variantStyles: Record<CardVariant, string> = {
  default: 'bg-surface border border-line',
  elevated: 'bg-surface shadow-lg',
  outlined: 'bg-transparent border-2 border-line',
  botanical: 'bg-surface border border-botanical/30 shadow-md',
};

export function Card({ variant = 'default', children, className = '', ...props }: CardProps) {
  const baseStyles = 'rounded-2xl p-5 transition-all duration-250';

  return (
    <m.div
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
      {...props}
    >
      {children}
    </m.div>
  );
}
