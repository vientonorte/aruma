import type { MetadataRoute } from "next";
import { IS_QA_BUILD } from "@/lib/site-path";
import { canonicalUrl } from "@/lib/seo";

// Sitio estático (output: "export"): el sitemap se genera en el build.
export const dynamic = "force-static";

/**
 * Solo URLs canónicas de producción (https://vientonorte.io/aruma/…).
 * - El build de QA no lista nada (ni qa ni vercel.app): va noindex y su sitemap queda vacío.
 * - Quedan fuera /brand (noindex) y las páginas internas /design-system y /social-media.
 * - Sin lastModified a propósito: no hay una fecha fiable por página (no se inventa).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (IS_QA_BUILD) return [];
  const home = {
    es: canonicalUrl("/"),
    "pt-BR": canonicalUrl("/pt/"),
    "x-default": canonicalUrl("/"),
  };
  const flash = {
    es: canonicalUrl("/flash/"),
    "pt-BR": canonicalUrl("/pt/flash/"),
    "x-default": canonicalUrl("/flash/"),
  };
  return [
    { url: canonicalUrl("/"), alternates: { languages: home } },
    { url: canonicalUrl("/pt/"), alternates: { languages: home } },
    { url: canonicalUrl("/flash/"), alternates: { languages: flash } },
    { url: canonicalUrl("/pt/flash/"), alternates: { languages: flash } },
    { url: canonicalUrl("/privacidad/") },
    { url: canonicalUrl("/terminos/") },
    { url: canonicalUrl("/pt/privacidad/") },
    { url: canonicalUrl("/pt/termos/") },
  ];
}
