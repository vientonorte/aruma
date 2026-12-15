export const FLASH_QUOTE_EVENT = "aruma-flash-quote";

export type FlashQuote = {
  design: string;
  size: string;
  priceLabel: string;
};

function clean(value: string): string {
  return value.replace(/[\r\n<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

export function readFlashQuoteFromLocation(): FlashQuote | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const design = clean(params.get("diseno") ?? "");
  const size = clean(params.get("tamano") ?? "");
  const priceLabel = clean(params.get("precio") ?? "");
  if (!design || !size || !priceLabel) return null;
  return { design, size, priceLabel };
}

export function publishFlashQuote(quote: FlashQuote): void {
  const url = new URL(window.location.href);
  url.searchParams.set("diseno", quote.design);
  url.searchParams.set("tamano", quote.size);
  url.searchParams.set("precio", quote.priceLabel);
  url.hash = "reserva";
  window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
  window.dispatchEvent(new CustomEvent<FlashQuote>(FLASH_QUOTE_EVENT, { detail: quote }));
  document.getElementById("reserva")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
