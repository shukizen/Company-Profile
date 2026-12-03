"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { WhatsAppMark } from "@/components/whatsapp-mark";

export interface ConsultationServiceOption {
  slug: string;
  title: string;
}

interface ConsultationFormProps {
  services: readonly ConsultationServiceOption[];
}

export function ConsultationForm({ services }: ConsultationFormProps) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [serviceSlug, setServiceSlug] = useState(services[0]?.slug ?? "");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{ whatsappUrl: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Nama lengkap wajib diisi (minimal 2 karakter).");
      return;
    }
    if (whatsapp.replace(/\D/g, "").length < 8) {
      setError("Masukkan nomor WhatsApp yang valid (minimal 8 digit).");
      return;
    }
    if (message.trim().length < 5) {
      setError("Ceritakan kebutuhan website Anda secara singkat (minimal 5 karakter).");
      return;
    }

    const selectedService = services.find((item) => item.slug === serviceSlug);

    setSubmitting(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          whatsapp: whatsapp.trim(),
          serviceSlug: serviceSlug || null,
          serviceLabel: selectedService?.title ?? null,
          message: message.trim(),
          website,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        whatsappUrl?: string;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error || "Gagal mengirim permintaan konsultasi. Silakan coba lagi.");
        setSubmitting(false);
        return;
      }

      setSubmitted({ whatsappUrl: data.whatsappUrl ?? "" });
      setName("");
      setWhatsapp("");
      setMessage("");
      setSubmitting(false);
    } catch {
      setError("Koneksi bermasalah. Silakan coba beberapa saat lagi.");
      setSubmitting(false);
    }
  }

  return (
    <div className="contact-form-wrap" id="consultation-form">
      <div className="contact-form-head">
        <div>
          <span className="contact-map-eyebrow">FORMULIR KONSULTASI SINGKAT</span>
          <h3>Kirim detail kebutuhan Anda</h3>
        </div>
        <p>Pesan langsung tercatat oleh tim kami untuk ditindaklanjuti via WhatsApp.</p>
      </div>

      {submitted ? (
        <div className="contact-form-success" role="status">
          <div className="contact-form-success-copy">
            <CheckCircle2 size={22} aria-hidden="true" />
            <div>
              <strong>Permintaan konsultasi berhasil dikirim.</strong>
              <p>Tim JCPWebSolutions akan segera menghubungi Anda melalui WhatsApp.</p>
            </div>
          </div>
          <div className="contact-form-success-actions">
            {submitted.whatsappUrl ? (
              <a
                className="contact-form-wa-btn"
                href={submitted.whatsappUrl}
                target="_blank"
                rel="noreferrer"
              >
                <WhatsAppMark className="whatsapp-mark" />
                <span>Lanjut di WhatsApp</span>
              </a>
            ) : null}
            <button
              type="button"
              className="contact-form-reset-btn"
              onClick={() => setSubmitted(null)}
            >
              Kirim pesan lain
            </button>
          </div>
        </div>
      ) : (
        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          {/* Hidden honeypot field */}
          <div className="contact-form-hp" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          {error ? (
            <div className="contact-form-error" role="alert">
              {error}
            </div>
          ) : null}

          <div className="contact-form-grid">
            <div className="contact-field">
              <label htmlFor="lead-name">Nama / Nama Bisnis</label>
              <input
                id="lead-name"
                name="name"
                type="text"
                required
                placeholder="Contoh: Budi Santoso"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="contact-field">
              <label htmlFor="lead-whatsapp">Nomor WhatsApp</label>
              <input
                id="lead-whatsapp"
                name="whatsapp"
                type="tel"
                required
                placeholder="Contoh: 0812-3456-7890"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="contact-field">
              <label htmlFor="lead-service">Jenis Website</label>
              <select
                id="lead-service"
                name="serviceSlug"
                value={serviceSlug}
                onChange={(e) => setServiceSlug(e.target.value)}
                disabled={submitting}
              >
                {services.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.title}
                  </option>
                ))}
                <option value="belum-yakin">Belum yakin, butuh arahan</option>
              </select>
            </div>
          </div>

          <div className="contact-form-bottom">
            <div className="contact-field contact-field-grow">
              <label htmlFor="lead-message">Kebutuhan Singkat</label>
              <textarea
                id="lead-message"
                name="message"
                rows={2}
                required
                placeholder="Ceritakan bidang usaha, fitur yang diinginkan, atau target waktu tayang..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={submitting}
              />
            </div>

            <button type="submit" className="contact-form-submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={17} className="adm-spin" aria-hidden="true" />
                  <span>Mengirim...</span>
                </>
              ) : (
                <>
                  <Send size={16} aria-hidden="true" />
                  <span>Kirim Konsultasi</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
