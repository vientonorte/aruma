import { brandConfig } from './brand.config';
import { CALENDAR_BOOKING_ENABLED } from './calendar-booking';
import { toOpeningHoursSpecification } from './business-hours';
import { isValidBookingUrl } from './brand-storage';
import { INSTAGRAM_URL } from './instagram';
import { localePath, translateArea, translateSession, type Locale } from './i18n/dictionary';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vientonorte.io/aruma';
const SITE_DESCRIPTION: Record<Locale, string> = {
  es: 'Tatuaje, shibari, fotografía y sesiones dom en un espacio cuidado. Reserva por correo o Instagram, con acuerdos claros y protección de tus datos.',
  pt: 'Tatuagem, shibari, fotografia e sessões dom em um espaço cuidado. Reserva por e-mail ou Instagram, com acordos claros e proteção dos seus dados.',
};
const IN_LANGUAGE: Record<Locale, string> = { es: 'es-CL', pt: 'pt-BR' };

/** URL pública de la home en ese idioma (SITE_URL ya incluye /aruma). */
function homeUrl(locale: Locale) {
  return locale === 'es' ? SITE_URL : `${SITE_URL}${localePath(locale, '/')}`;
}

export function buildLocalBusinessJsonLd(locale: Locale = 'es') {
  const { location, sessionTypes } = brandConfig;

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ĀRŪḾA',
    description: SITE_DESCRIPTION[locale],
    inLanguage: IN_LANGUAGE[locale],
    url: homeUrl(locale),
    sameAs: [INSTAGRAM_URL],
    priceRange: '$$',
    areaServed: {
      '@type': 'AdministrativeArea',
      name: translateArea(location.area, locale),
    },
    openingHoursSpecification: toOpeningHoursSpecification(
      brandConfig.businessHoursRules,
    ),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: locale === 'pt' ? 'Sessões ĀRŪḾA' : 'Sesiones ĀRŪḾA',
      itemListElement: sessionTypes.map((raw, index) => {
        const session = translateSession(raw, locale);
        return {
        '@type': 'Offer',
        position: index + 1,
        itemOffered: {
          '@type': 'Service',
          name: session.name,
          description: session.description,
          provider: { '@type': 'LocalBusiness', name: 'ĀRŪḾA' },
        },
        };
      }),
    },
  };

  if (location.addressLine) {
    jsonLd.address = {
      '@type': 'PostalAddress',
      streetAddress: location.addressLine,
      addressLocality: 'Santiago',
      addressCountry: 'CL',
    };
  } else {
    jsonLd.address = {
      '@type': 'PostalAddress',
      addressLocality: 'Santiago',
      addressRegion: locale === 'pt' ? 'Região Metropolitana' : 'Región Metropolitana',
      addressCountry: 'CL',
    };
  }

  if (location.latitude != null && location.longitude != null) {
    jsonLd.geo = {
      '@type': 'GeoCoordinates',
      latitude: location.latitude,
      longitude: location.longitude,
    };
  }

  if (location.mapsEmbedUrl) {
    jsonLd.hasMap = location.mapsEmbedUrl.replace('/embed', '');
  }

  return jsonLd;
}

export function buildWebSiteJsonLd(locale: Locale = 'es') {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ĀRŪḾA',
    url: homeUrl(locale),
    inLanguage: IN_LANGUAGE[locale],
    description: SITE_DESCRIPTION[locale],
  };

  if (CALENDAR_BOOKING_ENABLED && isValidBookingUrl(brandConfig.bookingUrl)) {
    jsonLd.potentialAction = {
      '@type': 'ReserveAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: brandConfig.bookingUrl,
        actionPlatform: [
          'http://schema.org/DesktopWebPlatform',
          'http://schema.org/MobileWebPlatform',
        ],
      },
      result: {
        '@type': 'Reservation',
        name: locale === 'pt' ? 'Reserva de sessão' : 'Reserva de sesión',
      },
    };
  }

  return jsonLd;
}