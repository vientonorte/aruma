import type { Metadata } from "next";
import "../globals.css";
import { LocaleRootLayout, buildMetadata } from "@/lib/i18n/root-layout";

export const metadata: Metadata = buildMetadata("es");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <LocaleRootLayout locale="es">{children}</LocaleRootLayout>;
}
