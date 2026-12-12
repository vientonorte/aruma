import type { Metadata } from "next";
import { buildOpenGraph } from "@/lib/i18n/open-graph";
import { canonicalUrl } from "@/lib/canonical";
import type { Locale } from "@/lib/i18n/dictionary";

export { CANONICAL_ORIGIN, canonicalUrl } from "@/lib/canonical";

/**
 * alternates.canonical + openGraph de una página interna. og:url = canonical (Hackdr, #36).
 * openGraph va completo (imagen, locale, siteName…): si fuera solo { url } reemplazaría
 * al del layout y la página perdería og:image y el resto (Bugbot, #38). Las páginas con
 * título y descripción propios (legales) los pasan para que og:title/og:description no sean los de la home.
 */
export function pageAlternates(
  path: string,
  { title, description, locale = "es" }: { title?: string; description?: string; locale?: Locale } = {},
): Pick<Metadata, "alternates" | "openGraph"> {
  const url = canonicalUrl(path);
  return {
    alternates: { canonical: url },
    openGraph: buildOpenGraph(locale, { url, title: title ? title + " | ĀRŪḾA" : undefined, description }),
  };
}
