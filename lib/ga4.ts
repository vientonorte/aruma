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

export function readConsent(): "granted" | "denied" | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed === "object" && parsed.version !== 1) return null;
    if (typeof parsed.analytics !== "boolean") return null;
    return parsed.analytics ? "granted" : "denied";
  } catch {
    return null;
  }
}

export function writeConsent(granted: boolean): void {
  try {
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({
        analytics: granted,
        ads: false,
        ts: Date.now(),
        version: 1,
      })
    );
  } catch {
    // Ignore errors in writeConsent
  }
}

export function canTrack(): boolean {
  if (IS_QA_BUILD) return false;
  const hostname = window.location.hostname;
  if (hostname !== "vientonorte.io" && hostname !== "www.vientonorte.io") return false;
  const pathname = window.location.pathname;
  if (pathname.includes("/qa/")) return false;
  return readConsent() === "granted";
}

export function safePageLocation(): string {
  const origin = window.location.origin;
  let path = window.location.pathname;
  const searchParams = new URLSearchParams(window.location.search);
  
  const paramsToInclude = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid"];
  const includedParams: string[] = [];

  for (const key of paramsToInclude) {
    if (searchParams.has(key)) {
      includedParams.push(`${key}=${encodeURIComponent(searchParams.get(key)!)}`);
    }
  }

  if (includedParams.length > 0) {
    path += `?${includedParams.join("&")}`;
  }

  return origin + path;
}

export function loadGa4(): boolean {
  if (!canTrack()) return false;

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
    page_location: safePageLocation(),
    brand: BRAND
  });

  // Configure GA4
  window.gtag("config", GA_ID, {
    send_page_view: false,
    page_location: safePageLocation()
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

  const location = safePageLocation();
  
  window.gtag("set", { page_location: location });
  window.gtag("event", name, { ...params, brand: BRAND, page_location: location, send_to: GA_ID });
}

export function revokeGa4(): void {
  (window as unknown as Record<string, unknown>)["ga-disable-" + GA_ID] = true;
  window.gtag?.("consent", "update", { analytics_storage: "denied" });

  // Revoke cookies starting with _ga
  const cookies = document.cookie.split(";");
  for (const cookie of cookies) {
    const name = cookie.trim().split("=")[0];
    if (name.startsWith("_ga")) {
      // Format 1: No domain
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
      // Format 2: With current hostname
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${window.location.hostname}`;
      // Format 3: With specific domain
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.vientonorte.io`;
    }
  }
}
