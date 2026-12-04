import { client } from "@/src/sanity/client";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { name, email, comment, postId, parentId, token } = await req.json();

    if (!name || !email || !comment || !postId || !token) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // ✅ Verify reCAPTCHA v3
    const captchaRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${token}`,
    });
    const captchaData = await captchaRes.json();

    if (!captchaData.success || captchaData.score < 0.5) {
      return NextResponse.json({ error: "Captcha verification failed." }, { status: 400 });
    }

    // ✅ Create comment in Sanity (unapproved by default)
    await client.create({
      _type: "comment",
      name,
      email,
      comment,
      post: { _type: "reference", _ref: postId },
      parent: parentId ? { _type: "reference", _ref: parentId } : undefined,
      approved: false, // moderation workflow
    });

    return NextResponse.json({ success: true, message: "Comment submitted for approval." });
  } catch (err) {
    console.error("Error creating comment:", err);
    return NextResponse.json({ error: "Failed to submit comment" }, { status: 500 });
  }
}
