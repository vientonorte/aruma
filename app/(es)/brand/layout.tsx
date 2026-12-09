import type { Metadata } from 'next';
import { pageAlternates } from '@/lib/seo';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  alternates: pageAlternates('/brand/'),
};

export default function BrandLayout({ children }: { children: React.ReactNode }) {
  return children;
}
