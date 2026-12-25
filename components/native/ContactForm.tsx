"use client";

import { useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

export default function ContactForm({ strings }: { strings: UiStrings["contactForm"] }) {
  const [status, setStatus] = useState<"idle" | "sending" | "stored" | "failed">("idle");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(data.get("email") ?? ""), message: String(data.get("message") ?? "") }),
      });
      if (response.ok) {
        setStatus("stored");
        form.reset();
      } else {
        setStatus("failed");
      }
    } catch {
      setStatus("failed");
    }
  }

  const busy = status === "sending";
  return (
    <form data-shipsite-contact className="contact-form" onSubmit={submit}>
      <label className="contact-field">
        <span>{strings.email}</span>
        <input type="email" name="email" required placeholder={strings.emailPlaceholder} autoComplete="email" />
      </label>
      <label className="contact-field">
        <span>{strings.message}</span>
        <textarea name="message" required rows={6} placeholder={strings.messagePlaceholder} />
      </label>
      <button type="submit" className="ss-primary" aria-busy={busy} disabled={busy}>
        {busy ? strings.sending : strings.submit}
      </button>
      <p data-shipsite-status role="status" aria-live="polite" className="contact-status" data-state={status}>
        {status === "stored" ? strings.stored : status === "failed" ? strings.failed : strings.retention}
      </p>
    </form>
  );
}
