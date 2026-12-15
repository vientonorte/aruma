"use client";

import { useMemo, useState } from "react";
import catalog from "@/content/flash-catalog.json";
import { publishFlashQuote } from "@/lib/flash-quote";

type Lang = "es" | "pt";

type Price = { id: string; label: string; clp: number };
type Theme = { id: string; label: { es: string; pt: string } };
type Design = {
  id: string;
  name: string;
  theme: string;
  image: string | null;
};

const prices = catalog.prices as Price[];
const themes = catalog.themes as Theme[];
const designs = catalog.designs as Design[];

const copy = {
  es: {
    kicker: "Flash",
    title: "Catálogo flash",
    lede: "Elige un diseño y el tamaño. Cotizar abre la reserva con esos datos ya puestos.",
    lang: "Idioma",
    theme: "Tema",
    all: "Todos",
    size: "Tamaño",
    quote: "Cotizar",
    count: (n: number) => (n === 1 ? "1 diseño" : `${n} diseños`),
  },
  pt: {
    kicker: "Flash",
    title: "Catálogo flash",
    lede: "Escolha um desenho e o tamanho. Orçar abre a reserva com esses dados já preenchidos.",
    lang: "Idioma",
    theme: "Tema",
    all: "Todos",
    size: "Tamanho",
    quote: "Orçar",
    count: (n: number) => (n === 1 ? "1 desenho" : `${n} desenhos`),
  },
} as const;

const money = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

export function FlashCatalog() {
  const [lang, setLang] = useState<Lang>("es");
  const [theme, setTheme] = useState("todos");
  const [sizeById, setSizeById] = useState<Record<string, string>>({});
  const text = copy[lang];

  const visible = useMemo(
    () => (theme === "todos" ? designs : designs.filter((design) => design.theme === theme)),
    [theme],
  );

  const themeLabel = (id: string) => themes.find((item) => item.id === id)?.label[lang] ?? id;

  return (
    <section id="catalogo" aria-labelledby="catalogo-heading" className="scroll-mt-28">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#3D9461]">{text.kicker}</p>
          <h2 id="catalogo-heading" className="mt-2 text-2xl font-semibold text-[#F5F5F7] sm:text-3xl">
            {text.title}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-[#86868B]">{text.lede}</p>
        </div>
        <div className="flex items-center gap-2" role="group" aria-label={text.lang}>
          {(["es", "pt"] as const).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => setLang(code)}
              className={`min-h-11 rounded-full px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F7] ${
                lang === code
                  ? "bg-[#3D9461] text-[#F5F5F7]"
                  : "border border-[#2F2F31] text-[#86868B] hover:text-[#F5F5F7]"
              }`}
            >
              {code === "es" ? "Español" : "Português"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label={text.theme}>
        <FilterButton pressed={theme === "todos"} onClick={() => setTheme("todos")}>
          {text.all}
        </FilterButton>
        {themes.map((item) => (
          <FilterButton key={item.id} pressed={theme === item.id} onClick={() => setTheme(item.id)}>
            {item.label[lang]}
          </FilterButton>
        ))}
      </div>
      <p className="mt-4 text-sm text-[#86868B]" aria-live="polite">
        {text.count(visible.length)}
      </p>

      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((design) => {
          const sizeId = sizeById[design.id] ?? prices[0].id;
          const size = prices.find((price) => price.id === sizeId) ?? prices[0];
          return (
            <li
              key={design.id}
              className="flex flex-col rounded-2xl border border-[#2F2F31] bg-[#0A0A0A]/40 p-4 [content-visibility:auto]"
            >
              <h3 className="text-lg font-semibold text-[#F5F5F7]">{design.name}</h3>
              <p className="mt-1 text-sm text-[#86868B]">{themeLabel(design.theme)}</p>
              <fieldset className="mt-4">
                <legend className="text-xs font-medium uppercase tracking-wide text-[#86868B]">
                  {text.size}
                </legend>
                <div className="mt-2 grid gap-2">
                  {prices.map((price) => {
                    const inputId = `${design.id}-${price.id}`;
                    const selected = price.id === size.id;
                    return (
                      <label
                        key={price.id}
                        htmlFor={inputId}
                        className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 text-sm ${
                          selected
                            ? "border-[#3D9461] bg-[#3D9461]/10 text-[#F5F5F7]"
                            : "border-[#2F2F31] text-[#C7C7CC]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            id={inputId}
                            type="radio"
                            name={`tamano-${design.id}`}
                            value={price.id}
                            checked={selected}
                            onChange={() =>
                              setSizeById((current) => ({ ...current, [design.id]: price.id }))
                            }
                            className="h-4 w-4 accent-[#3D9461]"
                          />
                          {price.label}
                        </span>
                        <span className="font-medium text-[#3D9461]">{money.format(price.clp)}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <button
                type="button"
                className="mt-4 min-h-11 rounded-full bg-[#3D9461] px-4 text-sm font-semibold text-[#F5F5F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F7]"
                onClick={() =>
                  publishFlashQuote({
                    design: design.name,
                    size: size.label,
                    priceLabel: money.format(size.clp),
                  })
                }
              >
                {text.quote}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function FilterButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-11 rounded-full px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F7] ${
        pressed
          ? "bg-[#F5F5F7] text-[#0A0A0A]"
          : "border border-[#2F2F31] text-[#86868B] hover:text-[#F5F5F7]"
      }`}
    >
      {children}
    </button>
  );
}
