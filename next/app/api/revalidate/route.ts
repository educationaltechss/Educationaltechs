import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const secret = req.nextUrl.searchParams.get("secret");
    if (!secret || secret !== process.env.SANITY_REVALIDATE_SECRET) {
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
    }

    const body = await req.json();
    const type = body?._type as string | undefined;
    const slug = body?.slug?.current as string | undefined;

    if (type === "post" && slug) {
      revalidateTag(`post:${slug}`, "max");
      revalidatePath(`/post/${slug}`);
      revalidatePath("/");
      revalidatePath("/sitemap.xml");
      revalidatePath("/feed.xml");
    } else if (type === "category" && slug) {
      revalidatePath(`/category/${slug}`);
      revalidatePath("/sitemap.xml");
    } else {
      // Fallback for other document types (author, settings, etc.)
      revalidateTag("posts", "max");
      revalidatePath("/");
      revalidatePath("/sitemap.xml");
      revalidatePath("/feed.xml");
    }

    return NextResponse.json({
      revalidated: true,
      type: type ?? null,
      slug: slug ?? null,
      now: Date.now(),
    });
  } catch (err) {
    console.error("Revalidation error:", err);
    return NextResponse.json(
      { message: "Error revalidating" },
      { status: 500 }
    );
  }
}
