"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface CommentItem {
  _id: string;
  name: string;
  comment: string;
  createdAt?: string;
  parent?: { _id: string };
}

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";

export default function Comments({ postId }: { postId: string }) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [visible, setVisible] = useState(false);

  const sectionRef = useRef<HTMLDivElement>(null);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadComments = useCallback(async () => {
    try {
      const res = await fetch(`/api/comments?postId=${encodeURIComponent(postId)}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setComments(Array.isArray(data) ? data : []);
    } catch {
      // Ignore transient fetch errors on initial load
    }
  }, [postId]);

  // Auto-hide toast/inline message safely
  useEffect(() => {
    if (!message) return;

    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    if (clearTimeoutRef.current) clearTimeout(clearTimeoutRef.current);

    const showTimer = setTimeout(() => setVisible(true), 10);

    hideTimeoutRef.current = setTimeout(() => {
      setVisible(false);
      clearTimeoutRef.current = setTimeout(() => {
        setMessage(null);
      }, 300);
    }, 3500);

    return () => {
      clearTimeout(showTimer);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
      if (clearTimeoutRef.current) clearTimeout(clearTimeoutRef.current);
    };
  }, [message]);

  // Load reCAPTCHA v3 script once
  useEffect(() => {
    if (!SITE_KEY || typeof window === "undefined") return;

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-recaptcha-v3="true"]'
    );
    if (existingScript) return;

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(SITE_KEY)}`;
    script.async = true;
    script.defer = true;
    script.dataset.recaptchaV3 = "true";
    document.body.appendChild(script);
  }, []);

  // Fetch approved comments when postId changes
  useEffect(() => {
    loadComments();
  }, [loadComments]);

  async function getRecaptchaToken(): Promise<string> {
    if (!SITE_KEY) return "";

    const grecaptcha = (window as any).grecaptcha;
    if (!grecaptcha?.ready || !grecaptcha?.execute) {
      throw new Error("reCAPTCHA not ready");
    }

    return new Promise((resolve, reject) => {
      grecaptcha.ready(async () => {
        try {
          const token = await grecaptcha.execute(SITE_KEY, {
            action: "comment",
          });
          resolve(token || "");
        } catch (err) {
          reject(err);
        }
      });
    });
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
    parentId?: string
  ) {
    e.preventDefault();
    if (loading) return;

    const form = e.currentTarget;
    const nameInput = form.elements.namedItem("name") as HTMLInputElement | null;
    const emailInput = form.elements.namedItem("email") as HTMLInputElement | null;
    const commentInput = form.elements.namedItem(
      "comment"
    ) as HTMLTextAreaElement | null;

    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";
    const text = commentInput?.value.trim() || "";

    if (!name || !email || !text) {
      setMessage({
        text: "Please fill out your name, email, and comment.",
        type: "error",
      });
      return;
    }

    setLoading(true);
    try {
      const token = await getRecaptchaToken();

      const res = await fetch("/api/comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          comment: text,
          postId,
          parentId,
          token,
        }),
      });

      if (res.ok) {
        setMessage({
          text: "Thanks! Your comment has been submitted and is awaiting approval.",
          type: "success",
        });
        form.reset();
        const detailsEl = form.closest("details");
        if (detailsEl) detailsEl.open = false;
        await loadComments();
      } else {
        const errData = await res.json().catch(() => null);
        setMessage({
          text: errData?.error || "Failed to submit comment. Please try again.",
          type: "error",
        });
      }
    } catch {
      setMessage({
        text: "Network or verification error. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  const inputClassName =
    "w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500";

  function renderComments(parentId: string | null = null) {
    const filtered = comments.filter((c) =>
      c.parent ? c.parent._id === parentId : parentId === null
    );

    return filtered.map((c) => (
      <div
        key={c._id}
        className="mb-4 border-l-2 border-gray-200 dark:border-gray-700 pl-4"
      >
        <p className="font-semibold text-sm text-gray-900 dark:text-white">
          {c.name}
        </p>
        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 whitespace-pre-line">
          {c.comment}
        </p>

        <details className="mt-2 group">
          <summary className="cursor-pointer text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline select-none">
            Reply
          </summary>
          <form
            className="mt-2.5 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 space-y-2"
            onSubmit={(e) => handleSubmit(e, c._id)}
          >
            <input
              type="text"
              name="name"
              placeholder="Your name"
              className={inputClassName}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Your email (never published)"
              className={inputClassName}
              required
            />
            <textarea
              name="comment"
              placeholder="Write a reply..."
              className={inputClassName}
              rows={2}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 text-xs sm:text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
            >
              {loading ? "Posting..." : "Post Reply"}
            </button>
          </form>
        </details>

        <div className="ml-3 sm:ml-6 mt-3">{renderComments(c._id)}</div>
      </div>
    ));
  }

  return (
    <div className="mt-4" ref={sectionRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition cursor-pointer"
      >
        {open
          ? "Hide Comments"
          : `💬 Comments (${comments.length}) — Add Comment or Feedback`}
      </button>

      {open && (
        <div className="mt-6 p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/60">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Comments ({comments.length})
          </h3>

          {message && (
            <div
              role="status"
              aria-live="polite"
              className={`mb-4 px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 transition-opacity duration-300 ${
                visible ? "opacity-100" : "opacity-0"
              } ${
                message.type === "success"
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                  : "bg-red-50 text-red-800 border border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800"
              }`}
            >
              <span aria-hidden="true">
                {message.type === "success" ? "✔️" : "✖️"}
              </span>
              <span>{message.text}</span>
            </div>
          )}

          <form className="mb-8 space-y-2.5" onSubmit={(e) => handleSubmit(e)}>
            <input
              type="text"
              name="name"
              placeholder="Your name"
              className={inputClassName}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Your email (never published)"
              className={inputClassName}
              required
            />
            <textarea
              name="comment"
              placeholder="Share your thoughts, questions, or insights..."
              className={inputClassName}
              rows={4}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
            >
              {loading ? "Posting..." : "Post Comment"}
            </button>
          </form>

          {comments.length > 0 ? (
            <div className="space-y-4">{renderComments()}</div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No approved comments yet. Start the conversation above!
            </p>
          )}
        </div>
      )}
    </div>
  );
}