import type { Metadata } from 'next';
import { pageAlternates } from '@/lib/seo';

export const metadata: Metadata = {
  ...pageAlternates('/design-system/'),
};

export default function DesignSystemLayout({ children }: { children: React.ReactNode }) {
  return children;
}
