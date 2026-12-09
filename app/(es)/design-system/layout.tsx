import type { Metadata } from 'next';
import { pageAlternates } from '@/lib/seo';

export const metadata: Metadata = {
  // Página interna (showcase de componentes): noindex como /brand/, con canonical propio.
  robots: { index: false, follow: false },
  alternates: pageAlternates('/design-system/'),
};

export default function DesignSystemLayout({ children }: { children: React.ReactNode }) {
  return children;
}
