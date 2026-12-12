/* next/image no aplica basePath en el HTML del export estático (images.unoptimized). */
/* eslint-disable @next/next/no-img-element */
import { ButtonLink, Heading, Overline, Text } from "@/lib/design-system";
import { getDictionary, type Locale } from "@/lib/i18n/dictionary";
import { withBasePath } from "@/lib/site-path";

/**
 * Las cuatro artes del estudio, en el orden del flyer.
 * Tarjetas blancas (surface) sobre el fondo crema; texto gris-texto (#333) y verde botánico 700 (AA). Nunca #3D9461.
 */
const ARTES = [
  {
    id: "tatuaje",
    number: "01",
    src: "/img/artes/01-tatuaje-900.webp",
    srcSet: [
      "/img/artes/01-tatuaje-600.webp 600w",
      "/img/artes/01-tatuaje-900.webp 900w",
      "/img/artes/01-tatuaje-1200.webp 1200w",
    ],
  },
  { id: "shibari", number: "02", src: "/img/artes/02-shibari.webp" },
  { id: "fotografia", number: "03", src: "/img/artes/03-fotografia.webp" },
  { id: "sesiones-dom", number: "04", src: "/img/artes/04-sesiones-dom.webp" },
] as const;

export function ArtesSection({ locale = "es" }: { locale?: Locale }) {
  const t = getDictionary(locale).artes;
  return (
    <section id="servicios" aria-labelledby="servicios-heading" className="scroll-mt-24">
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-12">
        <div className="text-center lg:text-left">
          <Overline>{t.overline}</Overline>
          <Heading as="h2" id="servicios-heading" className="mt-2 text-2xl sm:text-3xl">
            {t.heading}
          </Heading>
          <Text size="sm" muted className="mx-auto mt-3 max-w-xl lg:mx-0">
            {t.intro}
          </Text>
        </div>
        <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
          <img
            src={withBasePath("/img/artes/hero-estudio.webp")}
            alt={t.figureAlt}
            width={900}
            height={1200}
            className="mx-auto h-auto w-full max-w-md lg:max-w-none"
          />
        </figure>
      </div>

      <ul className="m-0 mt-8 grid list-none gap-4 p-0 sm:mt-10 sm:grid-cols-2 sm:gap-6">
        {ARTES.map((base) => {
          const arte = { ...base, ...t.items[base.id] };
          return (
          <li key={arte.id}>
            <article
              id={arte.id}
              aria-labelledby={`${arte.id}-heading`}
              className="flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-line bg-surface text-gris-texto"
            >
              <img
                src={withBasePath(arte.src)}
                srcSet={
                  "srcSet" in arte
                    ? arte.srcSet.map((s) => {
                        const [path, w] = s.split(" ");
                        return `${withBasePath(path)} ${w}`;
                      }).join(", ")
                    : undefined
                }
                sizes={"srcSet" in arte ? "(min-width: 1024px) 28rem, (min-width: 640px) 50vw, 100vw" : undefined}
                alt={arte.alt}
                width={1200}
                height={1200}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="text-sm font-semibold tracking-[0.22em] text-botanical-strong">
                  <span className="sr-only">{t.moduleSr}</span>
                  {arte.number}
                </p>
                <Heading
                  as="h3"
                  id={`${arte.id}-heading`}
                  className="mt-2 text-xl font-semibold tracking-wide text-gris-texto"
                >
                  {arte.title}
                </Heading>
                <p className="mt-2 text-sm leading-relaxed text-gris-texto">{arte.description}</p>
                <div className="mt-auto pt-4">
                  <details className="group border-t border-botanical-strong/35 pt-1">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md py-2 text-sm font-medium text-botanical-strong [&::-webkit-details-marker]:hidden">
                      <span>
                        <span className="sr-only">{t.careSr}</span>
                        {arte.safety}
                      </span>
                      <span aria-hidden="true" className="text-lg leading-none transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    {arte.detail && (
                      <p className="pb-2 pt-1 text-sm leading-relaxed text-botanical-strong">{arte.detail}</p>
                    )}
                  </details>
                </div>
              </div>
            </article>
          </li>
          );
        })}
      </ul>

      <div className="mt-8 text-center sm:mt-10">
        <ButtonLink href="#reserva" variant="botanical" size="lg">
          {t.reserve}
        </ButtonLink>
      </div>
    </section>
  );
}
