/**
 * URL canónica única de Arüma. Va siempre absoluta y apunta a producción,
 * también en el build de QA (/aruma/qa/…): el equivalente de cada página de QA
 * es la misma ruta bajo https://vientonorte.io/aruma/.
 * No usa NEXT_PUBLIC_SITE_URL a propósito (en QA vale …/aruma/qa).
 * Módulo sin dependencias para evitar ciclos (seo.ts ↔ i18n/open-graph.ts).
 */
export const CANONICAL_ORIGIN = "https://vientonorte.io/aruma";

/** Ruta sin basePath ("/", "/pt/", "/privacidad") → URL canónica absoluta con slash final. */
export function canonicalUrl(path: string): string {
  const clean = `/${path.replace(/^\/+/, "")}`.replace(/\/+$/, "");
  return `${CANONICAL_ORIGIN}${clean}/`;
}
