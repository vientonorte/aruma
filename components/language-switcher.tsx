"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { withBasePath } from "@/lib/site-path";
import { getDictionary, localePath, type Locale } from "@/lib/i18n/dictionary";

const OPTIONS: Array<{ locale: Locale; short: string; lang: string }> = [
  { locale: "es", short: "ES", lang: "es" },
  { locale: "pt", short: "PT", lang: "pt-BR" },
];

/**
 * Selector de idioma ES/PT del header. Son enlaces reales (funcionan sin JS y con teclado: Tab + Enter);
 * conservan el #ancla actual (se completa tras hidratar y al cambiar el hash).
 */
export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const [hash, setHash] = useState("");
  // En el catálogo flash el selector lleva a la misma página en el otro idioma; en el resto, a la home (como antes).
  const pathname = usePathname() ?? "/";
  const normalized = pathname.endsWith("/") ? pathname : pathname + "/";
  const targetHref = (option: Locale): string => {
    if (normalized === "/flash/" || normalized === "/pt/flash/") return localePath(option, "/flash/");
    if (normalized === "/privacidad/" || normalized === "/pt/privacidad/") return localePath(option, "/privacidad/");
    if (normalized === "/terminos/" || normalized === "/pt/termos/") return option === "pt" ? "/pt/termos/" : "/terminos/";
    return localePath(option, "/");
  };

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <nav aria-label={t.switcher.label}>
      <ul className="m-0 flex list-none items-center gap-0.5 rounded-full border border-line p-0.5">
        {OPTIONS.map((opt) => {
          const current = opt.locale === locale;
          const label = opt.locale === "es" ? t.switcher.es : t.switcher.pt;
          return (
            <li key={opt.locale}>
              <a
                href={`${withBasePath(targetHref(opt.locale))}${hash}`}
                lang={opt.lang}
                hrefLang={opt.lang}
                aria-current={current ? "true" : undefined}
                onClick={(e) => {
                  // Lee el hash en el momento del clic (puede haber cambiado sin hashchange).
                  const h = window.location.hash;
                  if (h) e.currentTarget.href = `${withBasePath(targetHref(opt.locale))}${h}`;
                }}
                className={`inline-flex min-h-9 min-w-9 items-center justify-center rounded-full px-1.5 text-sm sm:min-h-10 sm:min-w-10 sm:px-2 font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  current
                    ? "bg-inverse text-inverse-foreground"
                    : "text-foreground hover:bg-foreground/10"
                }`}
              >
                <span aria-hidden="true">{opt.short}</span>
                <span className="sr-only">
                  {opt.short} — {label}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
