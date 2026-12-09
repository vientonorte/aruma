import type { Metadata } from "next";
import { pageAlternates } from "@/lib/seo";
import App from './App';

export const metadata: Metadata = {
  // Página interna (plantillas de redes): noindex como /brand/, con canonical propio.
  robots: { index: false, follow: false },
  alternates: pageAlternates("/social-media/"),
};

export default function SocialMediaPage() {
  return <App />;
}
