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
    body: "Este sitio es estático y no usa cookies de seguimiento ni analítica. El catálogo flash incluye un formulario de cotización que solo prepara un mensaje en tu navegador, después de que marcas la casilla de consentimiento: el sitio no envía ni guarda esos datos. Tú decides si copias el mensaje para Instagram. El correo se abre solo si pulsas «Abrir en mi correo». Los datos personales que recibimos son los que tú entregas voluntariamente al agendar una sesión o al enviarnos una cotización (por ejemplo nombre, correo electrónico, teléfono, zona del cuerpo, tamaño y horarios). La página de inicio puede mostrar un mapa incorporado de Google Maps; al cargarlo, Google recibe datos de acceso y los trata según su propia política de privacidad.",
  },
  {
    title: "Reservas a través de Google Calendar",
    body: "Las reservas se gestionan mediante la página de citas de Google Calendar. Al agendar, tus datos son tratados por Google según su propia política de privacidad. Nosotros solo accedemos a la información de la cita para confirmar y coordinar tu sesión.",
  },
  {
    title: "Uso de la información",
    body: "Usamos tus datos de contacto exclusivamente para coordinar, confirmar o reagendar tu sesión — tatuaje, shibari, fotografía o sesión dom. No compartimos tu información con terceros ni la usamos con fines publicitarios.",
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
        Última actualización: junio de 2026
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
