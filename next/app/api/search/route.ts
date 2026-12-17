import { NextResponse } from "next/server";
import { client } from "@/src/sanity/sanityImage";
import { searchPostsQuery } from "@/src/sanity/queries";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawQuery = searchParams.get("q")?.trim() || "";

  if (rawQuery.length < 2) {
    return NextResponse.json([], {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  }

  // Strip characters that can break GROQ match patterns while keeping words/numbers
  const sanitized = rawQuery.replace(/[^\p{L}\p{N}\s-]/gu, "").trim();
  if (!sanitized) {
    return NextResponse.json([], {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  }

  try {
    const results = await client.fetch(
      searchPostsQuery,
      { query: sanitized } as Record<string, any>,
      {
        next: {
          revalidate: 300,
          tags: ["search"],
        },
      }
    );

    return NextResponse.json(Array.isArray(results) ? results : [], {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch search results" },
      { status: 500 }
    );
  }
}
