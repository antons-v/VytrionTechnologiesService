"use client";

// Left-column content for the in-scene Contact room: a compact form posting via
// contactAPI. Rendered inside RobotHeroPreview's room overlay.

import { ArrowLeft, Loader2, Send, CheckCircle2, Mail } from "lucide-react";
import { HoneypotField } from "@/components/HoneypotField";
import { useContactForm, CONTACT_INPUT_CLASS as input } from "@/lib/useContactForm";

export function ContactRoomOverlay({ onBack, es }: { onBack: () => void; es: boolean }) {
  const { form, setField, company, setCompany, loading, error, success, submit } = useContactForm({
    failMsg: es ? "No se pudo enviar. Inténtalo de nuevo." : "Couldn't send. Please try again.",
    disposableMsg: es
      ? "Usa un email permanente para que podamos responderte."
      : "Please use a permanent email so we can get back to you.",
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submit();
  };

  return (
    <div className="max-w-md">
      <button onClick={onBack} className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-white/50 transition-colors hover:text-[#2ED3FF]">
        <ArrowLeft className="h-4 w-4" /> {es ? "Volver" : "Back"}
      </button>
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.34em] text-[#2ED3FF]">{es ? "¿Empezamos?" : "Ready to start?"}</p>
      <h2 className="mb-6 text-4xl font-extrabold sm:text-5xl">{es ? "Hablemos" : "Let's talk"}</h2>

      {success ? (
        <div className="rounded-2xl border border-[#2ED3FF]/30 bg-[#2ED3FF]/10 p-6">
          <CheckCircle2 className="mb-3 h-8 w-8 text-[#2ED3FF]" />
          <h3 className="mb-1 text-lg font-semibold">{es ? "¡Mensaje enviado!" : "Message sent!"}</h3>
          <p className="text-sm text-white/60">{es ? "Te responderemos muy pronto." : "We'll get back to you shortly."}</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
          <HoneypotField value={company} onChange={setCompany} />
          <input required disabled={loading} className={input} placeholder={es ? "Tu nombre" : "Your name"} value={form.name} onChange={(e) => setField("name", e.target.value)} />
          <input required type="email" disabled={loading} className={input} placeholder="Email" value={form.email} onChange={(e) => setField("email", e.target.value)} />
          <input required disabled={loading} className={input} placeholder={es ? "Asunto" : "Subject"} value={form.subject} onChange={(e) => setField("subject", e.target.value)} />
          <textarea required rows={4} disabled={loading} className={`${input} resize-none`} placeholder={es ? "Cuéntanos tu proyecto…" : "Tell us about your project…"} value={form.message} onChange={(e) => setField("message", e.target.value)} />
          <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2ED3FF] to-[#2563EB] px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-slate-950 transition-all hover:gap-3 disabled:opacity-60">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {es ? "Enviar" : "Send"}
          </button>
        </form>
      )}
      <a href="mailto:vytrion@vytriontechnologies.com" className="mt-6 inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-[#2ED3FF]">
        <Mail className="h-4 w-4" /> vytrion@vytriontechnologies.com
      </a>
    </div>
  );
}

export default ContactRoomOverlay;
