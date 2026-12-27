/**
 * ARUMA - Diccionario de textos (es / pt-BR)
 *
 * Única fuente de los textos visibles del sitio público. Los componentes existentes
 * (Hero, ArtesSection, GoogleBookingPanel, GoogleMapsSection, Header, Footer…) leen de aquí;
 * no hay componentes duplicados por idioma.
 *
 * - `es` es el idioma por defecto (ruta /aruma/). `pt` es pt-BR para turistas brasileños (ruta /aruma/pt/).
 * - Los anclas (#servicios, #proceso, #reserva, #ubicacion) son iguales en ambos idiomas.
 * - Tono sobrio, no explícito; portugués brasileño natural, no literal.
 * - NO traducido a propósito (pendiente de confirmar con I11): franja técnica (v2.0 STABLE, WCAG,
 *   integraciones), enlace «Design System →», y las páginas /privacidad y /terminos (solo en español).
 */

export type Locale = 'es' | 'pt';

export const LOCALES: readonly Locale[] = ['es', 'pt'] as const;
export const DEFAULT_LOCALE: Locale = 'es';

/** Valor del atributo lang de <html>. */
export const HTML_LANG: Record<Locale, string> = { es: 'es-CL', pt: 'pt-BR' };
/** Locale de Open Graph. */
export const OG_LOCALE: Record<Locale, string> = { es: 'es_CL', pt: 'pt_BR' };

export interface ArteText {
  title: string;
  description: string;
  safety: string;
  /** Contenido del <details>. */
  detail?: string;
  alt: string;
}

export interface SessionText {
  name: string;
  description: string;
  priceLabel?: string;
}


export type CatalogSeriesId = 'flash' | 'minimal' | 'grabado' | 'stencils';
export type CatalogItemId =
  | 'minimal-pitagoras-bhaskara'
  | 'minimal-penrose-feynman'
  | 'minimal-espiral-aurea'
  | 'minimal-espiral-aurea-sola'
  | 'minimal-composicion-vertical'
  | 'grabado-pitagoras-bhaskara'
  | 'grabado-penrose-feynman'
  | 'ignorant-espiral-aurea'
  | 'stencil-pitagoras'
  | 'stencil-caja-sin-gato'
  | 'stencil-caja-schrodinger'
  | 'stencil-gato-en-bolsa'
  | 'stencil-cuadrados-solape';
type CatalogPlacementId = CatalogItemId | 'robot-botanico' | 'arbol-red' | 'cabana-wifi' | 'ballena-circuito';

export interface Dictionary {
  meta: { title: string; description: string; keywords: string[]; ogAlt: string };
  skipLink: string;
  nav: { servicios: string; proceso: string; reservar: string; ubicacion: string; designSystem: string; flash: string };
  header: {
    navMain: string;
    navMobile: string;
    openMenu: string;
    closeMenu: string;
    closeBackdrop: string;
  };
  switcher: { label: string; es: string; pt: string };
  hero: {
    titlePrefix: string;
    title: string;
    description: string;
    imageAlt: string;
    primary: string;
    secondary: string;
    band: string;
    url: string;
  };
  artes: {
    overline: string;
    heading: string;
    intro: string;
    figureAlt: string;
    moduleSr: string;
    careSr: string;
    reserve: string;
    items: Record<'tatuaje' | 'shibari' | 'fotografia' | 'sesiones-dom', ArteText>;
  };
  flash: {
    overline: string;
    heading: string;
    intro: string; // «{amount}» se reemplaza
    amount: string;
    price: string;
    priceSr: string;
    reserve: string;
    catalogLink: string;
    items: Record<'robot-botanico' | 'arbol-red' | 'cabana-wifi' | 'ballena-circuito', { title: string; alt: string }>;
  };
  catalog: {
    overline: string;
    heading: string;
    intro: string;
    filterLabel: string;
    filterAll: string;
    viewLabel: string;
    viewDesign: string;
    viewStencil: string;
    viewSkin: string;
    cardViewLabel: string; // «{title}»
    skinBadge: string;
    skinNote: string;
    skinAlt: string; // «{title}», «{placement}»
    realSize: string; // «{size}»
    series: Record<CatalogSeriesId, { short: string; title: string; description: string }>;
    items: Record<CatalogItemId, { title: string; alt: string }>;
    placements: Record<CatalogPlacementId, string>;
  };
  process: {
    overline: string;
    heading: string;
    stepLabel: string;
    steps: Array<{ step: string; title: string; description: string }>;
  };
  reserva: { overline: string; heading: string; text: string };
  booking: {
    step1: string;
    heading: string;
    intro: string;
    fieldsetLabel: string;
    legend: string;
    step2: string;
    step2Ready: string;
    step2Pending: string;
    continueCalendar: string;
    troubleCalendar: string; // «{email}» se reemplaza
    writeToBook: string;
    opensNewTab: string; // «{hours}» se reemplaza
    benefitsLabel: string;
    benefits: Array<{ title: string; description: string }>;
    sessions: Record<string, SessionText>;
  };
  mailto: {
    subject: string; // «{session}»
    greeting: string;
    wantToBook: string; // «{session}»
    leaveData: string;
    name: string;
    schedule: string;
    phone: string;
    idea: string;
    notes: string;
    thanks: string;
    signoff: string;
    fallbackSession: string;
  };
  maps: {
    overline: string;
    heading: string;
    zone: string; // «{area}»
    openMaps: string;
    showMap: string;
    iframeTitle: string; // «{area}»
    soon: string;
    areaOverrides: Record<string, string>;
  };
  hours: {
    days: [string, string, string, string, string, string, string];
    range: string; // «{start}» «{end}»
    tbc: string;
    tzChile: string;
    tzOther: string; // «{tz}»
  };
  footer: {
    tagline: string;
    sections: { services: string; legal: string };
    links: {
      tatuaje: string;
      shibari: string;
      fotografia: string;
      sesionesDom: string;
      reserve: string;
      location: string;
      privacy: string;
      terms: string;
      flash: string;
      /** Nota junto a los legales en /pt/ (están solo en español). */
      legalNote: string;
    };
    rights: string; // «{year}»
  };
  flashCatalog: {
    metaTitle: string;
    metaDescription: string; // «{count}»
    overline: string;
    heading: string;
    intro: string;
    priceNote: string;
    tiersTitle: string;
    tierRow: string; // «{size}», «{price}»
    filterLabel: string;
    filterAll: string;
    showing: string; // «{shown}», «{total}»
    showMore: string; // «{n}»
    quote: string;
    quoteSr: string; // «{title}»
    refSize: string; // «{size}»
    refLabel: string;
    refNote: string;
    reserveHeading: string;
    reserveLink: string;
    backHome: string;
    mailtoSubject: string; // «{title}», «{id}»
    mailtoWant: string; // «{title}», «{id}»
    mailtoSize: string; // «{size}»
    mailtoPrice: string; // «{price}»
  };
  instagram: {
    /** Nombre accesible del enlace @arumachile (incluye el texto visible, WCAG 2.5.3). */
    ariaLabel: string;
    /** Línea alternativa en la sección de reserva. */
    bookingLine: string;
  };
}

