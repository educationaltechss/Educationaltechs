import { NextResponse } from "next/server";
import { createClient } from "@sanity/client";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSanityApiVersion(): string {
  const raw = (process.env.NEXT_PUBLIC_SANITY_API_VERSION || "")
    .trim()
    .replace(/^v/i, "");
  return raw === "1" || /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : "2024-01-01";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Honeypot anti-spam check
    if (body.website) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const subject = String(body.subject ?? "").trim();
    const message = String(body.message ?? "").trim();

    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Please enter your name (2–100 characters)." },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!subject || subject.length < 3 || subject.length > 150) {
      return NextResponse.json(
        { error: "Please enter a subject (3–150 characters)." },
        { status: 400 }
      );
    }

    if (!message || message.length < 10 || message.length > 5000) {
      return NextResponse.json(
        { error: "Please enter a message (at least 10 characters)." },
        { status: 400 }
      );
    }

    let savedToSanity = false;
    let emailedToZoho = false;

    // 1. Save message in Sanity CMS
    const projectId = (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "").trim();
    const sanityToken = (
      process.env.SANITY_API_TOKEN ||
      process.env.SANITY_WRITE_TOKEN ||
      ""
    ).trim();

    if (projectId && sanityToken) {
      try {
        const writeClient = createClient({
          projectId,
          dataset: (process.env.NEXT_PUBLIC_SANITY_DATASET || "production").trim(),
          apiVersion: getSanityApiVersion(),
          token: sanityToken,
          useCdn: false,
        });

        await writeClient.create({
          _type: "contactMessage",
          name,
          email,
          subject,
          message,
          status: "unread",
          submittedAt: new Date().toISOString(),
        });
        savedToSanity = true;
      } catch (sanityErr) {
        console.error("Sanity contactMessage write error:", sanityErr);
      }
    }

    // 2. Forward notification to Zoho Mail inbox via Resend
    const resendApiKey = (process.env.RESEND_API_KEY || "").trim();
    const zohoInbox = (
      process.env.CONTACT_TO_EMAIL || "contact@educationaltechs.com"
    ).trim();
    const fromAddress = (
      process.env.RESEND_FROM_EMAIL ||
      "EducationalTechs <onboarding@resend.dev>"
    ).trim();

    if (resendApiKey) {
      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [zohoInbox],
            reply_to: email,
            subject: `[Contact Form] ${subject}`,
            text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
          }),
        });

        if (resendRes.ok) {
          emailedToZoho = true;
        } else {
          console.error("Resend delivery failed:", await resendRes.text());
        }
      } catch (resendErr) {
        console.error("Resend fetch error:", resendErr);
      }
    }

    if (!savedToSanity && !emailedToZoho) {
      return NextResponse.json(
        {
          error:
            "Message could not be delivered. Check server logs for Sanity or Resend configuration.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ok: true, message: "Thank you! Your message has been sent." },
      { status: 200 }
    );
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}