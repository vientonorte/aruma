import {
  Hero,
  Card,
  Heading,
  Text,
  Overline,
  GoogleBookingPanel,
  GoogleMapsSection,
  GoogleFeaturesStrip,
} from "@/lib/design-system";
import { ArtesSection } from "@/components/artes-section";
import { TatuajesCatalogoSection } from "@/components/tatuajes-catalogo-section";
import { getDictionary, type Locale } from "@/lib/i18n/dictionary";
import { withBasePath } from "@/lib/site-path";

/** Home compartida por / (es) y /pt/ (pt-BR): los textos salen de lib/i18n/dictionary.ts. */
export function HomePage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <main className="flex w-full flex-col">
      {/* Hero alineado con Figma «Web hero · 1440×900» (24:104) */}
      <Hero
        titlePrefix={t.hero.titlePrefix}
        title={t.hero.title}
        description={t.hero.description}
        image={{
          src: withBasePath("/img/artes/hero-estudio.webp"),
          alt: t.hero.imageAlt,
          width: 900,
          height: 1200,
        }}
        primaryAction={{ label: t.hero.primary, href: "#reserva" }}
        secondaryAction={{ label: t.hero.secondary, href: "#servicios" }}
        cta={{ label: t.hero.band, href: "#reserva", url: t.hero.url }}
      />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 py-10 sm:gap-20 sm:px-6 sm:py-14 lg:px-8">
        {/* Franja técnica: QA I11 (PR #35) — no se muestra en /pt/; ES queda igual. */}
        {locale === 'es' && <GoogleFeaturesStrip />}

        <ArtesSection locale={locale} />

        <TatuajesCatalogoSection locale={locale} />

        <section id="proceso" aria-labelledby="proceso-heading">
          <div className="mb-8 text-center">
            <Overline>{t.process.overline}</Overline>
            <Heading as="h2" id="proceso-heading" className="mt-2 text-2xl sm:text-3xl">
              {t.process.heading}
            </Heading>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {t.process.steps.map((step, index) => (
              <Card
                key={step.step}
                variant="default"
                className="h-full"
                transition={{ delay: index * 0.12, duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
              >
                <span
                  className="text-3xl font-bold tracking-tight text-botanical"
                  aria-label={`${t.process.stepLabel} ${step.step}`}
                >
                  {step.step}
                </span>
                <Heading as="h3" className="mt-3 text-lg font-semibold">
                  {step.title}
                </Heading>
                <Text size="sm" muted className="mt-2">
                  {step.description}
                </Text>
              </Card>
            ))}
          </div>
        </section>

        <section
          id="reserva"
          aria-labelledby="reserva-heading"
          className="scroll-mt-24 rounded-2xl border border-line/80 bg-surface/60 px-4 py-10 sm:scroll-mt-28 sm:px-8 sm:py-14"
        >
          <div className="mb-8 text-center sm:mb-10">
            <Overline>{t.reserva.overline}</Overline>
            <Heading as="h2" id="reserva-heading" className="mt-2 text-2xl sm:text-3xl">
              {t.reserva.heading}
            </Heading>
            <Text size="sm" muted className="mx-auto mt-3 max-w-md px-1">
              {t.reserva.text}
            </Text>
          </div>
          <div className="mx-auto w-full max-w-2xl px-0 sm:px-2">
            <GoogleBookingPanel />
          </div>
        </section>

        <GoogleMapsSection />
      </div>
    </main>
  );
}