const es: Dictionary = {
  meta: {
    title: 'ĀRŪḾA | Tatuaje, shibari, fotografía y sesiones dom',
    description:
      'Tatuaje, shibari, fotografía y sesiones dom en un espacio cuidado. Reserva online con Google Calendar, con acuerdos claros y protección de tus datos.',
    keywords: [
      'tatuaje',
      'shibari',
      'fotografía',
      'sesiones dom',
      'reserva online',
      'Google Calendar',
      'Santiago Chile',
      'ĀRŪḾA',
      'ARUMA',
    ],
    ogAlt: 'ĀRŪḾA — Exploración visual. Reservar ahora en vientonorte.io/aruma',
  },
  skipLink: 'Saltar al contenido principal',
  nav: {
    servicios: 'Servicios',
    proceso: 'Proceso',
    reservar: 'Reservar',
    ubicacion: 'Ubicación',
    designSystem: 'Design System →',
    flash: 'Catálogo flash',
  },
  header: {
    navMain: 'Navegación principal',
    navMobile: 'Navegación móvil',
    openMenu: 'Abrir menú de navegación',
    closeMenu: 'Cerrar menú de navegación',
    closeBackdrop: 'Cerrar menú',
  },
  switcher: { label: 'Idioma', es: 'Español', pt: 'Português' },
  hero: {
    titlePrefix: 'ĀRŪḾA —',
    title: 'Exploración visual.',
    description:
      'Tatuaje, shibari, fotografía y sesiones dom en un espacio cuidado. Reserva en tus términos, con acuerdos claros y protección de tus datos.',
    imageAlt:
      'Ilustración del estudio: un autómata con plantas sostiene musgo junto a un zorro, una cámara, un rollo de cuerda y una máquina de tatuar.',
    primary: 'Reservar ahora',
    secondary: 'Ver las cuatro artes',
    band: 'Reservar ahora',
    url: 'vientonorte.io/aruma',
  },
  artes: {
    overline: 'El estudio',
    heading: 'Cuatro artes',
    intro:
      'Tatuaje, shibari, fotografía y sesiones dom. Cada práctica tiene su cuidado; la reserva sigue la agenda del sitio.',
    figureAlt:
      'Ilustración del estudio: un autómata con plantas sostiene musgo junto a un zorro, una cámara, un rollo de cuerda y una máquina de tatuar.',
    moduleSr: 'Módulo ',
    careSr: 'Cuidado: ',
    reserve: 'Reservar una sesión',
    items: {
      tatuaje: {
        title: 'Tatuaje',
        description:
          'Dibujo permanente sobre la piel, con motivos botánicos y tiempo para cuidar el proceso.',
        safety: 'Material estéril, un solo uso',
        detail:
          'Agujas y cartuchos nuevos en cada sesión, abiertos frente a ti. El diseño se conversa antes y los cuidados quedan por escrito.',
        alt: 'Ilustración de un tatuador con delantal y guantes aplicando un helecho en un antebrazo, frente a láminas botánicas.',
      },
      shibari: {
        title: 'Shibari',
        description: 'Arte de la cuerda: nudos, ritmo y presencia, en un encuentro pausado y acordado.',
        safety: 'Consentimiento y palabra de seguridad',
        detail:
          'Antes de empezar acordamos qué sí y qué no, y una palabra de seguridad que lo detiene todo al instante.',
        alt: 'Ilustración de un huevo envuelto en una red de cuerda anudada, sobre una base de madera junto a un rollo de cuerda y un helecho.',
      },
      fotografia: {
        title: 'Fotografía',
        description:
          'Retrato y registro del estudio, con luz cuidada y un acuerdo claro antes de cada toma.',
        safety: 'Acuerdos previos, confidencial',
        detail:
          'Acordamos antes qué se fotografía y qué se publica. Nada se comparte sin tu autorización escrita.',
        alt: 'Ilustración de una cámara de formato medio sobre trípode, con softbox, plantas y un taburete frente a un fondo de estudio.',
      },
      'sesiones-dom': {
        title: 'Sesiones dom',
        description:
          'Acompañamiento de una dinámica de roles acordada, con tiempo definido y un marco de cuidado.',
        safety: 'Límites por escrito',
        detail: 'Roles que asumo: cuidador (tercero que vela por los límites) o dom.',
        alt: 'Ilustración de un sillón tallado con un rollo de cuerda y guantes, junto a una mesa con vela, antifaz ornamental, llave y helechos.',
      },
    },
  },
  flash: {
    overline: 'Flash reservable',
    heading: 'Flash Ghibli-tech',
    intro:
      'Diseños de práctica listos para agendar: café, tech, física y ciencias, en grabado a línea. La serie completa sale {amount}. La reserva sigue la agenda del sitio.',
    amount: '$180.000',
    price: 'Serie completa $180.000',
    priceSr: 'Precio: ',
    reserve: 'Reservar una sesión',
    catalogLink: 'Ver el catálogo flash completo',
    items: {
      'robot-botanico': {
        title: 'Autómata y zorro',
        alt: 'Grabado a línea de un autómata cubierto de helechos y enredaderas que sostiene un brote entre las manos, arrodillado junto a un zorro.',
      },
      'arbol-red': {
        title: 'Árbol en red',
        alt: 'Grabado a línea de una persona con capa y el cabello al viento, de pie en una loma, contemplando un árbol cuyas ramas forman una red de nodos.',
      },
      'cabana-wifi': {
        title: 'Cabaña y señal',
        alt: 'Grabado a línea de una cabaña en una colina: un gato mira un portátil en la ventana redonda, con una señal inalámbrica, una chimenea y una bicicleta junto al camino.',
      },
      'ballena-circuito': {
        title: 'Ballena y circuito',
        alt: 'Grabado a línea de una ballena con trazos de circuito dentro de un óvalo ornamental, rodeada de minisubmarinos, coral y una constelación.',
      },
    },
  },
  catalog: {
    overline: 'Catálogo de tatuajes',
    heading: 'Diseños para tatuar',
    intro:
      'Cuatro series: Flash Ghibli-tech, Minimal, Grabado e ignorant, y Stencils. Filtra por serie y alterna entre el diseño y una referencia de cómo se vería en la piel.',
    filterLabel: 'Filtrar por serie',
    filterAll: 'Todas',
    viewLabel: 'Vista de todas las tarjetas',
    viewDesign: 'Diseño',
    viewStencil: 'Stencil',
    viewSkin: 'En piel',
    cardViewLabel: 'Vista de «{title}»',
    skinBadge: 'Referencia visual en piel',
    skinNote: 'Las vistas «En piel» son referencias visuales generadas, no fotos de trabajos realizados.',
    skinAlt: 'Referencia visual generada: «{title}» tatuado en {placement}.',
    realSize: 'Tamaño real: {size}',
    series: {
      flash: { short: 'Flash Ghibli-tech', title: 'Flash Ghibli-tech', description: '' },
      minimal: {
        short: 'Minimal',
        title: 'Minimal · ciencia a línea fina',
        description: 'Geometría y física en trazo fino: Pitágoras, Penrose–Feynman y la espiral áurea, solos o en una composición vertical.',
      },
      grabado: {
        short: 'Grabado e ignorant',
        title: 'Grabado e ignorant',
        description: 'Las mismas ideas con más trama: grabado de líneas para piezas medianas y una versión ignorant de trazo grueso.',
      },
      stencils: {
        short: 'Stencils',
        title: 'Stencils',
        description: 'Piezas pequeñas listas para calcar, con su tamaño real a 100 %.',
      },
    },
    items: {
      'minimal-pitagoras-bhaskara': {
        title: 'Pitágoras (Bhaskara)',
        alt: 'Cuadrado a línea fina dividido en cuatro triángulos alrededor de un cuadrado central con un punto: la demostración de Bhaskara del teorema de Pitágoras.',
      },
      'minimal-penrose-feynman': {
        title: 'Penrose–Feynman',
        alt: 'Rombo a línea fina con curvas que nacen de un vértice, inspirado en los diagramas de Penrose y de Feynman.',
      },
      'minimal-espiral-aurea': {
        title: 'Espiral áurea',
        alt: 'Rectángulo áureo a línea fina subdividido en cuadrados, con la espiral que los recorre.',
      },
      'minimal-espiral-aurea-sola': {
        title: 'Espiral áurea sola',
        alt: 'Espiral áurea a línea fina, sola, sin la grilla de cuadrados.',
      },
      'minimal-composicion-vertical': {
        title: 'Composición vertical',
        alt: 'Composición vertical a línea fina: arriba el cuadrado de Pitágoras, al centro el rombo de Penrose–Feynman y abajo el rectángulo áureo.',
      },
      'grabado-pitagoras-bhaskara': {
        title: 'Pitágoras grabado',
        alt: 'Grabado cuadrado con la demostración de Bhaskara en tramas de líneas y la ecuación a² + b² = c² al pie.',
      },
      'grabado-penrose-feynman': {
        title: 'Penrose–Feynman grabado',
        alt: 'Grabado en arco: un rombo con paisaje de montaña y una pequeña figura, nubes, luna y estrellas, y la integral de camino de Feynman al pie.',
      },
      'ignorant-espiral-aurea': {
        title: 'Espiral áurea ignorant',
        alt: 'Dibujo de trazo grueso estilo ignorant: rectángulo áureo con su espiral, una estrella, una cruz, puntos, la letra phi, un brote y un caracol.',
      },
      'stencil-pitagoras': {
        title: 'Pitágoras',
        alt: 'Stencil a línea: tres cuadrados sobre los lados de un triángulo, con una línea punteada vertical y un punto.',
      },
      'stencil-caja-sin-gato': {
        title: 'Caja (sin gato)',
        alt: 'Stencil a línea de una caja de cartón abierta y vacía.',
      },
      'stencil-caja-schrodinger': {
        title: 'Caja de Schrödinger',
        alt: 'Stencil a línea de una caja abierta con la silueta punteada de un gato en su cara frontal.',
      },
      'stencil-gato-en-bolsa': {
        title: 'Gato en bolsa',
        alt: 'Stencil a línea de un gato negro de ojos amarillos asomado dentro de una bolsa.',
      },
      'stencil-cuadrados-solape': {
        title: 'Cuadrados con solape',
        alt: 'Stencil de dos cuadrados a línea que se superponen, con la zona compartida rellena en negro.',
      },
    },
    placements: {
      'robot-botanico': 'el antebrazo',
      'arbol-red': 'el antebrazo',
      'cabana-wifi': 'la pantorrilla',
      'ballena-circuito': 'el brazo y el hombro',
      'minimal-pitagoras-bhaskara': 'el antebrazo',
      'minimal-penrose-feynman': 'el antebrazo',
      'minimal-espiral-aurea': 'el antebrazo',
      'minimal-espiral-aurea-sola': 'el antebrazo',
      'minimal-composicion-vertical': 'el antebrazo',
      'grabado-pitagoras-bhaskara': 'el brazo',
      'grabado-penrose-feynman': 'el antebrazo',
      'ignorant-espiral-aurea': 'la pierna',
      'stencil-pitagoras': 'el antebrazo',
      'stencil-caja-sin-gato': 'la muñeca',
      'stencil-caja-schrodinger': 'el antebrazo',
      'stencil-gato-en-bolsa': 'el antebrazo',
      'stencil-cuadrados-solape': 'la muñeca',
    },
  },
  process: {
    overline: 'Así de sencillo',
    heading: 'Tres pasos para tu sesión',
    stepLabel: 'Paso',
    steps: [
      {
        step: '01',
        title: 'Elige tu práctica',
        description: 'Tatuaje, shibari, fotografía o sesión dom. Abre la agenda y reserva el cupo.',
      },
      {
        step: '02',
        title: 'Acuerdos antes',
        description: 'Límites, consentimiento y cuidados quedan claros antes de empezar.',
      },
      {
        step: '03',
        title: 'La sesión',
        description:
          'Un espacio sin prisas. Si la práctica incluye fotografía, la galería editada llega en 72 horas.',
      },
    ],
  },
  reserva: {
    overline: 'Da el primer paso',
    heading: 'Reserva tu sesión',
    text: 'Proceso seguro y confidencial. Con agenda Google activa eliges fecha en Calendar; si aún se reconfigura, puedes escribir por correo con el detalle de la sesión.',
  },
  booking: {
    step1: 'Paso 1 · Elige tu sesión',
    heading: 'Reserva con Google Calendar',
    intro:
      'Selecciona el tipo de sesión. Si la agenda está activa, continúas en Google Calendar (cupos reales + confirmación). Si no, el botón abre un correo de reserva listo.',
    fieldsetLabel: 'Tipo de sesión',
    legend: 'Selecciona el tipo de sesión',
    step2: 'Paso 2 ·',
    step2Ready: 'Abre la agenda de Google y elige fecha y hora para',
    step2Pending: 'Cuando la agenda esté activa, podrás elegir fecha y hora para',
    continueCalendar: 'Continuar en Google Calendar',
    troubleCalendar: '¿Problemas con Calendar? Escribir a {email}',
    writeToBook: 'Escribir para reservar',
    opensNewTab: 'Se abre en una pestaña nueva · {hours}',
    benefitsLabel: 'Beneficios de la integración con Google',
    benefits: [
      {
        title: 'Disponibilidad en tiempo real',
        description: 'En Google Calendar ves solo los cupos libres del estudio.',
      },
      {
        title: 'Confirmación en tu Gmail',
        description: 'Invitación automática con todos los detalles de tu cita.',
      },
      {
        title: 'Recordatorios automáticos',
        description: 'Google te avisa 24 h antes para que no olvides tu sesión.',
      },
      {
        title: 'Sin dobles reservas',
        description: 'Google bloquea el cupo al reservar; evita choques de horario.',
      },
    ],
    sessions: {
      consulta: {
        name: 'Consulta inicial',
        description:
          'Conoce el espacio, resuelve dudas y define qué tipo de sesión necesitas. Sin compromiso.',
        priceLabel: 'Gratuita',
      },
      'foto-intima': {
        name: 'Sesión fotográfica íntima',
        description:
          'Ambiente seguro y personalizado. Fotografía auténtica adaptada a tu ritmo y comodidad.',
        priceLabel: 'Desde $120.000',
      },
      'rigger-tantra': {
        name: 'Exploración Rigger / Tantra',
        description:
          'Sesión signature — Shibari y exploración corporal guiada con consentimiento y respeto absolutos.',
        priceLabel: 'Desde $180.000',
      },
    },
  },
  mailto: {
    subject: 'Reserva en ARUMA: {session}',
    greeting: 'Hola, equipo de ARUMA:',
    wantToBook: 'Me gustaría reservar una {session}.',
    leaveData: 'Les dejo mis datos para coordinar:',
    name: '- Nombre:',
    schedule: '- Días y horarios que me acomodan:',
    phone: '- WhatsApp o teléfono (opcional):',
    idea: '- Idea o referencia (lo que te gustaría explorar o fotografiar):',
    notes: '- Algo que debamos saber (salud, límites, accesibilidad):',
    thanks: 'Gracias, quedo a la espera de su respuesta.',
    signoff: 'Saludos,',
    fallbackSession: 'sesión',
  },
  maps: {
    overline: 'Encuéntranos',
    heading: 'Ubicación del estudio',
    zone: 'Zona de atención en {area}. La dirección exacta se confirma al reservar tu sesión.',
    openMaps: 'Abrir en Google Maps',
    showMap: 'Mostrar mapa',
    iframeTitle: 'Mapa de ubicación de ĀRŪḾA en {area}',
    soon: 'Mapa disponible próximamente. Contáctanos al reservar para coordinar la ubicación.',
    areaOverrides: {},
  },
  hours: {
    days: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    range: '{start} a {end}',
    tbc: 'Horario por confirmar',
    tzChile: 'hora Chile continental',
    tzOther: 'zona {tz}',
  },
  footer: {
    tagline: 'Experiencia premium de reservas con seguridad por diseño y accesibilidad universal.',
    sections: { services: 'Servicios', legal: 'Legal' },
    links: {
      tatuaje: 'Tatuaje',
      shibari: 'Shibari',
      fotografia: 'Fotografía',
      sesionesDom: 'Sesiones dom',
      reserve: 'Reservar sesión',
      location: 'Ubicación',
      legalNote: '',
      privacy: 'Política de privacidad',
      terms: 'Términos de uso',
      flash: 'Catálogo flash',
    },
    rights: '© {year} ĀRŪḾA. Todos los derechos reservados.',
  },
  flashCatalog: {
    metaTitle: 'Catálogo flash',
    metaDescription:
      'Catálogo flash de ĀRŪḾA: {count} diseños a línea ordenados por tema. Elige uno y cotiza tu tatuaje flash.',
    overline: 'Catálogo flash',
    heading: 'Elige tu flash',
    intro:
      'Diseños a línea listos para tatuar, ordenados por tema. Filtra, elige uno y toca «Cotizar»: se abre un correo con el diseño y su tamaño de referencia ya escritos.',
    priceNote: 'Precio base del flash. El valor final se confirma al cotizar.',
    tiersTitle: 'Precio por tamaño',
    tierRow: 'Hasta {size} mm: {price}',
    filterLabel: 'Filtrar por tema',
    filterAll: 'Todos',
    showing: 'Mostrando {shown} de {total} diseños',
    showMore: 'Mostrar {n} más',
    quote: 'Cotizar',
    quoteSr: ' {title} (abre tu correo)',
    refSize: 'Tamaño de referencia: {size}',
    refLabel: 'Ref.',
    refNote: 'El tamaño de referencia es el del diseño en el catálogo; el tamaño final se ajusta contigo.',
    reserveHeading: '¿Prefieres reservar directo?',
    reserveLink: 'Ir a reservar una sesión',
    backHome: 'Volver al inicio',
    mailtoSubject: 'Cotización flash: {title} ({id})',
    mailtoWant: 'Me gustaría cotizar el flash «{title}» (código {id}).',
    mailtoSize: 'Tamaño de referencia: {size}.',
    mailtoPrice: 'Precio base publicado: {price}.',
  },
  instagram: {
    ariaLabel: 'Instagram de Arüma: @arumachile (abre en otra pestaña)',
    bookingLine: '¿Prefieres escribir por Instagram?',
  },
};

