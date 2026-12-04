import { NextResponse } from "next/server";
import { client } from "@/src/sanity/sanityImage";
import { searchPostsQuery } from "@/src/sanity/queries";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");

  if (!q) return NextResponse.json([]);

  try {
    const results = await client.fetch(
      searchPostsQuery,
      { query: q } as Record<string, any> // ✅ fix typing issue
    );
    return NextResponse.json(results);
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json({ error: "Failed to fetch search results" }, { status: 500 });
  }
}
