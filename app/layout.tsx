import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Figma: Inter. Se expone como --font-inter (lo consume --font-sans en el @theme).
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
import { Header, Footer, MotionProvider } from "@/lib/design-system";
import { BrandConfigProvider } from "@/lib/brand-config-context";
import { buildLocalBusinessJsonLd, buildWebSiteJsonLd } from "@/lib/json-ld";
import { IS_QA_BUILD } from "@/lib/site-path";
import { InstagramLink } from "@/components/instagram-link";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vientonorte.io/aruma";
const SITE_TITLE = "ĀRŪḾA | Tatuaje, shibari, fotografía y sesiones dom";
const SITE_DESCRIPTION =
  "Tatuaje, shibari, fotografía y sesiones dom en un espacio cuidado. Reserva online con Google Calendar, con acuerdos claros y protección de tus datos.";

// Plantilla OG de Figma (nodo 24:124, 1200×630). metadataBase la resuelve a URL absoluta.
const OG_IMAGE = {
  // metadataBase ya incluye /aruma: la ruta es relativa a él (en QA: /aruma/qa/og-aruma.png).
  url: IS_QA_BUILD ? "/qa/og-aruma.png" : "/og-aruma.png",
  width: 1200,
  height: 630,
  alt: "ĀRŪḾA — Exploración visual. Reservar ahora en vientonorte.io/aruma",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | ĀRŪḾA",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "tatuaje",
    "shibari",
    "fotografía",
    "sesiones dom",
    "reserva online",
    "Google Calendar",
    "Santiago Chile",
    "ĀRŪḾA",
    "ARUMA",
  ],
  openGraph: {
    type: "website",
    locale: "es_CL",
    url: "/",
    siteName: "ĀRŪḾA",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  robots: { index: !IS_QA_BUILD, follow: !IS_QA_BUILD },
  alternates: { canonical: "/" },
};

const structuredData = [buildLocalBusinessJsonLd(), buildWebSiteJsonLd()];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} h-full scroll-smooth antialiased`}>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        {!IS_QA_BUILD && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        )}
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-inverse focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-inverse-foreground"
        >
          Saltar al contenido principal
        </a>
        <BrandConfigProvider>
        <MotionProvider>
        <Header
          mobileFooter={<InstagramLink ariaLabel="Instagram de Arüma: @arumachile (abre en otra pestaña)" />}
          navigation={[
            { label: "Servicios", href: "/#servicios" },
            { label: "Proceso", href: "/#proceso" },
            { label: "Reservar", href: "/#reserva" },
            { label: "Ubicación", href: "/#ubicacion" },
            { label: "Design System →", href: "/brand" },
          ]}
        />
        <div className="flex-1" id="contenido">{children}</div>
        <Footer
          instagram={<InstagramLink ariaLabel="Instagram de Arüma: @arumachile (abre en otra pestaña)" />}
          links={[
            {
              title: "Servicios",
              items: [
                { label: "Tatuaje", href: "/#tatuaje" },
                { label: "Shibari", href: "/#shibari" },
                { label: "Fotografía", href: "/#fotografia" },
                { label: "Sesiones dom", href: "/#sesiones-dom" },
                { label: "Reservar sesión", href: "/#reserva" },
                { label: "Ubicación", href: "/#ubicacion" },
              ],
            },
            {
              title: "Legal",
              items: [
                { label: "Política de privacidad", href: "/privacidad" },
                { label: "Términos de uso", href: "/terminos" },
              ],
            },
          ]}
        />
        </MotionProvider>
        </BrandConfigProvider>
      </body>
    </html>
  );
}