import { brandConfig } from './brand.config';
import { toOpeningHoursSpecification } from './business-hours';
import { isValidBookingUrl } from './brand-storage';
import { INSTAGRAM_URL } from './instagram';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vientonorte.io/aruma';
const SITE_DESCRIPTION =
  'Tatuaje, shibari, fotografía y sesiones dom en un espacio cuidado. Reserva online, con acuerdos claros y protección de tus datos.';

export function buildLocalBusinessJsonLd() {
  const { location, sessionTypes } = brandConfig;

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'ĀRŪḾA',
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    sameAs: [INSTAGRAM_URL],
    priceRange: '$$',
    areaServed: {
      '@type': 'AdministrativeArea',
      name: location.area,
    },
    openingHoursSpecification: toOpeningHoursSpecification(
      brandConfig.businessHoursRules,
    ),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Sesiones ĀRŪḾA',
      itemListElement: sessionTypes.map((session, index) => ({
        '@type': 'Offer',
        position: index + 1,
        itemOffered: {
          '@type': 'Service',
          name: session.name,
          description: session.description,
          provider: { '@type': 'LocalBusiness', name: 'ĀRŪḾA' },
        },
      })),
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
      addressRegion: 'Región Metropolitana',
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

export function buildWebSiteJsonLd() {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ĀRŪḾA',
    url: SITE_URL,
    description: SITE_DESCRIPTION,
  };

  if (isValidBookingUrl(brandConfig.bookingUrl)) {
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
        name: 'Reserva de sesión',
      },
    };
  }

  return jsonLd;
}