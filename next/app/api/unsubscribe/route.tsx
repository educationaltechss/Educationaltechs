import { NextResponse } from "next/server";
import { getSanityWriteClient } from "@/lib/sanityWrite";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const unsubscribeToken = (searchParams.get("token") || "").trim();

  if (!unsubscribeToken) {
    return new NextResponse("Invalid unsubscribe link.", { status: 400 });
  }

  const client = getSanityWriteClient();
  if (!client) {
    return new NextResponse("Server configuration error.", { status: 500 });
  }

  const sub = await client.fetch<{ _id: string; email: string } | null>(
    `*[_type == "subscriber" && unsubscribeToken == $unsubscribeToken][0]{ _id, email }`,
    { unsubscribeToken }
  );

  if (!sub) {
    return new NextResponse("Subscription not found or already removed.", {
      status: 404,
    });
  }

  await client.patch(sub._id).set({ status: "unsubscribed" }).commit();

  return new NextResponse(
    `<!doctype html>
    <html lang="en">
      <head><meta charset="utf-8"><title>Unsubscribed | EducationalTechs</title></head>
      <body style="font-family:system-ui,sans-serif;max-width:480px;margin:80px auto;padding:0 16px;text-align:center;">
        <h1>You've been unsubscribed</h1>
        <p><strong>${sub.email}</strong> will no longer receive newsletter updates from EducationalTechs.</p>
        <p><a href="https://educationaltechs.com">Return to EducationalTechs</a></p>
      </body>
    </html>`,
    {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }
  );
}