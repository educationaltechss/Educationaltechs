"use client";

import { useState, useRef, useEffect } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

function getRecaptchaToken(action: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!SITE_KEY) {
      reject(new Error("Missing reCAPTCHA site key"));
      return;
    }

    const grecaptcha = (
      window as unknown as {
        grecaptcha?: {
          ready: (cb: () => void) => void;
          execute: (key: string, opts: { action: string }) => Promise<string>;
        };
      }
    ).grecaptcha;

    if (!grecaptcha || typeof grecaptcha.ready !== "function") {
      reject(new Error("reCAPTCHA not loaded yet"));
      return;
    }

    grecaptcha.ready(async () => {
      try {
        const token = await grecaptcha.execute(SITE_KEY, { action });
        resolve(token);
      } catch (err) {
        reject(err);
      }
    });
  });
}

export default function SubscribeForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [visible, setVisible] = useState(true);
  const formRef = useRef<HTMLFormElement>(null);

  // Auto-hide message after 3 seconds with clean timer cleanup
  useEffect(() => {
    if (!message) return;

    setVisible(true);
    let clearTimer: ReturnType<typeof setTimeout> | null = null;

    const fadeTimer = setTimeout(() => {
      setVisible(false);
      clearTimer = setTimeout(() => {
        setMessage(null);
      }, 300);
    }, 3000);

    return () => {
      clearTimeout(fadeTimer);
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, [message]);

  // Load reCAPTCHA v3 script once
  useEffect(() => {
    if (!SITE_KEY || typeof document === "undefined") return;

    const existing = document.querySelector(
      'script[src^="https://www.google.com/recaptcha/api.js"]'
    );
    if (existing) return;

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(SITE_KEY)}`;
    script.async = true;
    document.body.appendChild(script);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const inputEl = formRef.current?.elements.namedItem(
      "email"
    ) as HTMLInputElement | null;
    const email = inputEl?.value.trim() || "";

    if (!email) {
      setMessage({ text: "Please enter a valid email address.", type: "error" });
      return;
    }

    setLoading(true);

    try {
      const token = await getRecaptchaToken("subscribe");

      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setMessage({
          text: data.message || "Subscribed successfully!",
          type: "success",
        });
        formRef.current?.reset();
      } else {
        setMessage({
          text: data.error || "Subscription failed.",
          type: "error",
        });
      }
    } catch (err) {
      console.error("Subscribe error:", err);
      setMessage({
        text: "Could not verify request or reach server. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex flex-col gap-2.5"
    >
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Enter your email"
          aria-label="Email address"
          required
          className="flex-1 px-4 py-2.5 rounded-lg bg-white text-gray-900 placeholder:text-gray-500 border-2 border-white focus:border-yellow-300 focus:outline-none text-sm sm:text-base"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 bg-yellow-400 text-gray-950 font-semibold rounded-lg hover:bg-yellow-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shrink-0"
        >
          {loading ? "Subscribing…" : "Subscribe"}
        </button>
      </div>

      {message && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-1 px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 transition-opacity duration-300 ${
            visible ? "opacity-100" : "opacity-0"
          } ${
            message.type === "success"
              ? "bg-green-100 text-green-800 border border-green-400"
              : "bg-red-100 text-red-800 border border-red-400"
          }`}
        >
          <span aria-hidden="true" className="font-bold">
            {message.type === "success" ? "✔️" : "✖️"}
          </span>
          <span>{message.text}</span>
        </div>
      )}
    </form>
  );
}