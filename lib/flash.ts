import catalogJson from "@/public/flash/catalog.json";
import configJson from "@/public/flash/config.json";
import { fill, getDictionary, type Locale } from "@/lib/i18n/dictionary";

export interface FlashItem {
  id: string;
  theme: string;
  image: string;
  size: { w_mm: number; h_mm: number } | null;
  name_es: string;
  name_pt: string;
  alt_es: string;
  alt_pt: string;
  /** Referencia corta estable, p. ej. «BOT-001». */
  ref: string;
}

interface FlashConfig {
  price: {
    currency: string;
    base: number;
    display: Record<Locale, string>;
    tiers: Array<{ max_mm: number; price: number }>;
  };
  themes: Record<string, Record<Locale, string>>;
}

export const flashItems = catalogJson as FlashItem[];
export const flashConfig = configJson as FlashConfig;

/** 15000 → «15.000» (sin depender de Intl/ICU del entorno de build). */
function grouped(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Importe en pesos con moneda: «$15.000 CLP» en ES y PT (QA PR #41). */
export function formatAmount(n: number): string {
  return "$" + grouped(n) + " " + flashConfig.price.currency;
}

/** «desde $15.000 CLP» / «a partir de $15.000 CLP». */
export function basePriceLabel(locale: Locale): string {
  return fill(flashConfig.price.display[locale], { amount: formatAmount(flashConfig.price.base) });
}

/** «32,7 × 50 mm» (coma decimal en es y pt). */
export function formatSize(size: FlashItem["size"]): string | null {
  if (!size) return null;
  const f = (n: number) => String(n).replace(".", ",");
  return f(size.w_mm) + " × " + f(size.h_mm) + " mm";
}

export function themeLabel(theme: string, locale: Locale): string {
  return flashConfig.themes[theme]?.[locale] ?? theme;
}

/** Temas en el orden en que aparecen en el catálogo, con su cantidad. */
export function flashThemes(locale: Locale): Array<{ id: string; label: string; count: number }> {
  const counts = new Map<string, number>();
  for (const i of flashItems) counts.set(i.theme, (counts.get(i.theme) ?? 0) + 1);
  return [...counts].map(([id, count]) => ({ id, label: themeLabel(id, locale), count }));
}

export const quoteFieldLabels: Record<Locale, string[]> = {
  es: ["Zona del cuerpo:", "Tamaño deseado:", "Días/horarios preferidos:", "Teléfono/WhatsApp:"],
  pt: ["Zona do corpo:", "Tamanho desejado:", "Dias/horários preferidos:", "Telefone/WhatsApp:"],
};

/** Inserta en el mensaje los datos que la persona escribió en el formulario. */
export function fillQuote(body: string, labels: string[], values: string[]): string {
  return body
    .split("\r\n")
    .map((line) => {
      const i = labels.indexOf(line);
      const value = i >= 0 ? (values[i] ?? "").trim() : "";
      return value ? line + " " + value : line;
    })
    .join("\r\n");
}

/**
 * Correo de cotización con el diseño, su tamaño de referencia y el precio base ya escritos.
 * Cuerpo corto a propósito: va repetido en cada tarjeta y pesa en el HTML.
 */
export function quoteMessage(item: FlashItem, locale: Locale): { subject: string; body: string } {
  const t = getDictionary(locale);
  const f = t.flashCatalog;
  const m = t.mailto;
  const title = locale === "pt" ? item.name_pt : item.name_es;
  const size = formatSize(item.size);

  const bodyLines: string[] = [
    m.greeting,
    "",
    fill(f.mailtoWant, { title, id: item.ref }),
    ...(size ? [fill(f.mailtoSize, { size })] : []),
    fill(f.mailtoPrice, { price: basePriceLabel(locale) }),
    "",
    ...quoteFieldLabels[locale],
    "",
    m.thanks,
    "",
    m.signoff,
    "",
  ];

  const body = bodyLines.join("\r\n");
  const subject = fill(f.mailtoSubject, { title, id: item.ref });

  return { subject, body };
}

export function quoteMailto(email: string, item: FlashItem, locale: Locale): string {
  const { subject, body } = quoteMessage(item, locale);
  // RFC 6068: espacios como %20 (igual que la reserva del home).
  return "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}
