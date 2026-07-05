"use client";

import {
  FileText,
  Eye,
  Scale,
  Cookie,
  Users,
  Clock,
  ShieldCheck,
  Lock,
  Globe,
  Edit3,
  Mail,
} from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import { LegalLayout, type LegalSection } from "@/components/LegalLayout";

export function PrivacyPolicyPage() {
  const { lang } = useTranslation();
  const es = lang === "es";

  const sections: LegalSection[] = es
    ? [
        {
          icon: FileText,
          title: "Datos que recogemos",
          body: "Solo tratamos los datos necesarios para atenderte y prestar nuestros servicios:",
          points: [
            "Datos que nos facilitas en el formulario de contacto: nombre, correo electrónico, asunto y mensaje.",
            "Datos de la relación con clientes: la información que compartes para llevar a cabo tu proyecto.",
            "Datos técnicos y de uso: dirección IP, tipo de dispositivo y navegador, y páginas visitadas.",
            "Cookies y tecnologías similares, según tus preferencias de consentimiento.",
          ],
        },
        {
          icon: Eye,
          title: "Cómo usamos tus datos",
          body: "Utilizamos tu información únicamente para fines legítimos y concretos:",
          points: [
            "Responder a tus consultas y mantener la comunicación contigo.",
            "Preparar propuestas y prestar los servicios contratados.",
            "Mejorar el sitio web y entender cómo se utiliza.",
            "Cumplir nuestras obligaciones legales y fiscales.",
          ],
        },
        {
          icon: Scale,
          title: "Base legal (RGPD)",
          body: "Tratamos tus datos amparándonos en una de estas bases legales:",
          points: [
            "Tu consentimiento (por ejemplo, al enviar el formulario o aceptar cookies).",
            "La ejecución de un contrato o de medidas precontractuales a tu petición.",
            "Nuestro interés legítimo en mejorar y asegurar el sitio.",
            "El cumplimiento de obligaciones legales.",
          ],
        },
        {
          icon: Cookie,
          title: "Cookies y analítica",
          body:
            "Usamos cookies técnicas necesarias para que el sitio funcione y, con tu consentimiento, cookies de analítica para entender su uso. Puedes cambiar tu decisión en cualquier momento desde «Configurar cookies», en el pie de página.",
        },
        {
          icon: Users,
          title: "Con quién compartimos tus datos",
          body: "No vendemos tus datos. Solo los comparten proveedores que nos ayudan a operar, y siempre bajo contrato:",
          points: [
            "Proveedores de alojamiento e infraestructura del sitio.",
            "Servicios de correo electrónico para responderte.",
            "Herramientas de analítica web.",
            "Autoridades públicas cuando la ley lo exija.",
          ],
        },
        {
          icon: Clock,
          title: "Conservación de los datos",
          body:
            "Conservamos tus datos solo el tiempo necesario para el fin con el que se recogieron y para cumplir obligaciones legales. Los mensajes de contacto se conservan mientras dure la relación y, después, durante los plazos legales aplicables.",
        },
        {
          icon: ShieldCheck,
          title: "Tus derechos",
          body: "En cualquier momento puedes ejercer tus derechos escribiéndonos:",
          points: [
            "Acceder, rectificar o suprimir tus datos.",
            "Limitar u oponerte a su tratamiento.",
            "Solicitar la portabilidad de tus datos.",
            "Retirar tu consentimiento y presentar una reclamación ante la autoridad de control (en España, la AEPD).",
          ],
        },
        {
          icon: Lock,
          title: "Seguridad",
          body:
            "Aplicamos medidas técnicas y organizativas razonables para proteger tus datos frente a accesos no autorizados, pérdida o alteración. Ningún sistema es infalible, pero nos comprometemos a actuar con diligencia.",
        },
        {
          icon: Globe,
          title: "Transferencias internacionales",
          body:
            "Algunos de nuestros proveedores pueden estar fuera del Espacio Económico Europeo. En esos casos nos aseguramos de que existan garantías adecuadas, como las cláusulas contractuales tipo aprobadas por la Comisión Europea.",
        },
        {
          icon: Edit3,
          title: "Cambios en esta política",
          body:
            "Podemos actualizar esta política para reflejar cambios en nuestros servicios o en la normativa. Publicaremos siempre la versión vigente en esta página, con su fecha de actualización.",
        },
        {
          icon: Mail,
          title: "Responsable y contacto",
          body:
            "El responsable del tratamiento es Vytrion Technologies. Para cualquier cuestión sobre tus datos o para ejercer tus derechos, escríbenos a vytrion@vytriontechnologies.com.",
        },
      ]
    : [
        {
          icon: FileText,
          title: "Data we collect",
          body: "We only process the data needed to help you and deliver our services:",
          points: [
            "Data you provide in the contact form: name, email, subject and message.",
            "Client-relationship data: the information you share so we can carry out your project.",
            "Technical and usage data: IP address, device and browser type, and pages visited.",
            "Cookies and similar technologies, according to your consent preferences.",
          ],
        },
        {
          icon: Eye,
          title: "How we use your data",
          body: "We use your information only for legitimate, specific purposes:",
          points: [
            "Respond to your enquiries and stay in touch with you.",
            "Prepare proposals and deliver the services you engage.",
            "Improve the website and understand how it is used.",
            "Meet our legal and tax obligations.",
          ],
        },
        {
          icon: Scale,
          title: "Legal basis (GDPR)",
          body: "We process your data under one of these legal bases:",
          points: [
            "Your consent (for example, when you submit the form or accept cookies).",
            "Performance of a contract or pre-contract steps at your request.",
            "Our legitimate interest in improving and securing the site.",
            "Compliance with legal obligations.",
          ],
        },
        {
          icon: Cookie,
          title: "Cookies and analytics",
          body:
            "We use necessary technical cookies to make the site work and, with your consent, analytics cookies to understand its usage. You can change your choice at any time from “Cookie settings” in the footer.",
        },
        {
          icon: Users,
          title: "Who we share your data with",
          body: "We do not sell your data. It is only shared with providers that help us operate, always under contract:",
          points: [
            "Hosting and site-infrastructure providers.",
            "Email services used to reply to you.",
            "Web-analytics tools.",
            "Public authorities where required by law.",
          ],
        },
        {
          icon: Clock,
          title: "Data retention",
          body:
            "We keep your data only for as long as needed for the purpose it was collected and to meet legal obligations. Contact messages are kept for the duration of the relationship and, afterwards, for any applicable legal periods.",
        },
        {
          icon: ShieldCheck,
          title: "Your rights",
          body: "You can exercise your rights at any time by writing to us:",
          points: [
            "Access, rectify or erase your data.",
            "Restrict or object to its processing.",
            "Request the portability of your data.",
            "Withdraw consent and lodge a complaint with the supervisory authority (in Spain, the AEPD).",
          ],
        },
        {
          icon: Lock,
          title: "Security",
          body:
            "We apply reasonable technical and organisational measures to protect your data against unauthorised access, loss or alteration. No system is infallible, but we commit to acting diligently.",
        },
        {
          icon: Globe,
          title: "International transfers",
          body:
            "Some of our providers may be located outside the European Economic Area. In those cases we ensure appropriate safeguards are in place, such as the Standard Contractual Clauses approved by the European Commission.",
        },
        {
          icon: Edit3,
          title: "Changes to this policy",
          body:
            "We may update this policy to reflect changes in our services or in the law. We will always publish the current version on this page, with its update date.",
        },
        {
          icon: Mail,
          title: "Controller and contact",
          body:
            "The data controller is Vytrion Technologies. For any questions about your data or to exercise your rights, write to us at vytrion@vytriontechnologies.com.",
        },
      ];

  return (
    <LegalLayout
      es={es}
      badge={es ? "Privacidad" : "Privacy"}
      title={es ? "Política de privacidad" : "Privacy Policy"}
      updated={es ? "Última actualización: julio de 2026" : "Last updated: July 2026"}
      intro={
        es
          ? "En Vytrion Technologies nos tomamos en serio tu privacidad. Esta política explica qué datos recogemos, para qué los usamos y qué derechos tienes sobre ellos, de acuerdo con el RGPD y la normativa aplicable."
          : "At Vytrion Technologies we take your privacy seriously. This policy explains what data we collect, what we use it for and what rights you have over it, in line with the GDPR and applicable law."
      }
      sections={sections}
      ctaTitle={es ? "¿Dudas sobre tus datos?" : "Questions about your data?"}
      ctaText={
        es
          ? "Escríbenos y te ayudamos con cualquier consulta sobre privacidad o el ejercicio de tus derechos."
          : "Write to us and we'll help with any privacy question or with exercising your rights."
      }
    />
  );
}

export default PrivacyPolicyPage;