const pt: Dictionary = {
  meta: {
    title: 'ĀRŪḾA | Tatuagem, shibari, fotografia e sessões dom',
    description:
      'Tatuagem, shibari, fotografia e sessões dom em um espaço cuidado. Reserva online com Google Calendar, acordos claros e proteção dos seus dados.',
    keywords: [
      'tatuagem',
      'shibari',
      'fotografia',
      'sessões dom',
      'reserva online',
      'Google Calendar',
      'Santiago Chile',
      'ĀRŪḾA',
      'ARUMA',
    ],
    ogAlt: 'ĀRŪḾA — Exploração visual. Reservar agora em vientonorte.io/aruma',
  },
  skipLink: 'Ir para o conteúdo principal',
  nav: {
    servicios: 'Serviços',
    proceso: 'Processo',
    reservar: 'Reservar',
    ubicacion: 'Localização',
    designSystem: 'Design System →',
    flash: 'Catálogo flash',
  },
  header: {
    navMain: 'Navegação principal',
    navMobile: 'Navegação no celular',
    openMenu: 'Abrir menu de navegação',
    closeMenu: 'Fechar menu de navegação',
    closeBackdrop: 'Fechar menu',
  },
  switcher: { label: 'Idioma', es: 'Español', pt: 'Português' },
  hero: {
    titlePrefix: 'ĀRŪḾA —',
    title: 'Exploração visual.',
    description:
      'Tatuagem, shibari, fotografia e sessões dom em um espaço cuidado. Reserve no seu ritmo, com acordos claros e proteção dos seus dados.',
    imageAlt:
      'Ilustração do estúdio: um autômato com plantas segura musgo ao lado de uma raposa, uma câmera, um rolo de corda e uma máquina de tatuagem.',
    primary: 'Reservar agora',
    secondary: 'Ver as quatro artes',
    band: 'Reservar agora',
    url: 'vientonorte.io/aruma',
  },
  artes: {
    overline: 'O estúdio',
    heading: 'Quatro artes',
    intro:
      'Tatuagem, shibari, fotografia e sessões dom. Cada prática tem seus cuidados; a reserva segue a agenda do site.',
    figureAlt:
      'Ilustração do estúdio: um autômato com plantas segura musgo ao lado de uma raposa, uma câmera, um rolo de corda e uma máquina de tatuagem.',
    moduleSr: 'Módulo ',
    careSr: 'Cuidado: ',
    reserve: 'Reservar uma sessão',
    items: {
      tatuaje: {
        title: 'Tatuagem',
        description:
          'Desenho permanente na pele, com motivos botânicos e tempo para cuidar do processo.',
        safety: 'Material estéril, de uso único',
        detail:
          'Agulhas e cartuchos novos a cada sessão, abertos na sua frente. O desenho é combinado antes e os cuidados ficam por escrito.',
        alt: 'Ilustração de um tatuador de avental e luvas aplicando uma samambaia no antebraço, diante de pranchas botânicas.',
      },
      shibari: {
        title: 'Shibari',
        description: 'A arte da corda: nós, ritmo e presença, em um encontro sem pressa e combinado.',
        safety: 'Consentimento e palavra de segurança',
        detail:
          'Antes de começar, combinamos o que sim e o que não, e uma palavra de segurança que interrompe tudo na hora.',
        alt: 'Ilustração de um ovo envolto em uma rede de corda amarrada, sobre uma base de madeira, ao lado de um rolo de corda e uma samambaia.',
      },
      fotografia: {
        title: 'Fotografia',
        description:
          'Retrato e registro do estúdio, com luz cuidadosa e um acordo claro antes de cada foto.',
        safety: 'Acordos prévios, confidencial',
        detail:
          'Combinamos antes o que será fotografado e o que será publicado. Nada é compartilhado sem a sua autorização por escrito.',
        alt: 'Ilustração de uma câmera de médio formato sobre um tripé, com softbox, plantas e um banquinho diante de um fundo de estúdio.',
      },
      'sesiones-dom': {
        title: 'Sessões dom',
        description:
          'Acompanhamento de uma dinâmica de papéis combinada, com tempo definido e um enquadramento de cuidado.',
        safety: 'Limites por escrito',
        detail: 'Papéis que assumo: cuidador (terceiro que zela pelos limites) ou dom.',
        alt: 'Ilustração de uma poltrona entalhada com um rolo de corda e luvas, ao lado de uma mesa com vela, máscara ornamental, chave e samambaias.',
      },
    },
  },
  flash: {
    overline: 'Flash disponível',
    heading: 'Flash Ghibli-tech',
    intro:
      'Desenhos de prática prontos para agendar: café, tech, física e ciências, em gravura a traço. A série completa custa {amount}. A reserva segue a agenda do site.',
    amount: '$180.000 CLP',
    price: 'Série completa $180.000 CLP',
    priceSr: 'Preço: ',
    reserve: 'Reservar uma sessão',
    catalogLink: 'Ver o catálogo flash completo',
    items: {
      'robot-botanico': {
        title: 'Autômato e raposa',
        alt: 'Gravura a traço de um autômato coberto de samambaias e trepadeiras que segura um broto nas mãos, ajoelhado ao lado de uma raposa.',
      },
      'arbol-red': {
        title: 'Árvore em rede',
        alt: 'Gravura a traço de uma pessoa de capa e cabelo ao vento, em pé numa colina, contemplando uma árvore cujos galhos formam uma rede de nós.',
      },
      'cabana-wifi': {
        title: 'Cabana e sinal',
        alt: 'Gravura a traço de uma cabana numa colina: um gato olha para um notebook na janela redonda, com um sinal sem fio, uma chaminé e uma bicicleta ao lado do caminho.',
      },
      'ballena-circuito': {
        title: 'Baleia e circuito',
        alt: 'Gravura a traço de uma baleia com traços de circuito dentro de um oval ornamental, cercada de minissubmarinos, coral e uma constelação.',
      },
    },
  },
  catalog: {
    overline: 'Catálogo de tatuagens',
    heading: 'Desenhos para tatuar',
    intro:
      'Quatro séries: Flash Ghibli-tech, Minimal, Gravura e ignorant, e Stencils. Filtre por série e alterne entre o desenho e uma referência de como ficaria na pele.',
    filterLabel: 'Filtrar por série',
    filterAll: 'Todas',
    viewLabel: 'Vista de todos os cartões',
    viewDesign: 'Desenho',
    viewStencil: 'Stencil',
    viewSkin: 'Na pele',
    cardViewLabel: 'Vista de «{title}»',
    skinBadge: 'Referência visual na pele',
    skinNote: 'As vistas «Na pele» são referências visuais geradas, não fotos de trabalhos realizados.',
    skinAlt: 'Referência visual gerada: «{title}» tatuado {placement}.',
    realSize: 'Tamanho real: {size}',
    series: {
      flash: { short: 'Flash Ghibli-tech', title: 'Flash Ghibli-tech', description: '' },
      minimal: {
        short: 'Minimal',
        title: 'Minimal · ciência a traço fino',
        description: 'Geometria e física em traço fino: Pitágoras, Penrose–Feynman e a espiral áurea, sozinhos ou numa composição vertical.',
      },
      grabado: {
        short: 'Gravura e ignorant',
        title: 'Gravura e ignorant',
        description: 'As mesmas ideias com mais trama: gravura a traço para peças médias e uma versão ignorant de traço grosso.',
      },
      stencils: {
        short: 'Stencils',
        title: 'Stencils',
        description: 'Peças pequenas prontas para decalque, com tamanho real a 100 %.',
      },
    },
    items: {
      'minimal-pitagoras-bhaskara': {
        title: 'Pitágoras (Bhaskara)',
        alt: 'Quadrado a traço fino dividido em quatro triângulos em torno de um quadrado central com um ponto: a demonstração de Bhaskara do teorema de Pitágoras.',
      },
      'minimal-penrose-feynman': {
        title: 'Penrose–Feynman',
        alt: 'Losango a traço fino com curvas que nascem de um vértice, inspirado nos diagramas de Penrose e de Feynman.',
      },
      'minimal-espiral-aurea': {
        title: 'Espiral áurea',
        alt: 'Retângulo áureo a traço fino subdividido em quadrados, com a espiral que os percorre.',
      },
      'minimal-espiral-aurea-sola': {
        title: 'Só a espiral áurea',
        alt: 'Espiral áurea a traço fino, sozinha, sem a grade de quadrados.',
      },
      'minimal-composicion-vertical': {
        title: 'Composição vertical',
        alt: 'Composição vertical a traço fino: em cima o quadrado de Pitágoras, no centro o losango de Penrose–Feynman e embaixo o retângulo áureo.',
      },
      'grabado-pitagoras-bhaskara': {
        title: 'Pitágoras em gravura',
        alt: 'Gravura quadrada com a demonstração de Bhaskara em tramas de linhas e a equação a² + b² = c² embaixo.',
      },
      'grabado-penrose-feynman': {
        title: 'Penrose–Feynman em gravura',
        alt: 'Gravura em arco: um losango com paisagem de montanha e uma pequena figura, nuvens, lua e estrelas, e a integral de caminho de Feynman embaixo.',
      },
      'ignorant-espiral-aurea': {
        title: 'Espiral áurea ignorant',
        alt: 'Desenho de traço grosso estilo ignorant: retângulo áureo com sua espiral, uma estrela, uma cruz, pontos, a letra phi, um broto e um caracol.',
      },
      'stencil-pitagoras': {
        title: 'Pitágoras',
        alt: 'Stencil a traço: três quadrados sobre os lados de um triângulo, com uma linha pontilhada vertical e um ponto.',
      },
      'stencil-caja-sin-gato': {
        title: 'Caixa (sem gato)',
        alt: 'Stencil a traço de uma caixa de papelão aberta e vazia.',
      },
      'stencil-caja-schrodinger': {
        title: 'Caixa de Schrödinger',
        alt: 'Stencil a traço de uma caixa aberta com a silhueta pontilhada de um gato na face frontal.',
      },
      'stencil-gato-en-bolsa': {
        title: 'Gato na sacola',
        alt: 'Stencil a traço de um gato preto de olhos amarelos espiando de dentro de uma sacola.',
      },
      'stencil-cuadrados-solape': {
        title: 'Quadrados sobrepostos',
        alt: 'Stencil de dois quadrados a traço que se sobrepõem, com a área em comum preenchida de preto.',
      },
    },
    placements: {
      'robot-botanico': 'no antebraço',
      'arbol-red': 'no antebraço',
      'cabana-wifi': 'na panturrilha',
      'ballena-circuito': 'no braço e no ombro',
      'minimal-pitagoras-bhaskara': 'no antebraço',
      'minimal-penrose-feynman': 'no antebraço',
      'minimal-espiral-aurea': 'no antebraço',
      'minimal-espiral-aurea-sola': 'no antebraço',
      'minimal-composicion-vertical': 'no antebraço',
      'grabado-pitagoras-bhaskara': 'no braço',
      'grabado-penrose-feynman': 'no antebraço',
      'ignorant-espiral-aurea': 'na perna',
      'stencil-pitagoras': 'no antebraço',
      'stencil-caja-sin-gato': 'no pulso',
      'stencil-caja-schrodinger': 'no antebraço',
      'stencil-gato-en-bolsa': 'no antebraço',
      'stencil-cuadrados-solape': 'no pulso',
    },
  },
  process: {
    overline: 'Assim, simples',
    heading: 'Três passos para a sua sessão',
    stepLabel: 'Passo',
    steps: [
      {
        step: '01',
        title: 'Escolha a sua prática',
        description:
          'Tatuagem, shibari, fotografia ou sessão dom. Abra a agenda e reserve a sua vaga.',
      },
      {
        step: '02',
        title: 'Acordos antes',
        description: 'Limites, consentimento e cuidados ficam claros antes de começar.',
      },
      {
        step: '03',
        title: 'A sessão',
        description:
          'Um espaço sem pressa. Se a prática inclui fotografia, a galeria editada chega em 72 horas.',
      },
    ],
  },
  reserva: {
    overline: 'Dê o primeiro passo',
    heading: 'Reserve a sua sessão',
    text: 'Processo seguro e confidencial. Com a agenda Google ativa, você escolhe a data no Calendar; se ela ainda estiver sendo reconfigurada, é possível escrever por e-mail com os detalhes da sessão.',
  },
  booking: {
    step1: 'Passo 1 · Escolha a sua sessão',
    heading: 'Reserve com o Google Calendar',
    intro:
      'Selecione o tipo de sessão. Com a agenda ativa, você continua no Google Calendar (vagas reais + confirmação). Caso contrário, o botão abre um e-mail de reserva já pronto.',
    fieldsetLabel: 'Tipo de sessão',
    legend: 'Selecione o tipo de sessão',
    step2: 'Passo 2 ·',
    step2Ready: 'Abra a agenda do Google e escolha data e horário para',
    step2Pending: 'Quando a agenda estiver ativa, você poderá escolher data e horário para',
    continueCalendar: 'Continuar no Google Calendar',
    troubleCalendar: 'Problemas com o Calendar? Escrever para {email}',
    writeToBook: 'Escrever para reservar',
    opensNewTab: 'Abre em uma nova aba · {hours}',
    benefitsLabel: 'Benefícios da integração com o Google',
    benefits: [
      {
        title: 'Disponibilidade em tempo real',
        description: 'No Google Calendar você vê só as vagas livres do estúdio.',
      },
      {
        title: 'Confirmação no seu Gmail',
        description: 'Convite automático com todos os detalhes do seu agendamento.',
      },
      {
        title: 'Lembretes automáticos',
        description: 'O Google avisa 24 h antes para você não esquecer a sua sessão.',
      },
      {
        title: 'Sem reservas duplicadas',
        description: 'O Google bloqueia a vaga ao reservar; evita conflito de horário.',
      },
    ],
    sessions: {
      consulta: {
        name: 'Consulta inicial',
        description:
          'Conheça o espaço, tire suas dúvidas e defina que tipo de sessão você precisa. Sem compromisso.',
        priceLabel: 'Gratuita',
      },
      'foto-intima': {
        name: 'Sessão fotográfica íntima',
        description:
          'Ambiente seguro e personalizado. Fotografia autêntica, adaptada ao seu ritmo e ao seu conforto.',
        // «CLP» aclara la moneda para turistas (el sitio en ES solo dice «$»). Confirmar con Rö.
        priceLabel: 'A partir de $120.000 CLP',
      },
      'rigger-tantra': {
        name: 'Exploração Rigger / Tantra',
        description:
          'Sessão signature — Shibari e exploração corporal guiada, com consentimento e respeito absolutos.',
        priceLabel: 'A partir de $180.000 CLP',
      },
    },
  },
  mailto: {
    subject: 'Reserva no ARUMA: {session}',
    greeting: 'Olá, equipe do ARUMA:',
    wantToBook: 'Gostaria de reservar: {session}.',
    leaveData: 'Seguem meus dados para combinarmos:',
    name: '- Nome:',
    schedule: '- Dias e horários que funcionam para mim:',
    phone: '- WhatsApp ou telefone (opcional):',
    idea: '- Ideia ou referência (o que você gostaria de explorar ou fotografar):',
    notes: '- Algo que devamos saber (saúde, limites, acessibilidade):',
    thanks: 'Agradeço e fico no aguardo da resposta.',
    signoff: 'Atenciosamente,',
    fallbackSession: 'sessão',
  },
  maps: {
    overline: 'Encontre-nos',
    heading: 'Localização do estúdio',
    zone: 'Área de atendimento: {area}. O endereço exato é confirmado ao reservar a sua sessão.',
    openMaps: 'Abrir no Google Maps',
    showMap: 'Mostrar mapa',
    iframeTitle: 'Mapa da localização do ĀRŪḾA em {area}',
    soon: 'Mapa disponível em breve. Fale com a gente ao reservar para combinar a localização.',
    areaOverrides: {
      'Santiago, Región Metropolitana, Chile': 'Santiago, Região Metropolitana, Chile',
    },
  },
  hours: {
    days: ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
    range: '{start} a {end}',
    tbc: 'Horário a confirmar',
    tzChile: 'horário do Chile continental',
    tzOther: 'fuso {tz}',
  },
  footer: {
    tagline:
      'Experiência premium de reservas, com segurança desde o projeto e acessibilidade universal.',
    sections: { services: 'Serviços', legal: 'Legal' },
    links: {
      tatuaje: 'Tatuagem',
      shibari: 'Shibari',
      fotografia: 'Fotografia',
      sesionesDom: 'Sessões dom',
      reserve: 'Reservar sessão',
      location: 'Localização',
      legalNote: '(em espanhol)',
      privacy: 'Política de privacidade',
      terms: 'Termos de uso',
      flash: 'Catálogo flash',
    },
    rights: '© {year} ĀRŪḾA. Todos os direitos reservados.',
  },
  flashCatalog: {
    metaTitle: 'Catálogo flash',
    metaDescription:
      'Catálogo flash da ĀRŪḾA: {count} desenhos em traço organizados por tema. Escolha um e peça o orçamento da sua tatuagem flash.',
    overline: 'Catálogo flash',
    heading: 'Escolha seu flash',
    intro:
      'Desenhos em traço prontos para tatuar, organizados por tema. Filtre, escolha um e toque em «Orçar»: abre-se um e-mail com o desenho e o tamanho de referência já escritos.',
    priceNote: 'Preço base do flash. O valor final é confirmado no orçamento.',
    tiersTitle: 'Preço por tamanho',
    tierRow: 'Até {size} mm: {price}',
    filterLabel: 'Filtrar por tema',
    filterAll: 'Todos',
    showing: 'Mostrando {shown} de {total} desenhos',
    showMore: 'Mostrar mais {n}',
    quote: 'Orçar',
    quoteSr: ' {title} (abre seu e-mail)',
    refSize: 'Tamanho de referência: {size}',
    refLabel: 'Ref.',
    refNote: 'O tamanho de referência é o do desenho no catálogo; o tamanho final é ajustado com você.',
    reserveHeading: 'Prefere reservar direto?',
    reserveLink: 'Ir para reservar uma sessão',
    backHome: 'Voltar ao início',
    mailtoSubject: 'Orçamento flash: {title} ({id})',
    mailtoWant: 'Gostaria de pedir um orçamento do flash «{title}» (código {id}).',
    mailtoSize: 'Tamanho de referência: {size}.',
    mailtoPrice: 'Preço base publicado: {price}.',
  },
  instagram: {
    ariaLabel: 'Instagram da Arüma: @arumachile (abre em outra aba)',
    bookingLine: 'Prefere escrever pelo Instagram?',
  },
};

