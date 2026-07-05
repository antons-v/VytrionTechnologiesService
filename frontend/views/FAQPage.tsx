"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle, Layers, Workflow, CreditCard, Bot, LifeBuoy, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useTranslation } from "@/context/LanguageContext";

type QA = { q: string; a: string };
type Category = { title: string; icon: LucideIcon; items: QA[] };

function AccordionItem({ qa }: { qa: QA }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`overflow-hidden rounded-xl border bg-white/[0.03] transition-colors ${
        open ? "border-[#2ED3FF]/50" : "border-white/10 hover:border-white/20"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className={`text-sm font-medium sm:text-base ${open ? "text-[#2ED3FF]" : "text-white"}`}>{qa.q}</span>
        <ChevronDown className={`h-5 w-5 flex-shrink-0 text-[#2ED3FF] transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`grid transition-all duration-200 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <p className="px-5 pb-4 text-sm leading-relaxed text-white/60 sm:text-base">{qa.a}</p>
        </div>
      </div>
    </div>
  );
}

export function FAQPage() {
  const { lang } = useTranslation();
  const es = lang === "es";

  const categories: Category[] = es
    ? [
        {
          title: "Servicios",
          icon: Layers,
          items: [
            { q: "¿Qué servicios ofrecéis?", a: "Desarrollo web a medida (sitios corporativos, landing pages y tiendas) y agentes de inteligencia artificial: chatbots, asistentes y automatizaciones conectadas a tus herramientas." },
            { q: "¿Trabajáis con pequeñas empresas y autónomos?", a: "Sí. Trabajamos con proyectos de cualquier tamaño y adaptamos el alcance y el presupuesto a tus objetivos y a tu momento." },
            { q: "¿Podéis rediseñar o mejorar una web que ya tengo?", a: "Por supuesto. Podemos rediseñarla, mejorar su rendimiento y SEO, o añadir nuevas funcionalidades sobre lo que ya tienes." },
          ],
        },
        {
          title: "Proceso",
          icon: Workflow,
          items: [
            { q: "¿Cómo empieza un proyecto?", a: "Empezamos con una conversación para entender lo que necesitas. Después preparamos una propuesta con alcance, precio y plazos; cuando la apruebas, arrancamos." },
            { q: "¿Cuánto tarda un proyecto?", a: "Una web sencilla suele estar en 2–4 semanas; proyectos más grandes o con IA, algo más. El plazo exacto se fija en la propuesta y depende de recibir tus contenidos y feedback a tiempo." },
            { q: "¿Cuánto tengo que implicarme?", a: "Lo justo: una reunión inicial, revisar avances en puntos clave y darnos feedback. Nosotros nos encargamos del resto." },
          ],
        },
        {
          title: "Precios",
          icon: CreditCard,
          items: [
            { q: "¿Cuánto cuesta?", a: "Depende del alcance. Cada proyecto se presupuesta a medida tras entender lo que necesitas, sin sorpresas: sabrás el precio antes de empezar." },
            { q: "¿Cómo se paga?", a: "Normalmente con un anticipo para arrancar y el resto por hitos o a la entrega. Los detalles se acuerdan en la propuesta." },
            { q: "¿Hay costes recurrentes?", a: "El proyecto es un pago único, pero servicios como alojamiento, dominio o mantenimiento pueden tener una cuota. Te lo explicamos todo de forma transparente." },
          ],
        },
        {
          title: "Agentes de IA",
          icon: Bot,
          items: [
            { q: "¿Qué puede hacer un agente de IA?", a: "Atender a tus clientes 24/7, responder preguntas frecuentes, cualificar leads, agendar citas o automatizar tareas repetitivas conectándose a tus herramientas." },
            { q: "¿Con qué herramientas se integra?", a: "Con tu web, CRM, correo, WhatsApp, hojas de cálculo y muchas más. Diseñamos la integración según tu flujo de trabajo." },
            { q: "¿Están seguros mis datos?", a: "Sí. Trabajamos con proveedores fiables y buenas prácticas de seguridad, y usamos tus datos solo para el fin acordado." },
          ],
        },
        {
          title: "Después del lanzamiento",
          icon: LifeBuoy,
          items: [
            { q: "¿Ofrecéis mantenimiento y soporte?", a: "Sí. Podemos encargarnos de actualizaciones, mejoras y soporte continuo con un plan de mantenimiento adaptado a ti." },
            { q: "¿El proyecto es mío?", a: "Cuando se completa el pago, el código y los diseños creados para ti son tuyos. Sin ataduras." },
            { q: "¿Podéis encargaros del alojamiento?", a: "Sí, podemos ocuparnos del alojamiento y el dominio, o dejarlo todo listo en tu propia infraestructura." },
          ],
        },
      ]
    : [
        {
          title: "Services",
          icon: Layers,
          items: [
            { q: "What services do you offer?", a: "Custom web development (corporate sites, landing pages and stores) and AI agents: chatbots, assistants and automations plugged into your tools." },
            { q: "Do you work with small businesses and freelancers?", a: "Yes. We work with projects of any size and adapt the scope and budget to your goals and stage." },
            { q: "Can you redesign or improve a site I already have?", a: "Absolutely. We can redesign it, improve its performance and SEO, or add new features on top of what you already have." },
          ],
        },
        {
          title: "Process",
          icon: Workflow,
          items: [
            { q: "How does a project start?", a: "We start with a conversation to understand what you need. Then we put together a proposal with scope, price and timeline; once you approve it, we get going." },
            { q: "How long does a project take?", a: "A simple site is usually 2–4 weeks; larger or AI projects take a bit more. The exact timeline is set in the proposal and depends on receiving your content and feedback on time." },
            { q: "How involved do I need to be?", a: "Just enough: a kick-off call, reviewing progress at key points and giving us feedback. We handle the rest." },
          ],
        },
        {
          title: "Pricing",
          icon: CreditCard,
          items: [
            { q: "How much does it cost?", a: "It depends on the scope. Each project is quoted individually after we understand what you need — no surprises: you'll know the price before we start." },
            { q: "How do payments work?", a: "Typically a deposit to get started and the rest by milestone or on delivery. The details are agreed in the proposal." },
            { q: "Are there recurring costs?", a: "The project is a one-off, but services like hosting, domain or maintenance may carry a fee. We explain everything transparently." },
          ],
        },
        {
          title: "AI agents",
          icon: Bot,
          items: [
            { q: "What can an AI agent do?", a: "Support your customers 24/7, answer FAQs, qualify leads, book appointments or automate repetitive tasks by connecting to your tools." },
            { q: "What tools does it integrate with?", a: "Your website, CRM, email, WhatsApp, spreadsheets and many more. We design the integration around your workflow." },
            { q: "Is my data safe?", a: "Yes. We work with reliable providers and good security practices, and use your data only for the agreed purpose." },
          ],
        },
        {
          title: "After launch",
          icon: LifeBuoy,
          items: [
            { q: "Do you offer maintenance and support?", a: "Yes. We can handle updates, improvements and ongoing support with a maintenance plan tailored to you." },
            { q: "Is the project mine?", a: "Once payment is complete, the code and designs created for you are yours. No lock-in." },
            { q: "Can you handle hosting?", a: "Yes, we can take care of hosting and the domain, or set everything up on your own infrastructure." },
          ],
        },
      ];

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(90%_90%_at_80%_0%,#0b2036_0%,#060b16_60%,#03060d_100%)]" />
        <div className="relative mx-auto max-w-3xl px-6 py-16 text-center sm:py-20">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#2ED3FF]/10 text-[#2ED3FF]">
            <HelpCircle className="h-7 w-7" />
          </div>
          <h1 className="mb-3 text-4xl font-extrabold sm:text-5xl">
            <span className="bg-gradient-to-b from-[#F7FFFF] via-[#2ED3FF] to-[#2563EB] bg-clip-text text-transparent">
              {es ? "Preguntas frecuentes" : "Frequently asked questions"}
            </span>
          </h1>
          <p className="mx-auto max-w-xl text-white/60">
            {es
              ? "Todo lo que sueles querer saber antes de empezar un proyecto con nosotros."
              : "Everything you usually want to know before starting a project with us."}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <div className="space-y-10">
          {categories.map((cat, i) => (
            <Reveal key={cat.title} delay={i * 40}>
              <section>
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2ED3FF]/15 text-[#2ED3FF]">
                    <cat.icon className="h-5 w-5" />
                  </span>
                  <h2 className="text-lg font-semibold sm:text-xl">{cat.title}</h2>
                </div>
                <div className="space-y-3">
                  {cat.items.map((qa, j) => (
                    <AccordionItem key={j} qa={qa} />
                  ))}
                </div>
              </section>
            </Reveal>
          ))}
        </div>

        {/* CTA */}
        <Reveal>
          <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
            <LifeBuoy className="mx-auto mb-3 h-8 w-8 text-[#2ED3FF]" />
            <h3 className="mb-2 text-lg font-semibold sm:text-xl">{es ? "¿Sigues con dudas?" : "Still have questions?"}</h3>
            <p className="mb-5 text-white/60">
              {es
                ? "Escríbenos y te respondemos personalmente, normalmente en menos de 24 horas."
                : "Write to us and we'll reply personally, usually within 24 hours."}
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2ED3FF] to-[#2563EB] px-7 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-slate-950 transition-transform hover:scale-105"
            >
              {es ? "Contáctanos" : "Contact us"}
            </Link>
          </div>
        </Reveal>
      </div>
    </main>
  );
}

export default FAQPage;
