import type { Metadata } from "next";
import { pageAlternates } from "@/lib/seo";
import App from './App';

export const metadata: Metadata = { alternates: pageAlternates("/social-media/") };

export default function SocialMediaPage() {
  return <App />;
}
