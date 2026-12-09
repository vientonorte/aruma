import type { Metadata } from "next";

/**
 * URL canónica única de Arüma. Va siempre absoluta y apunta a producción,
 * también en el build de QA (/aruma/qa/…): el equivalente de cada página de QA
 * es la misma ruta bajo https://vientonorte.io/aruma/.
 * No usa NEXT_PUBLIC_SITE_URL a propósito (en QA vale …/aruma/qa).
 */
export const CANONICAL_ORIGIN = "https://vientonorte.io/aruma";

/** Ruta sin basePath ("/", "/pt/", "/privacidad") → URL canónica absoluta con slash final. */
export function canonicalUrl(path: string): string {
  const clean = `/${path.replace(/^\/+/, "")}`.replace(/\/+$/, "");
  return `${CANONICAL_ORIGIN}${clean}/`;
}

/** alternates.canonical de una página interna (privacidad, términos…). */
export function pageAlternates(path: string): NonNullable<Metadata["alternates"]> {
  return { canonical: canonicalUrl(path) };
}
