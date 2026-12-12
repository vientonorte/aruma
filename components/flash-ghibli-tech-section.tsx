/* next/image no aplica basePath en el HTML del export estático (images.unoptimized). */
/* eslint-disable @next/next/no-img-element */
import { ButtonLink, Heading, Overline, Text } from "@/lib/design-system";
import { getDictionary, type Locale } from "@/lib/i18n/dictionary";
import { withBasePath } from "@/lib/site-path";

/** Cuatro diseños flash en grabado a línea (imágenes en public/img/flash-ghibli-tech/). */
const FLASHES = ["robot-botanico", "arbol-red", "cabana-wifi", "ballena-circuito"] as const;
const WIDTHS = [432, 648, 864] as const;

function srcFor(file: string, width: number) {
  return withBasePath(`/img/flash-ghibli-tech/${file}-${width}.webp`);
}

function srcSet(file: string) {
  return WIDTHS.map((w) => `${srcFor(file, w)} ${w}w`).join(", ");
}

export function FlashGhibliTechSection({ locale = "es" }: { locale?: Locale }) {
  const t = getDictionary(locale).flash;
  return (
    <section id="flash-ghibli-tech" aria-labelledby="flash-ghibli-tech-heading" className="scroll-mt-24">
      <div className="text-center lg:text-left">
        <Overline>{t.overline}</Overline>
        <Heading as="h2" id="flash-ghibli-tech-heading" className="mt-2 text-2xl sm:text-3xl">
          {t.heading}
        </Heading>
        <Text size="sm" muted className="mx-auto mt-3 max-w-xl lg:mx-0">
          {t.intro.replace("{amount}", t.amount)}
        </Text>
      </div>

      <ul className="m-0 mt-8 grid list-none gap-4 p-0 sm:mt-10 sm:grid-cols-2 sm:gap-6">
        {FLASHES.map((id) => {
          const flash = t.items[id];
          return (
            <li key={id}>
              <article
                id={id}
                aria-labelledby={`${id}-heading`}
                className="flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-line bg-surface text-gris-texto"
              >
                <img
                  src={srcFor(id, 864)}
                  srcSet={srcSet(id)}
                  sizes="(min-width: 1184px) 532px, (min-width: 640px) 50vw, 100vw"
                  alt={flash.alt}
                  width={864}
                  height={1152}
                  loading="lazy"
                  className="aspect-[3/4] w-full bg-surface object-contain"
                />
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <Heading
                    as="h3"
                    id={`${id}-heading`}
                    className="text-xl font-semibold tracking-wide text-gris-texto"
                  >
                    {flash.title}
                  </Heading>
                  <p className="mt-2 text-sm font-medium text-gris-texto">
                    <span className="sr-only">{t.priceSr}</span>
                    {t.price}
                  </p>
                  <div className="mt-auto pt-4">
                    <ButtonLink href="#reserva" variant="botanical" size="md" className="w-full">
                      {t.reserve}
                      <span className="sr-only"> {flash.title}</span>
                    </ButtonLink>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
