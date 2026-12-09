import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { buildHomeAlternates } from "@/lib/i18n/root-layout";

export const metadata: Metadata = { alternates: buildHomeAlternates("es") };

export default function Home() {
  return <HomePage locale="es" />;
}
