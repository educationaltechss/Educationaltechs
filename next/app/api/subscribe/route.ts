import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSanityWriteClient } from "@/lib/sanityWrite";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Optional honeypot check
    if (body.website) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const email = String(body.email ?? "").trim().toLowerCase();
    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const client = getSanityWriteClient();
    if (!client) {
      return NextResponse.json(
        { error: "Subscription service is not configured." },
        { status: 500 }
      );
    }

    // Check if subscriber already exists
    const existing = await client.fetch<{
      _id: string;
      status?: string;
      unsubscribeToken?: string;
    } | null>(
      `*[_type == "subscriber" && email == $email][0]{ _id, status, unsubscribeToken }`,
      { email }
    );

    const token =
      existing?.unsubscribeToken || crypto.randomBytes(24).toString("hex");

    if (existing) {
      if (existing.status === "active") {
        return NextResponse.json(
          { ok: true, message: "You are already subscribed to EducationalTechs!" },
          { status: 200 }
        );
      }

      // Re-activate previously unsubscribed user
      await client
        .patch(existing._id)
        .set({
          status: "active",
          unsubscribeToken: token,
          subscribedAt: new Date().toISOString(),
        })
        .commit();
    } else {
      await client.create({
        _type: "subscriber",
        email,
        status: "active",
        unsubscribeToken: token,
        subscribedAt: new Date().toISOString(),
      });
    }

    // Send Welcome Email via Resend
    const resendApiKey = (process.env.RESEND_API_KEY || "").trim();
    const fromAddress = (
      process.env.RESEND_FROM_EMAIL ||
      "EducationalTechs <noreply@educationaltechs.com>"
    ).trim();
    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com"
    ).replace(/\/$/, "");
    const unsubscribeUrl = `${siteUrl}/api/unsubscribe?token=${token}`;

    if (resendApiKey) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [email],
          reply_to: "contact@educationaltechs.com",
          subject: "Welcome to EducationalTechs!",
          headers: {
            "List-Unsubscribe": `<${unsubscribeUrl}>`,
          },
          text: [
            `Thanks for subscribing to EducationalTechs!`,
            ``,
            `You'll receive updates when we publish new guides across technology, education, career development, and science.`,
            ``,
            `Unsubscribe anytime: ${unsubscribeUrl}`,
          ].join("\n"),
        }),
      });
    }

    return NextResponse.json(
      { ok: true, message: "Subscribed! Check your inbox for a welcome note." },
      { status: 200 }
    );
  } catch (err) {
    console.error("POST /api/subscribe error:", err);
    return NextResponse.json(
      { error: "Unable to subscribe right now. Please try again." },
      { status: 500 }
    );
  }
}