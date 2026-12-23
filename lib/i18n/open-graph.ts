import type { Metadata } from "next";
import { IS_QA_BUILD } from "@/lib/site-path";
import { canonicalUrl } from "@/lib/canonical";
import { OG_LOCALE, getDictionary, localePath, type Locale } from "./dictionary";

/** Imagen OG por idioma (plantilla Figma 24:124, 1200×630). metadataBase ya incluye /aruma. */
export function ogImage(locale: Locale) {
  const file = locale === "pt" ? "og-aruma-pt.png" : "og-aruma.png";
  return {
    url: IS_QA_BUILD ? `/qa/${file}` : `/${file}`,
    width: 1200,
    height: 630,
    alt: getDictionary(locale).meta.ogAlt,
  };
}

/**
 * openGraph completo del idioma. url = canonical (Hackdr, #36); por defecto la home del idioma.
 * Next.js mezcla la metadata en forma superficial: una página que define openGraph reemplaza
 * el del layout entero, así que las páginas internas deben pasar el objeto completo (Bugbot, #38),
 * con su propio título y descripción cuando los tienen (legales), no los de la home.
 */
export type OpenGraphOverrides = { url?: string; title?: string; description?: string };

export function buildOpenGraph(
  locale: Locale,
  { url, title, description }: OpenGraphOverrides = {},
): NonNullable<Metadata["openGraph"]> {
  const t = getDictionary(locale);
  const other: Locale = locale === "es" ? "pt" : "es";
  return {
    type: "website",
    locale: OG_LOCALE[locale],
    alternateLocale: [OG_LOCALE[other]],
    url: url ?? canonicalUrl(localePath(locale, "/")),
    siteName: "ĀRŪḾA",
    title: title ?? t.meta.title,
    description: description ?? t.meta.description,
    images: [ogImage(locale)],
  };
}
