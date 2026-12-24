"use client";

import { useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";

const emptyForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

type ContactResponse = { ok: boolean; message: string; inquiry_id: number };

export function ContactForm() {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const updateField =
    (field: keyof typeof emptyForm) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
      if (errorMessage) setErrorMessage(null);
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await apiFetch<ContactResponse>("/api/contact", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }),
      });
      setSuccessMessage(res.message || "Thank you for contacting us! Your message has been received.");
      setForm(emptyForm);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.detail);
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {successMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-[10px] border-l-4 border-gold bg-gold/10 px-4 py-3 text-sm font-medium leading-6 text-black"
        >
          {successMessage}
        </div>
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-[10px] border border-sale/20 bg-sale/5 px-4 py-3 text-sm font-medium leading-6 text-sale"
        >
          {errorMessage}
        </div>
      ) : null}

      <label className="block">
        <span className="mb-2 block text-base font-medium text-black">
          Your name
        </span>
        <input
          name="name"
          required
          value={form.name}
          onChange={updateField("name")}
          placeholder="Abc"
          className="field rounded-[10px]"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-base font-medium text-black">
          Email address
        </span>
        <input
          type="email"
          name="email"
          required
          value={form.email}
          onChange={updateField("email")}
          placeholder="Abc@def.com"
          className="field rounded-[10px]"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-base font-medium text-black">
          Subject
        </span>
        <input
          name="subject"
          value={form.subject}
          onChange={updateField("subject")}
          placeholder="This is an optional"
          className="field rounded-[10px]"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-base font-medium text-black">
          Message
        </span>
        <textarea
          name="message"
          rows={5}
          required
          value={form.message}
          onChange={updateField("message")}
          placeholder="Hi! i'd like to ask about"
          className="field resize-none rounded-[10px]"
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full max-w-[237px] rounded-[5px] bg-gold py-4 text-base text-white transition-colors hover:bg-[#a17a26] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? "Sending..." : "Submit"}
      </button>
    </form>
  );
}
