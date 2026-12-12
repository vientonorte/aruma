import type { Metadata } from "next";
import { buildOpenGraph, ogImage } from "@/lib/i18n/open-graph";
import { canonicalUrl } from "@/lib/canonical";
import type { Locale } from "@/lib/i18n/dictionary";

export { CANONICAL_ORIGIN, canonicalUrl } from "@/lib/canonical";

/**
 * alternates.canonical + openGraph de una página interna. og:url = canonical (Hackdr, #36).
 * openGraph va completo (imagen, locale, siteName…): si fuera solo { url } reemplazaría
 * al del layout y la página perdería og:image y el resto (Bugbot, #38). Las páginas con
 * título y descripción propios (legales) los pasan para que og:* y twitter:* no sean los de la home.
 */
export function pageAlternates(
  path: string,
  { title, description, locale = "es" }: { title?: string; description?: string; locale?: Locale } = {},
): Pick<Metadata, "alternates" | "openGraph" | "twitter"> {
  const url = canonicalUrl(path);
  const socialTitle = title ? `${title} | ĀRŪḾA` : undefined;
  const openGraph = buildOpenGraph(locale, { url, title: socialTitle, description });
  if (!socialTitle) return { alternates: { canonical: url }, openGraph };
  return {
    alternates: { canonical: url },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [ogImage(locale).url],
    },
  };
}
