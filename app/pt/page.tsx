import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { buildHomeAlternates } from "@/lib/i18n/root-layout";

export const metadata: Metadata = { alternates: buildHomeAlternates("pt") };

export default function HomePt() {
  return <HomePage locale="pt" />;
}
