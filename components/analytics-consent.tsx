"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { consentKey, readConsent, writeConsent, loadGa4, revokeGa4, syncPageFields, cleanAddressBar, restoreScrollAfterReload, trackEvent } from "@/lib/ga4";
import { withBasePath } from "@/lib/site-path";

const COPY = {
  es: { title: "Medición de visitas", text: "Usamos Google Analytics para saber qué páginas y diseños se miran. Solo se activa si aceptas. Tu elección vale para Arüma y vientonorte.io.", accept: "Aceptar", reject: "Rechazar", more: "Privacidad", prefs: "Preferencias de cookies" },
  pt: { title: "Medição de visitas", text: "Usamos o Google Analytics para saber quais páginas e desenhos são vistos. Só é ativado se você aceitar. Sua escolha vale para Arüma e vientonorte.io.", accept: "Aceitar", reject: "Recusar", more: "Privacidade (em espanhol)", prefs: "Preferências de cookies" }
};

export function AnalyticsConsent({ locale }: { locale: "es" | "pt" }) {
  const t = COPY[locale];
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    cleanAddressBar();
    restoreScrollAfterReload();
  }, []); // debe ir antes de los efectos que cargan GA4

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === consentKey() || e.key === null) {
        setConsent(readConsent());
      }
    };
    window.addEventListener("storage", handleStorage);

    const id = setTimeout(() => {
      setConsent(readConsent());
      setReady(true);
    }, 0);

    return () => {
      window.removeEventListener("storage", handleStorage);
      clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    const handlePageshow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        const current = readConsent();
        setConsent(current);
        if (current === "granted") {
          trackEvent("page_view");
        }
      }
    };

    window.addEventListener("pageshow", handlePageshow);

    return () => {
      window.removeEventListener("pageshow", handlePageshow);
    };
  }, []);

  useEffect(() => {
    if (consent === "denied") revokeGa4();
    if (consent !== "granted") return;

    // Cargar GA4 si no está cargado
    if (!loadGa4()) return;

    // Solo enviar page_view manual la primera vez que hay consentimiento y es una nueva ruta
    if (lastPath.current === null) {
      lastPath.current = pathname;
      trackEvent("page_view");
    } else {
      // Para cambios de ruta posteriores, solo actualizar campos sin enviar evento
      // Las navegaciones internas las cuenta la medición automática de GA4.
      syncPageFields();
      lastPath.current = pathname;
    }
  }, [consent, pathname]);

  useEffect(() => {
    // C) Dependencias [consent]
    if (consent !== "granted") return;

    const handleClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor) return;
      
      const href = anchor.getAttribute("href") ?? "";
      const designId = anchor.closest("[data-design-id]")?.getAttribute("data-design-id");

      if (designId) {
        trackEvent("quote_request", { design_id: designId });
        return;
      }

      if (href.includes("#reserva") || href.includes("calendar.app.google") || href.includes("calendar.google.com") || href.startsWith("mailto:")) {
        trackEvent("reserve_click");
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [consent]);

  useEffect(() => {
    // D) Dependencias [consent, pathname] - Flash View
    if (consent !== "granted") return;

    const seen = new Set<string>();
    
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("data-design-id");
        if (id && !seen.has(id)) {
          seen.add(id);
          trackEvent("flash_view", { design_id: id });
        }
      });
    }, { threshold: 0.5 });

    const scan = () => {
      document.querySelectorAll("[data-design-id]").forEach(el => io.observe(el));
    };

    scan();
    
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [consent]);

  const choose = (granted: boolean) => {
    writeConsent(granted);
    setConsent(granted ? "granted" : "denied");
    setOpen(false);
  };

  if (!ready) return null;

  if (consent === null || open) {
    return (
      <section 
        aria-label={t.title} 
        className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-xl rounded-2xl border border-line bg-surface p-4 text-sm text-gris-texto shadow-lg"
      >
        <p className="font-semibold">{t.title}</p>
        <p className="mt-1">{t.text}</p>
        
        <div className="mt-3 flex gap-2">
          <a href={withBasePath("/privacidad/")} className="underline">{t.more}</a>
          
          <button 
            type="button" 
            onClick={() => choose(false)}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-botanical px-4 text-sm font-semibold text-botanical focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            {t.reject}
          </button>
          
          <button 
            type="button" 
            onClick={() => choose(true)}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-botanical px-4 text-sm font-semibold text-botanical focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            {t.accept}
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="px-4 pb-4 text-center">
      <button 
        type="button" 
        onClick={() => setOpen(true)}
        className="min-h-11 text-xs underline text-muted"
      >
        {t.prefs}
      </button>
    </div>
  );
}
