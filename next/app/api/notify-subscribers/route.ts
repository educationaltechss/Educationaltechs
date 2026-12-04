import { NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { getSanityWriteClient } from "@/lib/sanityWrite";

interface PostWebhookPayload {
  _id: string;
  _type: string;
  title?: string;
  slug?: { current?: string };
  excerpt?: string;
  notified?: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const secret = (process.env.SANITY_WEBHOOK_SECRET || "").trim();
    if (!secret) {
      return NextResponse.json(
        { error: "SANITY_WEBHOOK_SECRET is not configured." },
        { status: 500 }
      );
    }

    const { isValidSignature, body } = await parseBody<PostWebhookPayload>(
      req,
      secret
    );

    if (!isValidSignature || !body) {
      return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
    }

    // Only notify once for published posts that have a slug and haven't been notified yet
    if (
      body._type !== "post" ||
      body.notified === true ||
      !body.slug?.current ||
      !body.title
    ) {
      return NextResponse.json({ ok: true, skipped: true }, { status: 200 });
    }

    const client = getSanityWriteClient();
    const resendApiKey = (process.env.RESEND_API_KEY || "").trim();
    if (!client || !resendApiKey) {
      return NextResponse.json(
        { error: "Sanity or Resend credentials missing." },
        { status: 500 }
      );
    }

    const subscribers = await client.fetch<
      Array<{ email: string; unsubscribeToken?: string }>
    >(
      `*[_type == "subscriber" && status == "active" && defined(email)]{ email, unsubscribeToken }`
    );

    if (!subscribers.length) {
      await client.patch(body._id).set({ notified: true }).commit();
      return NextResponse.json({ ok: true, sent: 0 }, { status: 200 });
    }

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com"
    ).replace(/\/$/, "");
    const postUrl = `${siteUrl}/post/${body.slug.current}`;
    const fromAddress = (
      process.env.RESEND_FROM_EMAIL ||
      "EducationalTechs <noreply@educationaltechs.com>"
    ).trim();

    const emailPayloads = subscribers.map((sub) => {
      const unsubscribeUrl = sub.unsubscribeToken
        ? `${siteUrl}/api/unsubscribe?token=${sub.unsubscribeToken}`
        : `${siteUrl}/contact`;

      return {
        from: fromAddress,
        to: [sub.email],
        reply_to: "contact@educationaltechs.com",
        subject: `New Article: ${body.title}`,
        headers: {
          "List-Unsubscribe": `<${unsubscribeUrl}>`,
        },
        text: [
          `New on EducationalTechs: ${body.title}`,
          ``,
          body.excerpt ? `${body.excerpt}\n` : ``,
          `Read the full article: ${postUrl}`,
          ``,
          `---`,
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
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(chunk),
      });

      if (!res.ok) {
        console.error("Resend batch error:", res.status, await res.text());
        return NextResponse.json(
          { error: "Failed to send batch notification." },
          { status: 502 }
        );
      }
    }

    await client.patch(body._id).set({ notified: true }).commit();

    return NextResponse.json(
      { ok: true, sent: subscribers.length },
      { status: 200 }
    );
  } catch (err) {
    console.error("POST /api/notify-subscribers error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}