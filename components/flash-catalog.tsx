"use client";

/* next/image no aplica basePath en el HTML del export estático (images.unoptimized). */
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import { basePriceLabel, flashItems, flashThemes, formatSize, quoteMailto } from "@/lib/flash";
import { fill, getDictionary, localePath, type Locale } from "@/lib/i18n/dictionary";
import { FlashQuoteChannels } from "@/components/flash-quote-channels";
import { withBasePath } from "@/lib/site-path";

/** Tarjetas por «página»: el HTML inicial trae solo estas; el resto se muestra con «Mostrar más» (múltiplo de 2, 3 y 4 columnas). */
const PAGE_SIZE = 48;

const pill =
  "inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const pillOn = "border-botanical bg-botanical text-white";
const pillOff = "border-line bg-surface text-gris-texto hover:border-line-strong";
const action =
  "inline-flex h-11 items-center justify-center rounded-full bg-botanical px-4 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-botanical-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Filtros por tema + grilla paginada del catálogo flash. Los datos (public/flash/catalog.json) van
 * en el bundle del cliente y el HTML estático trae solo la primera página: así la página pesa poco
 * aunque el catálogo tenga cientos de diseños.
 */
export function FlashCatalog({ locale, email }: { locale: Locale; email: string }) {
  const t = getDictionary(locale);
  const f = t.flashCatalog;
  const price = basePriceLabel(locale);
  const reservaHref = withBasePath(localePath(locale, "/#reserva"));
  const themes = useMemo(() => flashThemes(locale), [locale]);

  const [active, setActive] = useState("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const focusIndex = useRef<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const filtered = useMemo(
    () => (active === "all" ? flashItems : flashItems.filter((i) => i.theme === active)),
    [active],
  );
  const shown = filtered.slice(0, visible);
  const options = [{ id: "all", label: f.filterAll, count: flashItems.length }, ...themes];

  // «Mostrar más»: el foco pasa a la primera tarjeta nueva (si no, quedaría en un botón que se movió).
  useEffect(() => {
    if (focusIndex.current === null) return;
    listRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-flash-quote]")[focusIndex.current]?.focus();
    focusIndex.current = null;
  }, [visible]);

  return (
    <>
      <div role="group" aria-label={f.filterLabel} className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={active === o.id}
            onClick={() => {
              setActive(o.id);
              setVisible(PAGE_SIZE);
            }}
            className={pill + " " + (active === o.id ? pillOn : pillOff)}
          >
            {o.label} <span className="ml-1 text-xs opacity-90">({o.count})</span>
          </button>
        ))}
      </div>
      <p role="status" aria-live="polite" className="mt-4 text-sm text-gris-texto">
        {fill(f.showing, { shown: shown.length, total: filtered.length })}
      </p>

      <ul ref={listRef} className="m-0 mt-6 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {shown.map((item) => {
          const title = locale === "pt" ? item.name_pt : item.name_es;
          const size = formatSize(item.size);
          return (
            <li key={item.id} data-theme={item.theme} data-design-id={item.id} data-ref={item.ref}>
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface text-gris-texto">
                <figure className="m-0 bg-white">
                  <img
                    src={withBasePath("/" + item.image)}
                    alt={locale === "pt" ? item.alt_pt : item.alt_es}
                    width={240}
                    height={240}
                    loading="lazy"
                    decoding="async"
                    className="aspect-square w-full object-contain"
                  />
                </figure>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <p className="text-sm font-semibold leading-snug">{title}</p>
                  {/* La misma referencia corta va en la tarjeta y en el correo de cotización. */}
                  <p className="mt-0.5 whitespace-nowrap text-[0.6875rem] tracking-wide text-muted">
                    {f.refLabel} <span className="font-medium">{item.ref}</span>
                  </p>
                  {size && <p className="mt-1 text-xs">{fill(f.refSize, { size })}</p>}
                  <p className="mt-1 text-sm font-medium">
                    <span className="sr-only">{t.flash.priceSr}</span>
                    {price}
                  </p>
                  <div className="mt-auto pt-3">
                    <a data-flash-quote href={email ? quoteMailto(email, item, locale) : reservaHref} className={action + " w-full"}>
                      {f.quote}
                      <span className="sr-only">{fill(f.quoteSr, { title })}</span>
                    </a>
                    <FlashQuoteChannels item={item} locale={locale} email={email} />
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {filtered.length > shown.length && (
        <div className="mt-8 text-center">
          <button
            type="button"
            className={action + " min-w-48"}
            onClick={() => {
              focusIndex.current = shown.length;
              setVisible((v) => v + PAGE_SIZE);
            }}
          >
            {fill(f.showMore, { n: Math.min(PAGE_SIZE, filtered.length - shown.length) })}
          </button>
        </div>
      )}
    </>
  );
}
