import { IS_QA_BUILD } from "@/lib/site-path";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const GA_ID = "G-G7JXJKGCDV";
export const CONSENT_KEY = "vn-consent-v1";
export const BRAND = "aruma";

export const PREVIEW_CONSENT_KEY = "aruma-qa-consent-v1";

export function isProductionContext(): boolean {
  if (typeof window === "undefined") return false;
  if (IS_QA_BUILD) return false;
  const hostname = window.location.hostname;
  if (hostname !== "vientonorte.io" && hostname !== "www.vientonorte.io") return false;
  const pathname = window.location.pathname;
  if (/\/qa(\/|$)/.test(pathname)) return false;
  return true;
}

export function consentKey(): string {
  return isProductionContext() ? CONSENT_KEY : PREVIEW_CONSENT_KEY;
}

export function readConsent(): "granted" | "denied" | null {
  try {
    const raw = localStorage.getItem(consentKey());
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object") return null;
    if (parsed.version !== 1) return null;
    if (typeof parsed.analytics !== "boolean") return null;
    return parsed.analytics ? "granted" : "denied";
  } catch {
    return null;
  }
}

export function writeConsent(granted: boolean): void {
  try {
    const currentRaw = localStorage.getItem(consentKey());
    let keepAds = false;
    
    if (currentRaw) {
      try {
        const prevParsed = JSON.parse(currentRaw);
        if (typeof prevParsed === "object" && prevParsed.version === 1 && typeof prevParsed.ads === "boolean") {
          keepAds = prevParsed.ads;
        }
      } catch {
        // Ignore parse errors for previous data
      }
    }

    localStorage.setItem(
      consentKey(),
      JSON.stringify({
        analytics: granted,
        ads: granted ? keepAds : false,
        ts: Date.now(),
        version: 1,
      })
    );
  } catch {
    // Ignore errors in writeConsent
  }
}

export function canTrack(): boolean {
  return isProductionContext() && readConsent() === "granted";
}

const ALLOWED_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid"];
const MAX_VALUE_LENGTH = 256;
 
const UNSAFE_VALUE = /@|%40|%[01][0-9a-f]|%7f|[\u0000-\u001f\u007f]/i;

export function sanitizeUrl(href: string): string {
  try {
    const u = new URL(href);
    
    if (u.protocol !== "https:" && u.protocol !== "http:") {
      return "";
    }

    const searchParamsRaw = u.search.slice(1).split("&");
    const allowedKeys = new Set(ALLOWED_PARAMS);
    const filteredPairs: string[] = [];
    const seen = new Set<string>();

    for (const pair of searchParamsRaw) {
      if (!pair) continue;
      
      const eqIndex = pair.indexOf("=");
      if (eqIndex <= 0) continue;

      const value = pair.slice(eqIndex + 1);
      let key: string | undefined;

      try {
        key = decodeURIComponent(pair.slice(0, eqIndex)).toLowerCase();
      } catch {
        continue;
      }

      if (!key || !allowedKeys.has(key)) continue;
      
      // Check value length and safety
      if (!value || value.length > MAX_VALUE_LENGTH || UNSAFE_VALUE.test(value)) continue;

      if (seen.has(key)) continue;
      seen.add(key);

      filteredPairs.push(`${key}=${value}`);
    }

    const queryString = filteredPairs.length > 0 ? "?" + filteredPairs.join("&") : "";
    return u.origin + u.pathname + queryString;
  } catch {
    return "";
  }
}

export function safePageLocation(): string {
  return sanitizeUrl(window.location.href) || window.location.origin + window.location.pathname;
}

export function safeReferrer(): string {
  const ref = document.referrer;
  if (!ref) return "";
  
  const clean = sanitizeUrl(ref);
  if (clean) return clean;

  try {
    return new URL(ref).origin + "/";
  } catch {
    return "";
  }
}

// Solo se quitan búsquedas y valores con datos personales; el resto de la URL no se toca.
export function cleanAddressBar(): void {
  if (!isProductionContext()) return;

  const pairs = window.location.search.slice(1).split("&").filter(Boolean);
  const kept = pairs.filter((pair) => {
    const index = pair.indexOf("=");
    const key = index !== -1 ? pair.slice(0, index).toLowerCase() : pair;
    const value = index !== -1 ? pair.slice(index + 1) : "";
    return !["q", "s", "search", "query", "keyword"].includes(key) &&
           !UNSAFE_VALUE.test(value) &&
           (value.length <= MAX_VALUE_LENGTH || value.length === 0);
  });

  const query = kept.length > 0 ? "?" + kept.join("&") : "";
  if (query !== window.location.search) {
    window.history.replaceState(window.history.state, "", window.location.origin + window.location.pathname + query + window.location.hash);
  }
}

function urlFields(): Record<string, string> {
  const referrer = safeReferrer();
  return { page_location: safePageLocation(), ...(referrer ? { page_referrer: referrer } : {}) };
}

