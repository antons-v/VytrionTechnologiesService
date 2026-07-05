"use client";

// Shared logic for the contact form (currently the in-scene ContactRoomOverlay).
// Holds the field state, a hidden honeypot (`company`, must stay empty — bots
// fill it), and the submit call. The form keeps its own markup/animations and
// just drives this hook; keeping the logic here avoids re-duplicating it if a
// second contact surface is added later.

import { useState } from "react";
import { contactAPI } from "@/lib/api";

export type ContactFields = { name: string; email: string; subject: string; message: string };
const EMPTY: ContactFields = { name: "", email: "", subject: "", message: "" };

// Shared input styling so both forms stay visually identical.
export const CONTACT_INPUT_CLASS =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-white placeholder-white/30 transition-all focus:border-[#2ED3FF]/60 focus:outline-none focus:ring-2 focus:ring-[#2ED3FF]/20 disabled:opacity-50";

export function useContactForm(opts?: { failMsg?: string; disposableMsg?: string }) {
  const [form, setForm] = useState<ContactFields>(EMPTY);
  const [company, setCompany] = useState(""); // honeypot — real users never touch it
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const setField = (k: keyof ContactFields, v: string) => setForm((f) => ({ ...f, [k]: v }));

  // Returns true on success so callers can trigger their own success animations.
  const submit = async (): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await contactAPI.create({
        name: form.name,
        email: form.email,
        subject: form.subject || undefined,
        message: form.message,
        company, // honeypot; the API silently drops submissions that fill it
      });
      setForm(EMPTY);
      setSuccess(true);
      return true;
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { error?: string; code?: string } } }).response?.data;
      if (data?.code === "disposable_email" && opts?.disposableMsg) {
        setError(opts.disposableMsg);
      } else {
        setError(data?.error || opts?.failMsg || "Couldn't send. Please try again.");
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { form, setField, company, setCompany, loading, error, success, setSuccess, submit };
}
