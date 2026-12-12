import type { Metadata } from "next";
import "../globals.css";
import { LocaleRootLayout, buildMetadata } from "@/lib/i18n/root-layout";

export const metadata: Metadata = buildMetadata("pt");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <LocaleRootLayout locale="pt">{children}</LocaleRootLayout>;
}
