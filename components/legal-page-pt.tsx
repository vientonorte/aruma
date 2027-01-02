import type { Metadata } from "next";
import { Heading, Text } from "@/lib/design-system";
import { canonicalUrl, pageAlternates } from "@/lib/seo";
import { legalPt } from "@/lib/i18n/legal-pt";

export type LegalKind = "privacidad" | "termos";

const paths: Record<LegalKind, { es: string; pt: string }> = {
  privacidad: { es: "/privacidad/", pt: "/pt/privacidad/" },
  termos: { es: "/terminos/", pt: "/pt/termos/" },
};

export function legalMetadataPt(kind: LegalKind): Metadata {
  const doc = legalPt[kind];
  const path = paths[kind];
  return {
    ...pageAlternates(path.pt, { title: doc.title, description: doc.description, locale: "pt" }),
    title: doc.title,
    description: doc.description,
    alternates: {
      canonical: canonicalUrl(path.pt),
      languages: {
        es: canonicalUrl(path.es),
        "pt-BR": canonicalUrl(path.pt),
        "x-default": canonicalUrl(path.es),
      },
    },
  };
}

export function LegalPagePt({ kind }: { kind: LegalKind }) {
  const doc = legalPt[kind];
  return (
    <main className="mx-auto max-w-3xl px-6 py-24">
      <Heading as="h1" brand className="text-3xl sm:text-4xl max-sm:!text-2xl max-sm:!tracking-normal [overflow-wrap:anywhere]">{doc.title}</Heading>
      {doc.intro && <Text muted className="mt-4">{doc.intro}</Text>}
      <div className="mt-12 space-y-10">
        {doc.sections.map((section) => (
          <section key={section.title}>
            <Heading as="h2" className="text-xl tracking-wide">{section.title}</Heading>
            <Text muted className="mt-3">{section.body}</Text>
          </section>
        ))}
      </div>
    </main>
  );
}
