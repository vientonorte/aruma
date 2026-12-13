import type { Metadata } from "next";
import { FlashCatalogPage } from "@/components/flash-catalog-page";
import { flashItems } from "@/lib/flash";
import { fill, getDictionary } from "@/lib/i18n/dictionary";
import { canonicalUrl, pageAlternates } from "@/lib/seo";

const f = getDictionary("pt").flashCatalog;
const description = fill(f.metaDescription, { count: flashItems.length });

export const metadata: Metadata = {
  ...pageAlternates("/pt/flash/", { title: f.metaTitle, description, locale: "pt" }),
  title: f.metaTitle,
  description,
  alternates: {
    canonical: canonicalUrl("/pt/flash/"),
    languages: {
      es: canonicalUrl("/flash/"),
      "pt-BR": canonicalUrl("/pt/flash/"),
      "x-default": canonicalUrl("/flash/"),
    },
  },
};

export default function FlashPt() {
  return <FlashCatalogPage locale="pt" />;
}
