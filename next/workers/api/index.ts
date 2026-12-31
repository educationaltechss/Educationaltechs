export interface Env {
  SANITY_PROJECT_ID: string;
  SANITY_DATASET: string;
  SANITY_API_VERSION?: string;
  SANITY_API_TOKEN: string;
  SANITY_WEBHOOK_SECRET?: string;
  RECAPTCHA_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  CONTACT_TO_EMAIL?: string;
  SITE_URL?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ORIGINS = new Set([
  "https://educationaltechs.com",
  "https://www.educationaltechs.com",
]);

function corsHeaders(origin: string | null): HeadersInit {
  const allowOrigin =
    origin && ALLOWED_ORIGINS.has(origin) ? origin : "https://educationaltechs.com";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

function json(data: unknown, status = 200, origin: string | null = null, extraHeaders?: HeadersInit) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(origin),
      ...extraHeaders,
    },
  });
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanityBaseUrl(env: Env, useCdn: boolean): string {
  const projectId = env.SANITY_PROJECT_ID.trim();
  const dataset = (env.SANITY_DATASET || "production").trim();
  const apiVersion = (env.SANITY_API_VERSION || "2024-01-01").trim();
  const host = useCdn ? `${projectId}.apicdn.sanity.io` : `${projectId}.api.sanity.io`;
  return `https://${host}/v${apiVersion.replace(/^v/i, "")}/data`;
}

async function sanityQuery<T>(
  env: Env,
  groq: string,
  params: Record<string, string> = {},
  useCdn = false
): Promise<T> {
  const url = new URL(`${sanityBaseUrl(env, useCdn)}/query/${env.SANITY_DATASET || "production"}`);
  url.searchParams.set("query", groq);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(`$${k}`, JSON.stringify(v));
  }

  const res = await fetch(url.toString(), {
    headers: env.SANITY_API_TOKEN && !useCdn
      ? { Authorization: `Bearer ${env.SANITY_API_TOKEN}` }
      : undefined,
  });

  if (!res.ok) {
    throw new Error(`Sanity query failed (${res.status}): ${await res.text()}`);
  }
  const data = (await res.json()) as { result: T };
  return data.result;
}

async function sanityMutate(env: Env, mutations: unknown[]): Promise<void> {
  const url = `${sanityBaseUrl(env, false)}/mutate/${env.SANITY_DATASET || "production"}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.SANITY_API_TOKEN}`,
    },
    body: JSON.stringify({ mutations }),
  });

  if (!res.ok) {
    throw new Error(`Sanity mutate failed (${res.status}): ${await res.text()}`);
  }
}