// Sin consentimiento vigente (también si se revocó en otra pestaña) no sale ningún envío de medición.
export function installSendGuard(): void {
  const w = window as unknown as { __ga4SendGuard?: boolean; __ga4Latched?: boolean };
  if (w.__ga4SendGuard) return;
  w.__ga4SendGuard = true;

  const blocked = (url: unknown) => /google-analytics\.com|analytics\.google\.com|doubleclick\.net|\/g\/collect|www\.googletagmanager\.com\/td|www\.googletagmanager\.com\/a/.test(String(url)) && (w.__ga4Latched === true || readConsent() !== "granted");

  if (window.navigator?.sendBeacon) {
    const beacon = window.navigator.sendBeacon.bind(window.navigator);
    window.navigator.sendBeacon = function (url: string | URL, data?: BodyInit | null): boolean {
      if (blocked(url)) return true;
      return beacon(url, data);
    };
  }

  if (window.fetch) {
    const send = window.fetch.bind(window);
    window.fetch = function (input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
      if (blocked(typeof input === "object" && "url" in input ? input.url : input)) {
        return Promise.resolve(new Response(null, { status: 204 }));
      }
      return send(input, init);
    };
  }
}

export function loadGa4(): boolean {
  if (!canTrack()) return false;

  cleanAddressBar();
  installSendGuard();

  // Disable existing tracking for this ID
  (window as unknown as Record<string, unknown>)["ga-disable-" + GA_ID] = false;

  // Initialize dataLayer
  window.dataLayer = window.dataLayer || [];

  // Check if script already exists
  const existingScript = document.querySelector('script[data-ga4-id]');
  
  if (existingScript) {
    // Script exists, update consent
    window.gtag?.("consent", "update", { analytics_storage: "granted" });
    return true;
  }

  // Define gtag function manually to satisfy TypeScript without external libs
  window.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  } as (...args: unknown[]) => void;

  // Set initial consent defaults
  window.gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });

  // Update to granted (since we are in production)
  window.gtag("consent", "update", { analytics_storage: "granted" });

  // Set initial event
  window.gtag("js", new Date());

  // Set page info
  window.gtag("set", {
    ...urlFields(),
    brand: BRAND
  });

  // Configure GA4
  window.gtag("config", GA_ID, {
    send_page_view: false,
    brand: BRAND,
    ...urlFields()
  });

  // Add script to head
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  script.setAttribute('data-ga4-id', GA_ID);
  document.head.appendChild(script);

  return true;
}

export function trackEvent(name: string, params: Record<string, string> = {}): void {
  if (!canTrack() || !window.gtag) return;

  const fields = urlFields();
  
  window.gtag("set", fields);
  window.gtag("event", name, { ...params, brand: BRAND, ...fields, send_to: GA_ID });
}

export function syncPageFields(): void {
  if (!canTrack() || !window.gtag) {
    return;
  }
  
  window.gtag("set", urlFields());
}

export const GOOGLE_COOKIE_RE = /^(_ga|_gid|_gat|_gcl|_gac)/;

export function clearGoogleCookies(): void {
  if (typeof document === "undefined" || typeof location === "undefined") return;
  const host = location.hostname;
  const domains: Array<string | undefined> = [undefined];
  const isIpOrLocal = host === "localhost" || /^[\d.]+$/.test(host) || host.includes(":");
  if (!isIpOrLocal) {
    domains.push(host);
    if (host.startsWith("www.")) domains.push(host.slice(4), `.${host.slice(4)}`);
    else domains.push(`.${host}`);
    const parts = host.split(".");
    if (parts.length >= 2) domains.push(`.${parts.slice(-2).join(".")}`);
  }
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!GOOGLE_COOKIE_RE.test(name)) continue;
    for (const d of domains) {
      const domainAttr = d ? `; domain=${d}` : "";
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}`;
    }
  }
}

// La recarga descarta la cola en memoria de gtag; el guardia de envíos bloquea lo que intente salir al descargar.
export function revokeGa4(): void {
  const script = document.querySelector('script[data-ga4-id]');
  (window as unknown as Record<string, unknown>)["ga-disable-" + GA_ID] = true;
  window.gtag?.("consent", "update", { analytics_storage: "denied" });

  if (isProductionContext()) clearGoogleCookies();

  if (script) {
    reloadKeepingScroll();
  }
}

export function restoreScrollAfterReload(): void {
    try {
        const scrollData = sessionStorage.getItem("aruma-reload-scroll");
        if (!scrollData) return;

        const { href, y } = JSON.parse(scrollData);
        sessionStorage.removeItem("aruma-reload-scroll");
        if (href !== window.location.href) return;

        [300, 1500].forEach(delay => {
            setTimeout(() => {
                window.scrollTo({ top: y, behavior: "instant" });
            }, delay);
        });
    } catch {}
}

// Si la página no pudo guardar su borrador, no se recarga: los envíos quedan cortados hasta la próxima carga.
export function reloadKeepingScroll(): void {
  if (window.dispatchEvent && !window.dispatchEvent(new Event("aruma:before-reload", { cancelable: true }))) {
    (window as unknown as { __ga4Latched?: boolean }).__ga4Latched = true;
    return;
  }

  try {
    sessionStorage.setItem("aruma-reload-scroll", JSON.stringify({ href: window.location.href, y: window.scrollY }));
  } catch {}
  window.location.reload();
}
