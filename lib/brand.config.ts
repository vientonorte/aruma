/**
 * ARUMA - Configuración de marca
 *
 * Única fuente de verdad de los valores editables de la identidad:
 * colores, textos, navegación, integraciones Google y tipos de sesión.
 * La página /brand permite ajustarlos en vivo y exportar esta configuración.
 */

import {
  DEFAULT_BUSINESS_HOURS_RULES,
  DEFAULT_TIMEZONE,
  formatBusinessHours,
  type BusinessHoursRule,
} from './business-hours';
import { figmaColors } from './design-system/tokens/colors';

export type BrandColorKey = 'negro' | 'blanco' | 'gris' | 'acento';

export type SessionType = {
  id: string;
  name: string;
  description: string;
  duration: string;
  priceLabel?: string;
  /** Destaca la sesión signature en el selector de reserva. */
  featured?: boolean;
  /** URL alternativa de Google Calendar Appointments (opcional). */
  bookingUrl?: string;
};

export type StudioLocation = {
  /** Zona pública mostrada en el sitio (sin dirección exacta si se prefiere privacidad). */
  area: string;
  /** Dirección completa; solo se muestra si está definida. */
  addressLine?: string;
  /** URL de embed de Google Maps (Compartir → Insertar mapa). */
  mapsEmbedUrl?: string;
  latitude?: number;
  longitude?: number;
};

export type GoogleIntegrations = {
  calendarAppointments: boolean;
  maps: boolean;
  emailReminders: boolean;
  /** Recordatorios automáticos 24 h antes vía Google Calendar. */
  autoReminders: boolean;
};

export type BrandConfig = {
  name: string;
  tagline: string;
  version: string;
  /** Página de citas de Google Calendar donde se agendan las sesiones. */
  bookingUrl: string;
  /** Correo de contacto cuando la agenda no está disponible. */
  contactEmail?: string;
  sessionTypes: SessionType[];
  location: StudioLocation;
  google: GoogleIntegrations;
  /** Reglas canónicas — businessHours se deriva siempre desde aquí. */
  businessHoursRules: BusinessHoursRule[];
  businessHours: string;
  timezone: string;
  colors: Record<BrandColorKey, { label: string; value: string }>;
  nav: string[];
  buttons: { primary: string; secondary: string };
  project: { title: string; description: string };
  usage: { subtitle: string; caption: string };
};

export const brandConfig: BrandConfig = {
  name: 'ARUMA',
  tagline: 'Espacio para la Exploración Visual.',
  version: '2.0',
  // SPRINT ĀRŪḾA (deploy esta semana): vacío hasta cuenta tercera ĀRŪḾA +
  // páginas de reserva. No usar gaete.gaona / IGNIARUS / ANTAKUNZA como cara pública.
  // Ver SPRINT_ARUMA.md → pegar calendar.app.google/… aquí (y/o por sessionTypes).
  bookingUrl: '',
  /** Respaldo mailto cuando bookingUrl está vacío — editable en /brand */
  // SSOT con VN PUBLIC_CONTACT_EMAIL — .io tiene MX Cloudflare; .cl sin MX (QA 2026-08-04)
  contactEmail: 'contacto@vientonorte.io',
  // Orden = agendas SPRINT_ARUMA (consulta 30 · foto 90 · rigger 120).
  // bookingUrl por sesión: pegar calendar.app.google/… cuando existan (o solo global).
  sessionTypes: [
    {
      id: 'consulta',
      name: 'Consulta inicial',
      description:
        'Conoce el espacio, resuelve dudas y define qué tipo de sesión necesitas. Sin compromiso.',
      duration: '30 min',
      priceLabel: 'Gratuita',
      // bookingUrl: 'https://calendar.app.google/…',
    },
    {
      id: 'foto-intima',
      name: 'Sesión fotográfica íntima',
      description:
        'Ambiente seguro y personalizado. Fotografía auténtica adaptada a tu ritmo y comodidad.',
      duration: '90 min',
      priceLabel: 'Desde $120.000',
      // bookingUrl: 'https://calendar.app.google/…',
    },
    {
      id: 'rigger-tantra',
      name: 'Exploración Rigger / Tantra',
      description:
        'Sesión signature — Shibari y exploración corporal guiada con consentimiento y respeto absolutos.',
      duration: '120 min',
      priceLabel: 'Desde $180.000',
      featured: true,
      // bookingUrl: 'https://calendar.app.google/…',
    },
  ],
  location: {
    area: 'Santiago, Región Metropolitana, Chile',
    mapsEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3329.0!2d-70.6483!3d-33.4489!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzPCsDI2JzU2LjAiUyA3MMKwMzgnNTQuMCJX!5e0!3m2!1ses!2scl!4v1700000000000!5m2!1ses!2scl',
    latitude: -33.4489,
    longitude: -70.6483,
  },
  google: {
    calendarAppointments: true,
    maps: true,
    emailReminders: true,
    autoReminders: true,
  },
  businessHoursRules: DEFAULT_BUSINESS_HOURS_RULES,
  timezone: DEFAULT_TIMEZONE,
  businessHours: formatBusinessHours(DEFAULT_BUSINESS_HOURS_RULES, DEFAULT_TIMEZONE),
  colors: {
    negro: { label: 'Negro Principal', value: figmaColors.negro },
    blanco: { label: 'Blanco', value: figmaColors.blanco },
    gris: { label: 'Gris Texto', value: figmaColors.grisTexto },
    acento: { label: 'Acento', value: figmaColors.acento },
  },
  nav: ['INICIO', 'GALERÍA', 'SOBRE NOSOTROS', 'CONTACTO'],
  buttons: { primary: 'CONTACTAR', secondary: 'VER PROYECTOS.' },
  project: { title: "Proyecto Shibari'", description: 'Exploración de formas y texturas.' },
  usage: { subtitle: "'RIGGER / TANTRA'", caption: 'Espacio para la exploración visual.' },
};

/** @deprecated Usa resolveBookingUrlFromConfig desde brand-storage. */
export function resolveBookingUrl(session?: SessionType): string {
  return session?.bookingUrl ?? brandConfig.bookingUrl;
}