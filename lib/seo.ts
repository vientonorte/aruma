import type { Metadata } from "next";

/**
 * URL canónica única de Arüma. Va siempre absoluta y apunta a producción,
 * también en el build de QA (/aruma/qa/…): el equivalente de cada página de QA
 * es la misma ruta bajo https://vientonorte.io/aruma/.
 * No usa NEXT_PUBLIC_SITE_URL a propósito (en QA vale …/aruma/qa).
 */
export const CANONICAL_ORIGIN = "https://vientonorte.io/aruma";

export const SITE_TITLE = "ĀRŪḾA | Tatuaje, shibari, fotografía y sesiones dom";
export const SITE_DESCRIPTION =
  "Tatuaje, shibari, fotografía y sesiones dom en un espacio cuidado. Reserva online con Google Calendar, con acuerdos claros y protección de tus datos.";

/** Ruta sin basePath ("/", "/pt/", "/privacidad") → URL canónica absoluta con slash final. */
export function canonicalUrl(path: string): string {
  const clean = `/${path.replace(/^\/+/, "")}`.replace(/\/+$/, "");
  return `${CANONICAL_ORIGIN}${clean}/`;
}

/**
 * openGraph completo (type, locale, siteName, título, descripción) con url = canonical (Hackdr, #36).
 * Next.js mezcla la metadata en forma superficial: un openGraph de página reemplaza entero
 * al del layout, así que las páginas internas pasan el objeto completo (Bugbot, #36).
 */
export function buildOpenGraph(url: string, title = SITE_TITLE, description = SITE_DESCRIPTION): NonNullable<Metadata["openGraph"]> {
  return { type: "website", locale: "es_CL", url, siteName: "ĀRŪḾA", title, description };
}

/**
 * alternates.canonical + openGraph completo de una página interna (privacidad, términos…).
 * Las páginas con título y descripción propios (legales) los pasan para que og:* y twitter:*
 * no repitan los de la home.
 */
export function pageAlternates(
  path: string,
  { title, description }: { title?: string; description?: string } = {},
): Pick<Metadata, "alternates" | "openGraph" | "twitter"> {
  const url = canonicalUrl(path);
  if (!title) return { alternates: { canonical: url }, openGraph: buildOpenGraph(url) };
  const socialTitle = `${title} | ĀRŪḾA`;
  return {
    alternates: { canonical: url },
    openGraph: buildOpenGraph(url, socialTitle, description),
    twitter: { card: "summary_large_image", title: socialTitle, description },
  };
}
