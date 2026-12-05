"use client";

import { useEffect, useRef, useState } from "react";
import { ADSENSE_CLIENT } from "@/src/config/ads";

export type AdVariant = "auto" | "in-article";

interface LazyAdProps {
  slot: string;
  client?: string;
  variant?: AdVariant;
  eager?: boolean;
  className?: string;
}

export default function LazyAd({
  slot,
  client = ADSENSE_CLIENT,
  variant = "auto",
  eager = false,
  className = "",
}: LazyAdProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const [visible, setVisible] = useState(eager);

  useEffect(() => {
    if (visible) return;
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "400px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible || pushedRef.current || !client || !slot) return;

    let attempts = 0;
    let timerId: number | undefined;

    const tryPush = () => {
      const insEl = insRef.current;
      if (!insEl || pushedRef.current) return;

      if (
        insEl.getAttribute("data-adsbygoogle-status") ||
        insEl.getAttribute("data-ad-status")
      ) {
        pushedRef.current = true;
        return;
      }

      const win = window as unknown as { adsbygoogle?: unknown[] };
      if (Array.isArray(win.adsbygoogle)) {
        try {
          win.adsbygoogle.push({});
          pushedRef.current = true;
          return;
        } catch (e) {
          console.error("AdSense push error:", e);
        }
      }

      attempts += 1;
      if (attempts < 20) {
        timerId = window.setTimeout(tryPush, 250);
      }
    };

    const rafId = window.requestAnimationFrame(tryPush);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId) window.clearTimeout(timerId);
    };
  }, [visible, client, slot]);

  if (!client || !slot) return null;

  const isInArticle = variant === "in-article";

  return (
    <div
      ref={containerRef}
      aria-label="Advertisement"
      className={`my-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-900/60 p-3 sm:p-4 text-center overflow-hidden ${className}`}
    >
      <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
        Advertisement
      </p>
      {visible && (
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{
            display: "block",
            textAlign: isInArticle ? "center" : undefined,
            minHeight: "90px",
          }}
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format={isInArticle ? "fluid" : "auto"}
          {...(isInArticle
            ? { "data-ad-layout": "in-article" }
            : { "data-full-width-responsive": "true" })}
        />
      )}
    </div>
  );
}