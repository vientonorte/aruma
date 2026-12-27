import type { Metadata } from "next";
import { Heading, Text } from "@/lib/design-system";
import { pageAlternates } from "@/lib/seo";

const title = "Política de privacidad";
const description =
  "Cómo ĀRŪḾA protege tu privacidad: qué datos se tratan al reservar una sesión y cuáles son tus derechos.";

export const metadata: Metadata = {
  ...pageAlternates("/privacidad/", { title, description }),
  title,
  description,
};

const sections = [
  {
    title: "Datos que tratamos",
    body: "Este sitio no usa formularios propios. Al agendar una sesión recibimos los datos que tú entregas voluntariamente (nombre, correo electrónico y, opcionalmente, teléfono). Si aceptas la medición de visitas, Google Analytics usa cookies e identificadores en línea para registrar datos de navegación, como se explica a continuación.",
  },
  {
    title: "Medición de visitas",
    body: "Solo si aceptas en el aviso, usamos Google Analytics 4 (de Google) con cookies para contar páginas vistas, diseños flash vistos y clics para cotizar o reservar. No enviamos a Analytics tu nombre, correo ni teléfono. No se usa para publicidad. Sin tu aceptación no se carga. Puedes cambiar tu elección cuando quieras en 'Preferencias de cookies' al final de la página. Google puede tratar los datos fuera de Chile. La elección se guarda en tu navegador y vale también para vientonorte.io.",
  },
  {
    title: "Mapa de ubicación",
    body: "El mapa de Google Maps se carga solo si pulsas 'Mostrar mapa'. Al cargarlo o al abrir el enlace a Google Maps, Google recibe datos de conexión, como tu dirección IP, y puede usar cookies según su propia política de privacidad.",
  },
  {
    title: "Reservas a través de Google Calendar",
    body: "Las reservas se gestionan mediante la página de citas de Google Calendar. Al agendar, tus datos son tratados por Google según su propia política de privacidad. Nosotros solo accedemos a la información de la cita para confirmar y coordinar tu sesión.",
  },
  {
    title: "Uso de la información",
    body: "Usamos tus datos de contacto exclusivamente para coordinar, confirmar o reagendar tu sesión — tatuaje, shibari, fotografía o sesión dom. No usamos tus datos de contacto con fines publicitarios. Solo si aceptas la medición de visitas, los datos de navegación se envían a Google Analytics.",
  },
  {
    title: "Fotografías y consentimiento",
    body: "Las imágenes producidas en una sesión te pertenecen en los términos acordados. Nunca publicamos ni compartimos material de una sesión sin tu consentimiento explícito y por escrito.",
  },
  {
    title: "Tus derechos",
    body: "Puedes solicitar en cualquier momento el acceso, rectificación o eliminación de tus datos escribiéndonos por los canales de contacto del estudio. También puedes cancelar una cita directamente desde la confirmación de Google Calendar.",
  },
];

export default function PrivacidadPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24">
      <Heading as="h1" brand className="text-3xl sm:text-4xl">
        Política de privacidad
      </Heading>
      <Text muted className="mt-4">
        Última actualización: diciembre de 2026
      </Text>
      <div className="mt-12 space-y-10">
        {sections.map((section) => (
          <section key={section.title}>
            <Heading as="h2" className="text-xl tracking-wide">
              {section.title}
            </Heading>
            <Text muted className="mt-3">
              {section.body}
            </Text>
          </section>
        ))}
      </div>
    </main>
  );
}
