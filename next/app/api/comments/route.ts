import { client } from "@/src/sanity/client";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const postId = searchParams.get("postId")?.trim();

    if (!postId) {
      return NextResponse.json({ error: "Missing postId" }, { status: 400 });
    }

    const comments = await client.fetch(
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
      { postId }
    );

    return NextResponse.json(Array.isArray(comments) ? comments : [], {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      },
    });
  } catch (err) {
    console.error("Error fetching comments:", err);
    return NextResponse.json(
      { error: "Failed to load comments." },
      { status: 500 }
    );
  }
}