/* next/image no aplica basePath en el HTML del export estático (images.unoptimized). */
/* eslint-disable @next/next/no-img-element */
import { ButtonLink, Heading, Overline, Text } from "@/lib/design-system";
import { withBasePath } from "@/lib/site-path";

/**
 * Las cuatro artes del estudio, en el orden del flyer.
 * Tarjetas blancas (surface) sobre el fondo crema; texto gris-texto (#333) y verde botánico 700 (AA). Nunca #3D9461.
 */
const ARTES = [
  {
    id: "tatuaje",
    number: "01",
    title: "Tatuaje",
    description:
      "Dibujo permanente sobre la piel, con motivos botánicos y tiempo para cuidar el proceso.",
    safety: "Material estéril, un solo uso",
    detail:
      "Agujas y cartuchos nuevos en cada sesión, abiertos frente a ti. El diseño se conversa antes y los cuidados quedan por escrito.",
    src: "/img/artes/01-tatuaje.webp",
    alt: "Ilustración de un tatuador con delantal y guantes aplicando un helecho en un antebrazo, frente a láminas botánicas.",
  },
  {
    id: "shibari",
    number: "02",
    title: "Shibari",
    description:
      "Arte de la cuerda: nudos, ritmo y presencia, en un encuentro pausado y acordado.",
    safety: "Consentimiento y palabra de seguridad",
    detail:
      "Antes de empezar acordamos qué sí y qué no, y una palabra de seguridad que lo detiene todo al instante.",
    src: "/img/artes/02-shibari.webp",
    alt: "Ilustración de un huevo envuelto en una red de cuerda anudada, sobre una base de madera junto a un rollo de cuerda y un helecho.",
  },
  {
    id: "fotografia",
    number: "03",
    title: "Fotografía",
    description:
      "Retrato y registro del estudio, con luz cuidada y un acuerdo claro antes de cada toma.",
    safety: "Acuerdos previos, confidencial",
    detail:
      "Acordamos antes qué se fotografía y qué se publica. Nada se comparte sin tu autorización escrita.",
    src: "/img/artes/03-fotografia.webp",
    alt: "Ilustración de una cámara de formato medio sobre trípode, con softbox, plantas y un taburete frente a un fondo de estudio.",
  },
  {
    id: "sesiones-dom",
    number: "04",
    title: "Sesiones dom",
    description:
      "Acompañamiento de una dinámica de roles acordada, con tiempo definido y un marco de cuidado.",
    safety: "Límites por escrito",
    detail:
      "Roles que asumo: cuidador (tercero que vela por los límites) o dom.",
    src: "/img/artes/04-sesiones-dom.webp",
    alt: "Ilustración de un sillón tallado con un rollo de cuerda y guantes, junto a una mesa con vela, antifaz ornamental, llave y helechos.",
  },
] as const;

export function ArtesSection() {
  return (
    <section id="servicios" aria-labelledby="servicios-heading" className="scroll-mt-24">
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-12">
        <div className="text-center lg:text-left">
          <Overline>El estudio</Overline>
          <Heading as="h2" id="servicios-heading" className="mt-2 text-2xl sm:text-3xl">
            Cuatro artes
          </Heading>
          <Text size="sm" muted className="mx-auto mt-3 max-w-xl lg:mx-0">
            Tatuaje, shibari, fotografía y sesiones dom. Cada práctica tiene su cuidado; la reserva
            sigue la agenda del sitio.
          </Text>
        </div>
        <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
          <img
            src={withBasePath("/img/artes/hero-estudio.webp")}
            alt="Ilustración del estudio: un autómata con plantas sostiene musgo junto a un zorro, una cámara, un rollo de cuerda y una máquina de tatuar."
            width={900}
            height={1200}
            className="mx-auto h-auto w-full max-w-md lg:max-w-none"
          />
        </figure>
      </div>

      <ul className="m-0 mt-8 grid list-none gap-4 p-0 sm:mt-10 sm:grid-cols-2 sm:gap-6">
        {ARTES.map((arte) => (
          <li key={arte.id}>
            <article
              id={arte.id}
              aria-labelledby={`${arte.id}-heading`}
              className="flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-line bg-surface text-gris-texto"
            >
              <img
                src={withBasePath(arte.src)}
                alt={arte.alt}
                width={1200}
                height={1200}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="text-sm font-semibold tracking-[0.22em] text-botanical-strong">
                  <span className="sr-only">Módulo </span>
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
                        <span className="sr-only">Cuidado: </span>
                        {arte.safety}
                      </span>
                      <span aria-hidden="true" className="text-lg leading-none transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    {"detail" in arte && (
                      <p className="pb-2 pt-1 text-sm leading-relaxed text-botanical-strong">{arte.detail}</p>
                    )}
                  </details>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <div className="mt-8 text-center sm:mt-10">
        <ButtonLink href="#reserva" variant="botanical" size="lg">
          Reservar una sesión
        </ButtonLink>
      </div>
    </section>
  );
}
