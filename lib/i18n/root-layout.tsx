import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Header, Footer, MotionProvider } from '@/lib/design-system';
import { BrandConfigProvider } from '@/lib/brand-config-context';
import { buildLocalBusinessJsonLd, buildWebSiteJsonLd } from '@/lib/json-ld';
import { IS_QA_BUILD } from '@/lib/site-path';
import { canonicalUrl } from '@/lib/canonical';
import { buildOpenGraph, ogImage } from './open-graph';
import { LanguageSwitcher } from '@/components/language-switcher';
import { InstagramLink } from '@/components/instagram-link';
import { AnalyticsConsent } from '@/components/analytics-consent';
import { I18nProvider } from './context';
import { HTML_LANG, getDictionary, localePath, type Locale } from './dictionary';

// Figma: Inter. Se expone como --font-inter (lo consume --font-sans en el @theme).
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vientonorte.io/aruma';

export function buildMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale);
  const image = ogImage(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: '%s | ĀRŪḾA' },
    description: t.meta.description,
    keywords: t.meta.keywords,
    openGraph: buildOpenGraph(locale),
    twitter: {
      card: 'summary_large_image',
      title: t.meta.title,
      description: t.meta.description,
      images: [image.url],
    },
    robots: { index: !IS_QA_BUILD, follow: !IS_QA_BUILD },
    // Sin canonical aquí: el layout lo heredarían todas las páginas internas (y apuntarían a la home).
    // Cada página define el suyo (buildHomeAlternates / pageAlternates en lib/seo.ts).
  };
}

/** hreflang es / pt-BR / x-default (→ ES) + canonical del idioma. Va en la metadata de la home. */
export function buildHomeAlternates(locale: Locale): NonNullable<Metadata['alternates']> {
  return {
    canonical: canonicalUrl(localePath(locale, '/')),
    languages: {
      es: canonicalUrl(localePath('es', '/')),
      'pt-BR': canonicalUrl(localePath('pt', '/')),
      'x-default': canonicalUrl(localePath('es', '/')),
    },
  };
}

export function LocaleRootLayout({
  locale,
  children,
}: Readonly<{ locale: Locale; children: React.ReactNode }>) {
  const t = getDictionary(locale);
  const structuredData = [buildLocalBusinessJsonLd(locale), buildWebSiteJsonLd(locale)];
  const l = (path: string) => localePath(locale, path);

  return (
    <html lang={HTML_LANG[locale]} className={`${inter.variable} h-full scroll-smooth antialiased`}>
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
          {t.skipLink}
        </a>
        <I18nProvider locale={locale}>
          <BrandConfigProvider>
            <MotionProvider>
              <Header
                navigation={[
                  { label: t.nav.servicios, href: l('/#servicios') },
                  { label: t.nav.proceso, href: l('/#proceso') },
                  { label: t.nav.flash, href: l('/flash/') },
                  { label: t.nav.reservar, href: l('/#reserva') },
                  { label: t.nav.ubicacion, href: l('/#ubicacion') },
                  // QA I11 (PR #35): en /pt/ no se muestra el enlace «Design System →» (página técnica solo en español).
                  ...(locale === 'es' ? [{ label: t.nav.designSystem, href: '/brand' }] : []),
                ]}
                actions={<LanguageSwitcher locale={locale} />}
                mobileFooter={<InstagramLink ariaLabel={t.instagram.ariaLabel} />}
              />
              <div className="flex-1" id="contenido">
                {children}
              </div>
              <Footer
                instagram={<InstagramLink ariaLabel={t.instagram.ariaLabel} />}
                links={[
                  {
                    title: t.footer.sections.services,
                    items: [
                      { label: t.footer.links.tatuaje, href: l('/#tatuaje') },
                      { label: t.footer.links.shibari, href: l('/#shibari') },
                      { label: t.footer.links.fotografia, href: l('/#fotografia') },
                      { label: t.footer.links.sesionesDom, href: l('/#sesiones-dom') },
                      { label: t.footer.links.flash, href: l('/flash/') },
                      { label: t.footer.links.reserve, href: l('/#reserva') },
                      { label: t.footer.links.location, href: l('/#ubicacion') },
                    ],
                  },
                  {
                    title: t.footer.sections.legal,
                    items: [
                      // Páginas legales solo en español: en /pt/ se indica «(em espanhol)» + lang/hreflang es.
                      {
                        label: t.footer.links.privacy,
                        href: '/privacidad',
                        ...(locale === 'pt' ? { lang: 'es', note: t.footer.links.legalNote } : {}),
                      },
                      {
                        label: t.footer.links.terms,
                        href: '/terminos',
                        ...(locale === 'pt' ? { lang: 'es', note: t.footer.links.legalNote } : {}),
                      },
                    ],
                  },
                ]}
              />
            </MotionProvider>
          </BrandConfigProvider>
          <AnalyticsConsent locale={locale} />
        </I18nProvider>
      </body>
    </html>
  );
}
