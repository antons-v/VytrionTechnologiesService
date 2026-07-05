"use client";

import {
  CheckCircle,
  Layers,
  FileText,
  CreditCard,
  Clock,
  Copyright,
  RefreshCw,
  ShieldAlert,
  Lock,
  XCircle,
  Edit3,
  Scale,
} from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import { LegalLayout, type LegalSection } from "@/components/LegalLayout";

export function TermsOfServicePage() {
  const { lang } = useTranslation();
  const es = lang === "es";

  const sections: LegalSection[] = es
    ? [
        {
          icon: CheckCircle,
          title: "Aceptación de los términos",
          body:
            "Al acceder a este sitio o contratar cualquiera de nuestros servicios aceptas estos Términos. Si no estás de acuerdo con ellos, por favor no utilices el sitio ni contrates nuestros servicios.",
        },
        {
          icon: Layers,
          title: "Nuestros servicios",
          body:
            "Vytrion Technologies ofrece desarrollo web a medida y diseño e integración de agentes de inteligencia artificial. El alcance concreto de cada proyecto (funcionalidades, entregables y plazos) se define y acuerda por escrito en una propuesta o presupuesto previo.",
        },
        {
          icon: FileText,
          title: "Presupuestos y contratación",
          body:
            "Cada proyecto comienza con una propuesta que detalla el alcance, el precio y el calendario. Los presupuestos tienen una validez de 30 días salvo que se indique otra cosa. El proyecto se considera contratado cuando aceptas la propuesta y se abona el anticipo acordado.",
        },
        {
          icon: CreditCard,
          title: "Pagos y facturación",
          body:
            "Salvo acuerdo distinto, los proyectos requieren un anticipo antes de comenzar y el resto se factura por hitos o a la entrega. Los importes no incluyen impuestos aplicables. Los pagos con más de 15 días de retraso pueden suspender temporalmente el trabajo.",
        },
        {
          icon: Clock,
          title: "Plazos y colaboración del cliente",
          body:
            "Los plazos son estimaciones y dependen de que recibamos a tiempo los contenidos, accesos y aprobaciones necesarios. Los retrasos en la entrega de materiales o en el feedback pueden desplazar la fecha de entrega de forma proporcional.",
        },
        {
          icon: Copyright,
          title: "Propiedad intelectual",
          body:
            "Una vez abonado el importe total, la propiedad de los entregables finales (código, diseño y contenidos creados para ti) pasa a ser tuya. Podemos reservarnos el derecho de mostrar el trabajo en nuestro portafolio. Las librerías, fuentes o servicios de terceros se rigen por sus propias licencias.",
        },
        {
          icon: RefreshCw,
          title: "Revisiones y alcance",
          body:
            "Cada fase incluye una ronda razonable de revisiones. El trabajo que quede fuera del alcance acordado (nuevas funcionalidades, rediseños o cambios sustanciales) se presupuesta y factura aparte antes de realizarlo.",
        },
        {
          icon: ShieldAlert,
          title: "Garantías y responsabilidad",
          body:
            "Prestamos nuestros servicios con diligencia profesional, pero no garantizamos que el software esté libre de errores ni disponible de forma ininterrumpida. En la medida que permita la ley, nuestra responsabilidad se limita al importe abonado por el proyecto y no cubre daños indirectos ni fallos de servicios de terceros (hosting, APIs, proveedores de IA).",
        },
        {
          icon: Lock,
          title: "Confidencialidad",
          body:
            "Ambas partes se comprometen a mantener la confidencialidad de la información sensible compartida durante el proyecto y a usarla únicamente para llevarlo a cabo.",
        },
        {
          icon: XCircle,
          title: "Cancelación",
          body:
            "Cualquiera de las partes puede cancelar el proyecto avisando por escrito. En caso de cancelación, se abonará el trabajo realizado hasta la fecha y los anticipos no son reembolsables salvo acuerdo en contrario.",
        },
        {
          icon: Edit3,
          title: "Cambios en los términos",
          body:
            "Podemos actualizar estos Términos para reflejar cambios en nuestros servicios o en la normativa. La versión vigente será siempre la publicada en esta página, con su fecha de actualización.",
        },
        {
          icon: Scale,
          title: "Ley aplicable y contacto",
          body:
            "Estos Términos se rigen por la legislación española. Para cualquier duda sobre ellos, escríbenos a vytrion@vytriontechnologies.com.",
        },
      ]
    : [
        {
          icon: CheckCircle,
          title: "Acceptance of terms",
          body:
            "By accessing this site or hiring any of our services, you agree to these Terms. If you do not agree with them, please do not use the site or engage our services.",
        },
        {
          icon: Layers,
          title: "Our services",
          body:
            "Vytrion Technologies provides custom web development and the design and integration of artificial-intelligence agents. The specific scope of each project (features, deliverables and timelines) is defined and agreed in writing in a proposal or quote beforehand.",
        },
        {
          icon: FileText,
          title: "Quotes and engagement",
          body:
            "Every project starts with a proposal detailing scope, price and schedule. Quotes are valid for 30 days unless stated otherwise. A project is considered engaged once you accept the proposal and pay the agreed deposit.",
        },
        {
          icon: CreditCard,
          title: "Payments and invoicing",
          body:
            "Unless agreed otherwise, projects require an upfront deposit before work begins, with the balance invoiced by milestone or on delivery. Amounts exclude applicable taxes. Payments more than 15 days overdue may temporarily pause work.",
        },
        {
          icon: Clock,
          title: "Timelines and client collaboration",
          body:
            "Timelines are estimates and depend on receiving the content, access and approvals we need on time. Delays in providing materials or feedback may push the delivery date accordingly.",
        },
        {
          icon: Copyright,
          title: "Intellectual property",
          body:
            "Once the full amount is paid, ownership of the final deliverables (code, design and content created for you) transfers to you. We may reserve the right to feature the work in our portfolio. Third-party libraries, fonts or services remain governed by their own licenses.",
        },
        {
          icon: RefreshCw,
          title: "Revisions and scope",
          body:
            "Each phase includes a reasonable round of revisions. Work that falls outside the agreed scope (new features, redesigns or substantial changes) is quoted and invoiced separately before it is carried out.",
        },
        {
          icon: ShieldAlert,
          title: "Warranties and liability",
          body:
            "We deliver our services with professional care, but we do not warrant that software will be error-free or continuously available. To the extent permitted by law, our liability is limited to the amount paid for the project and does not cover indirect damages or failures of third-party services (hosting, APIs, AI providers).",
        },
        {
          icon: Lock,
          title: "Confidentiality",
          body:
            "Both parties agree to keep confidential any sensitive information shared during the project and to use it solely to carry it out.",
        },
        {
          icon: XCircle,
          title: "Cancellation",
          body:
            "Either party may cancel the project with written notice. On cancellation, work completed to date is payable and deposits are non-refundable unless agreed otherwise.",
        },
        {
          icon: Edit3,
          title: "Changes to these terms",
          body:
            "We may update these Terms to reflect changes in our services or in the law. The version in force is always the one published on this page, with its update date.",
        },
        {
          icon: Scale,
          title: "Governing law and contact",
          body:
            "These Terms are governed by Spanish law. For any questions about them, write to us at vytrion@vytriontechnologies.com.",
        },
      ];

  return (
    <LegalLayout
      es={es}
      badge={es ? "Legal" : "Legal"}
      title={es ? "Términos del servicio" : "Terms of Service"}
      updated={es ? "Última actualización: julio de 2026" : "Last updated: July 2026"}
      intro={
        es
          ? "Estos Términos regulan el uso de nuestro sitio web y la contratación de los servicios de Vytrion Technologies. Léelos con atención; para los detalles específicos de tu proyecto siempre prevalecerá la propuesta firmada entre ambas partes."
          : "These Terms govern the use of our website and the engagement of Vytrion Technologies' services. Please read them carefully; for the specifics of your project, the proposal signed by both parties always prevails."
      }
      sections={sections}
      ctaTitle={es ? "¿Listo para empezar tu proyecto?" : "Ready to start your project?"}
      ctaText={
        es
          ? "Cuéntanos qué necesitas y preparamos una propuesta a medida, sin compromiso."
          : "Tell us what you need and we'll put together a tailored proposal, no strings attached."
      }
    />
  );
}

export default TermsOfServicePage;
