"use client";

/* next/image no aplica basePath en el HTML del export estático (images.unoptimized). */
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { ButtonLink, Heading, Overline, Text } from "@/lib/design-system";
import {
  getDictionary,
  localePath,
  type CatalogItemId,
  type CatalogSeriesId,
  type Locale,
} from "@/lib/i18n/dictionary";
import { withBasePath } from "@/lib/site-path";

type View = "design" | "skin";
type FlashId = "robot-botanico" | "arbol-red" | "cabana-wifi" | "ballena-circuito";
type TattooId = FlashId | CatalogItemId;

/** Series del catálogo: Flash (repo) + series de Figma «ARUMA - TATUAJES» (página Imágenes Grok y stencils). */
const SERIES: Array<{ id: CatalogSeriesId; anchor: string; items: TattooId[] }> = [
  { id: "flash", anchor: "flash-ghibli-tech", items: ["robot-botanico", "arbol-red", "cabana-wifi", "ballena-circuito"] },
  {
    id: "minimal",
    anchor: "tatuajes-minimal",
    items: [
      "minimal-pitagoras-bhaskara",
      "minimal-penrose-feynman",
      "minimal-espiral-aurea",
      "minimal-espiral-aurea-sola",
      "minimal-composicion-vertical",
    ],
  },
  {
    id: "grabado",
    anchor: "tatuajes-grabado",
    items: ["grabado-pitagoras-bhaskara", "grabado-penrose-feynman", "ignorant-espiral-aurea"],
  },
  {
    id: "stencils",
    anchor: "tatuajes-stencils",
    items: [
      "stencil-pitagoras",
      "stencil-caja-sin-gato",
      "stencil-caja-schrodinger",
      "stencil-gato-en-bolsa",
      "stencil-cuadrados-solape",
    ],
  },
];

/** Tamaño real a 100 % (Figma «Stencils · redibujo», 1 px = 1 mm). */
const STENCIL_SIZE: Partial<Record<TattooId, string>> = {
  "stencil-pitagoras": "45 × 53 mm",
  "stencil-caja-sin-gato": "45 × 40 mm",
  "stencil-caja-schrodinger": "45 × 40 mm",
  "stencil-gato-en-bolsa": "50 × 44 mm",
  "stencil-cuadrados-solape": "40 × 45 mm",
};

const WIDTHS = [432, 648, 864] as const;
const SIZES = "(min-width: 1184px) 357px, (min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw";

function isFlash(id: TattooId): id is FlashId {
  return SERIES[0].items.includes(id);
}

function folderFor(id: TattooId, view: View) {
  if (view === "skin") return "tatuajes-piel";
  return isFlash(id) ? "flash-ghibli-tech" : "tatuajes-catalogo";
}

function srcFor(id: TattooId, view: View, width: number) {
  return withBasePath("/img/" + folderFor(id, view) + "/" + id + "-" + width + ".webp");
}

function srcSet(id: TattooId, view: View) {
  return WIDTHS.map((w) => srcFor(id, view, w) + " " + w + "w").join(", ");
}

const pill =
  "inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors";
const pillOn = "border-botanical bg-botanical text-white";
const pillOff = "border-line bg-surface text-gris-texto hover:border-line-strong";
const seg = "min-h-10 flex-1 rounded-full px-3 text-xs font-medium transition-colors";