function randomHexToken(bytes = 24): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifySanityWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): Promise<boolean> {
  // Sanity sends: t=<timestamp>,v1=<base64-or-hex-hmac>
  if (!signatureHeader || !secret) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((p) => {
      const idx = p.indexOf("=");
      return idx === -1 ? [p, ""] : [p.slice(0, idx).trim(), p.slice(idx + 1).trim()];
    })
  );
  const timestamp = parts.t;
  const provided = parts.v1;
  if (!timestamp || !provided) return false;

  const payload = `${timestamp}.${rawBody}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  const sigBytes = new Uint8Array(sigBuf);

  // Compare against hex or base64 encoding
  const hex = Array.from(sigBytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const b64 = btoa(String.fromCharCode(...sigBytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  return provided === hex || provided === b64 || provided === btoa(String.fromCharCode(...sigBytes));
}

async function sendResendEmail(env: Env, payload: Record<string, unknown>): Promise<boolean> {
  if (!env.RESEND_API_KEY) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  return res.ok;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    const path = url.pathname.replace(/\/+$/, "");

    try {
      // GET /api/comments?postId=...
      if (path === "/api/comments" && request.method === "GET") {
        const postId = url.searchParams.get("postId")?.trim();
        if (!postId) return json({ error: "Missing postId" }, 400, origin);

        const comments = await sanityQuery<unknown[]>(
          env,
          `*[
            _type == "comment" &&
            post._ref == $postId &&
            approved == true &&
            !(_id in path("drafts.**"))
          ] | order(coalesce(createdAt, _createdAt) asc) {
            _id,
            name,
            comment,
            isAdminReply,
            "createdAt": coalesce(createdAt, _createdAt),
            parent->{_id}
          }`,
          { postId },
          true
        );

        return json(Array.isArray(comments) ? comments : [], 200, origin, {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        });
      }

      // POST /api/comment
      if (path === "/api/comment" && request.method === "POST") {
        const { name, email, comment, postId, parentId, token } = (await request.json()) as {
          name?: string;
          email?: string;
          comment?: string;
          postId?: string;
          parentId?: string;
          token?: string;
        };

        if (!name || !email || !comment || !postId || !token) {
          return json({ error: "Missing fields" }, 400, origin);
        }

        if (env.RECAPTCHA_SECRET_KEY) {
          const form = new URLSearchParams({
            secret: env.RECAPTCHA_SECRET_KEY,
            response: token,
          });
          const captchaRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: form.toString(),
          });
          const captchaData = (await captchaRes.json()) as { success?: boolean; score?: number };
          if (!captchaData.success || (captchaData.score ?? 0) < 0.5) {
            return json({ error: "Captcha verification failed." }, 400, origin);
          }
        }

        await sanityMutate(env, [
          {
            create: {
              _type: "comment",
              name: String(name).trim(),
              email: String(email).trim().toLowerCase(),
              comment: String(comment).trim(),
              post: { _type: "reference", _ref: postId },
              ...(parentId ? { parent: { _type: "reference", _ref: parentId } } : {}),
              approved: false,
            },
          },
        ]);

        return json({ success: true, message: "Comment submitted for approval." }, 200, origin);
      }

      // POST /api/contact
      if (path === "/api/contact" && request.method === "POST") {
        const body = (await request.json()) as Record<string, unknown>;
        if (body.website) return json({ ok: true }, 200, origin);

        const name = String(body.name ?? "").trim();
        const email = String(body.email ?? "").trim().toLowerCase();
        const subject = String(body.subject ?? "").trim();
        const message = String(body.message ?? "").trim();

        if (name.length < 2 || name.length > 100) {
          return json({ error: "Please enter your name (2–100 characters)." }, 400, origin);
        }
        if (!EMAIL_REGEX.test(email)) {
          return json({ error: "Please enter a valid email address." }, 400, origin);
        }
        if (subject.length < 3 || subject.length > 150) {
          return json({ error: "Please enter a subject (3–150 characters)." }, 400, origin);
        }
        if (message.length < 10 || message.length > 5000) {
          return json({ error: "Please enter a message (at least 10 characters)." }, 400, origin);
        }

        let savedToSanity = false;
        let emailedToZoho = false;

        if (env.SANITY_PROJECT_ID && env.SANITY_API_TOKEN) {
          try {
            await sanityMutate(env, [
              {
                create: {
                  _type: "contactMessage",
                  name,
                  email,
                  subject,
                  message,
                  status: "unread",
                  submittedAt: new Date().toISOString(),
                },
              },
            ]);
            savedToSanity = true;
          } catch (err) {
            console.error("Sanity contactMessage error:", err);
          }
        }

        const toInbox = (env.CONTACT_TO_EMAIL || "contact@educationaltechs.com").trim();
        const fromAddress = (env.RESEND_FROM_EMAIL || "EducationalTechs <onboarding@resend.dev>").trim();

        emailedToZoho = await sendResendEmail(env, {
          from: fromAddress,
          to: [toInbox],
          reply_to: email,
          subject: `[Contact Form] ${subject}`,
          text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
        });

        if (!savedToSanity && !emailedToZoho) {
          return json({ error: "Message could not be delivered." }, 500, origin);
        }

        return json({ ok: true, message: "Thank you! Your message has been sent." }, 200, origin);
      }

      // POST /api/subscribe
      if (path === "/api/subscribe" && request.method === "POST") {
        const body = (await request.json()) as Record<string, unknown>;
        if (body.website) return json({ ok: true }, 200, origin);

        const email = String(body.email ?? "").trim().toLowerCase();
        if (!EMAIL_REGEX.test(email)) {
          return json({ error: "Please enter a valid email address." }, 400, origin);
        }

        const existing = await sanityQuery<{
          _id: string;
          status?: string;
          unsubscribeToken?: string;
        } | null>(
          env,
          `*[_type == "subscriber" && email == $email][0]{ _id, status, unsubscribeToken }`,
          { email }
        );

        const token = existing?.unsubscribeToken || randomHexToken(24);
        const now = new Date().toISOString();

        if (existing) {
          if (existing.status === "active") {
            return json(
              { ok: true, message: "You are already subscribed to EducationalTechs!" },
              200,
              origin
            );
          }
          await sanityMutate(env, [
            {
              patch: {
                id: existing._id,
                set: { status: "active", unsubscribeToken: token, subscribedAt: now },
              },
            },
          ]);
        } else {
          await sanityMutate(env, [
            {
              create: {
                _type: "subscriber",
                email,
                status: "active",
                unsubscribeToken: token,
                subscribedAt: now,
              },
            },
          ]);
        }

        const siteUrl = (env.SITE_URL || "https://educationaltechs.com").replace(/\/$/, "");
        const unsubscribeUrl = `${siteUrl}/api/unsubscribe?token=${token}`;
        const fromAddress = (
          env.RESEND_FROM_EMAIL || "EducationalTechs <noreply@educationaltechs.com>"
        ).trim();

        await sendResendEmail(env, {
          from: fromAddress,
          to: [email],
          reply_to: "contact@educationaltechs.com",
          subject: "Welcome to EducationalTechs!",
          headers: { "List-Unsubscribe": `<${unsubscribeUrl}>` },
          text: [
            "Thanks for subscribing to EducationalTechs!",
            "",
            "You'll receive updates when we publish new guides across technology, education, career development, and science.",
            "",
            `Unsubscribe anytime: ${unsubscribeUrl}`,
          ].join("\n"),
        });

        return json(
          { ok: true, message: "Subscribed! Check your inbox for a welcome note." },
          200,
          origin
        );
      }

      // GET /api/unsubscribe?token=...
      if (path === "/api/unsubscribe" && request.method === "GET") {
        const token = (url.searchParams.get("token") || "").trim();
        if (!token) return new Response("Invalid unsubscribe link.", { status: 400 });

        const sub = await sanityQuery<{ _id: string; email: string } | null>(
          env,
          `*[_type == "subscriber" && unsubscribeToken == $token][0]{ _id, email }`,
          { token }
        );

        if (!sub) {
          return new Response("Subscription not found or already removed.", { status: 404 });
        }

        await sanityMutate(env, [
          { patch: { id: sub._id, set: { status: "unsubscribed" } } },
        ]);

        const safeEmail = escapeHtml(sub.email);
        return new Response(
          `<!doctype html>
          <html lang="en">
            <head><meta charset="utf-8"><title>Unsubscribed | EducationalTechs</title></head>
            <body style="font-family:system-ui,sans-serif;max-width:480px;margin:80px auto;padding:0 16px;text-align:center;">
              <h1>You've been unsubscribed</h1>
              <p><strong>${safeEmail}</strong> will no longer receive newsletter updates from EducationalTechs.</p>
              <p><a href="https://educationaltechs.com">Return to EducationalTechs</a></p>
            </body>
          </html>`,
          { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
        );
      }

      // POST /api/notify-subscribers
      if (path === "/api/notify-subscribers" && request.method === "POST") {
        const secret = (env.SANITY_WEBHOOK_SECRET || "").trim();
        if (!secret) {
          return json({ error: "SANITY_WEBHOOK_SECRET is not configured." }, 500, origin);
        }

        const rawBody = await request.text();
        const sig = request.headers.get("sanity-webhook-signature");
        const valid = await verifySanityWebhookSignature(rawBody, sig, secret);
        if (!valid) return json({ error: "Invalid signature." }, 401, origin);

        const payload = JSON.parse(rawBody) as {
          _id: string;
          _type: string;
          title?: string;
          slug?: { current?: string };
          excerpt?: string;
          notified?: boolean;
        };

        if (
          payload._type !== "post" ||
          payload.notified === true ||
          !payload.slug?.current ||
          !payload.title
        ) {
          return json({ ok: true, skipped: true }, 200, origin);
        }

        const subscribers = await sanityQuery<Array<{ email: string; unsubscribeToken?: string }>>(
          env,
          `*[_type == "subscriber" && status == "active" && defined(email)]{ email, unsubscribeToken }`
        );

        if (!subscribers.length) {
          await sanityMutate(env, [{ patch: { id: payload._id, set: { notified: true } } }]);
          return json({ ok: true, sent: 0 }, 200, origin);
        }

        const siteUrl = (env.SITE_URL || "https://educationaltechs.com").replace(/\/$/, "");
        const postUrl = `${siteUrl}/post/${payload.slug.current}`;
        const fromAddress = (
          env.RESEND_FROM_EMAIL || "EducationalTechs <noreply@educationaltechs.com>"
        ).trim();

        const emailPayloads = subscribers.map((sub) => {
          const unsubscribeUrl = sub.unsubscribeToken
            ? `${siteUrl}/api/unsubscribe?token=${sub.unsubscribeToken}`
            : `${siteUrl}/contact`;

          return {
            from: fromAddress,
            to: [sub.email],
            reply_to: "contact@educationaltechs.com",
            subject: `New Article: ${payload.title}`,
            headers: { "List-Unsubscribe": `<${unsubscribeUrl}>` },
            text: [
              `New on EducationalTechs: ${payload.title}`,
              "",
              payload.excerpt ? `${payload.excerpt}\n` : "",
              `Read the full article: ${postUrl}`,
              "",
              "---",
              `Unsubscribe anytime: ${unsubscribeUrl}`,
            ]
              .filter(Boolean)
              .join("\n"),
          };
        });

        for (let i = 0; i < emailPayloads.length; i += 100) {
          const chunk = emailPayloads.slice(i, i + 100);
          const res = await fetch("https://api.resend.com/emails/batch", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${env.RESEND_API_KEY!.trim()}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(chunk),
          });
          if (!res.ok) {
            console.error("Resend batch error:", res.status, await res.text());
            return json({ error: "Failed to send batch notification." }, 502, origin);
          }
        }

        await sanityMutate(env, [{ patch: { id: payload._id, set: { notified: true } } }]);
        return json({ ok: true, sent: subscribers.length }, 200, origin);
      }

      return json({ error: "Not found" }, 404, origin);
    } catch (err) {
      console.error("Worker error:", err);
      return json({ error: "Internal server error" }, 500, origin);
    }
  },
};