export const dictionary: Record<Locale, Dictionary> = { es, pt };

export function getDictionary(locale: Locale): Dictionary {
  return dictionary[locale];
}

/** Reemplaza «{clave}» en una plantilla. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? `{${k}}`));
}

/**
 * Ruta interna del sitio para un idioma. `/` y anclas cuelgan de /pt/ en portugués.
 * (El basePath /aruma lo añaden next/link y withBasePath.)
 */
export function localePath(locale: Locale, path: string): string {
  if (locale === 'es') return path;
  return path === '/' ? '/pt/' : `/pt${path}`;
}

/**
 * Traduce una sesión de reserva por id solo si conserva el texto por defecto en español
 * (si Rö la editó en /brand, se muestra tal cual).
 */
export function translateSession<
  S extends { id: string; name: string; description: string; priceLabel?: string },
>(session: S, locale: Locale): S {
  if (locale === 'es') return session;
  const base = es.booking.sessions[session.id];
  const tr = pt.booking.sessions[session.id];
  if (!base || !tr || session.name !== base.name || session.description !== base.description) {
    return session;
  }
  return {
    ...session,
    name: tr.name,
    description: tr.description,
    priceLabel: session.priceLabel === base.priceLabel ? tr.priceLabel : session.priceLabel,
  };
}

export function translateArea(area: string, locale: Locale): string {
  return dictionary[locale].maps.areaOverrides[area] ?? area;
}