export function TatuajesCatalogoSection({ locale = "es" }: { locale?: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.catalog;
  const flash = dict.flash;
  const [filter, setFilter] = useState<CatalogSeriesId | "all">("all");
  const [view, setView] = useState<View>("design");
  const [overrides, setOverrides] = useState<Partial<Record<TattooId, View>>>({});

  const setGlobalView = (next: View) => {
    setView(next);
    setOverrides({});
  };

  const textFor = (id: TattooId) => (isFlash(id) ? flash.items[id] : t.items[id]);

  return (
    <section id="tatuajes" aria-labelledby="tatuajes-heading" className="scroll-mt-24">
      <div className="text-center lg:text-left">
        <Overline>{t.overline}</Overline>
        <Heading as="h2" id="tatuajes-heading" className="mt-2 text-2xl sm:text-3xl">
          {t.heading}
        </Heading>
        <Text size="sm" muted className="mx-auto mt-3 max-w-xl lg:mx-0">
          {t.intro}
        </Text>
      </div>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label={t.filterLabel} className="flex flex-wrap justify-center gap-2 lg:justify-start">
          {(["all", ...SERIES.map((s) => s.id)] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={pill + " " + (filter === id ? pillOn : pillOff)}
            >
              {id === "all" ? t.filterAll : t.series[id].short}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label={t.viewLabel}
          className="mx-auto flex w-full max-w-sm gap-1 rounded-full border border-line bg-surface p-1 lg:mx-0 lg:w-auto"
        >
          {(["design", "skin"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setGlobalView(v)}
              className={"min-h-10 flex-1 rounded-full px-4 text-sm font-medium transition-colors " + (view === v ? pillOn : "text-gris-texto")}
            >
              {v === "design" ? t.viewDesign : t.viewSkin}
            </button>
          ))}
        </div>
      </div>
      <Text size="sm" muted className="mt-3 text-center lg:text-left">
        {t.skinNote}
      </Text>

      {SERIES.filter((s) => filter === "all" || filter === s.id).map((series) => (
        <div key={series.id} id={series.anchor} className="mt-10 scroll-mt-24 sm:mt-12">
          <Heading as="h3" id={series.anchor + "-heading"} className="text-xl font-semibold sm:text-2xl">
            {t.series[series.id].title}
          </Heading>
          <Text size="sm" muted className="mt-2 max-w-2xl">
            {series.id === "flash" ? flash.intro.replace("{amount}", flash.amount) : t.series[series.id].description}
          </Text>
          {series.id === "flash" && (
            <p className="mt-3">
              <a
                href={withBasePath(localePath(locale, "/flash/"))}
                className="inline-flex min-h-11 items-center rounded px-1 font-medium text-botanical-strong underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                {flash.catalogLink}
              </a>
            </p>
          )}

          <ul
            aria-labelledby={series.anchor + "-heading"}
            className="m-0 mt-6 grid list-none gap-4 p-0 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
          >
            {series.items.map((id) => {
              const item = textFor(id);
              const current = overrides[id] ?? view;
              const size = STENCIL_SIZE[id];
              return (
                <li key={id}>
                  <article
                    id={id}
                    aria-labelledby={id + "-heading"}
                    className="flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-line bg-surface text-gris-texto"
                  >
                    <figure className="relative m-0">
                      <img
                        key={current}
                        src={srcFor(id, current, 864)}
                        srcSet={srcSet(id, current)}
                        sizes={SIZES}
                        alt={
                          current === "skin"
                            ? t.skinAlt.replace("{title}", item.title).replace("{placement}", t.placements[id])
                            : item.alt
                        }
                        width={864}
                        height={1152}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[3/4] w-full bg-surface object-cover"
                      />
                      {current === "skin" && (
                        <figcaption className="absolute bottom-3 left-3 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-gris-texto">
                          {t.skinBadge}
                        </figcaption>
                      )}
                    </figure>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <Heading as="h4" id={id + "-heading"} className="text-lg font-semibold tracking-wide text-gris-texto">
                        {item.title}
                      </Heading>
                      {series.id === "flash" && (
                        <p className="mt-1 text-sm font-medium text-gris-texto">
                          <span className="sr-only">{flash.priceSr}</span>
                          {flash.price}
                        </p>
                      )}
                      {size && <p className="mt-1 text-sm text-gris-texto">{t.realSize.replace("{size}", size)}</p>}
                      <div
                        role="group"
                        aria-label={t.cardViewLabel.replace("{title}", item.title)}
                        className="mt-4 flex gap-1 rounded-full border border-line bg-surface p-1"
                      >
                        {(["design", "skin"] as const).map((v) => (
                          <button
                            key={v}
                            type="button"
                            aria-pressed={current === v}
                            onClick={() => setOverrides((o) => ({ ...o, [id]: v }))}
                            className={seg + " " + (current === v ? pillOn : "text-gris-texto")}
                          >
                            {v === "design" ? (series.id === "stencils" ? t.viewStencil : t.viewDesign) : t.viewSkin}
                          </button>
                        ))}
                      </div>
                      <div className="mt-auto pt-4">
                        <ButtonLink href="#reserva" variant="botanical" size="md" className="w-full">
                          {flash.reserve}
                          <span className="sr-only"> {item.title}</span>
                        </ButtonLink>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
