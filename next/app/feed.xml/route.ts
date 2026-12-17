import { NextResponse } from "next/server";
import { client } from "@/src/sanity/client";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";
const CACHE_REVALIDATE_SECONDS = 604800; // 7 days

const FEED_POSTS_QUERY = `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)] | order(coalesce(publishedAt, _createdAt) desc)[0...30] {
  title,
  "slug": slug.current,
  excerpt,
  "publishedAt": coalesce(publishedAt, _createdAt),
  "authorName": author->name,
  "categories": categories[]->title
}`;

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const revalidate = 604800;

export async function GET() {
  try {
    const posts = await client.fetch(
      FEED_POSTS_QUERY,
      {},
      {
        next: {
          revalidate: CACHE_REVALIDATE_SECONDS,
          tags: ["posts"],
        },
      }
    );
    const items = Array.isArray(posts) ? posts : [];
    const lastBuildDate = items[0]?.publishedAt
      ? new Date(items[0].publishedAt).toUTCString()
      : new Date().toUTCString();

    const itemsXml = items
      .map((post: any) => {
        const postUrl = `${SITE_URL}/post/${post.slug}`;
        const pubDate = new Date(post.publishedAt).toUTCString();
        const categoriesXml = Array.isArray(post.categories)
          ? post.categories
              .filter(Boolean)
              .map((cat: string) => `<category>${escapeXml(cat)}</category>`)
              .join("")
          : "";

        return `
    <item>
      <title>${escapeXml(post.title || "Untitled")}</title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      <author>${escapeXml(post.authorName || "Vikash Kushwaha")}</author>
      ${categoriesXml}
      <description>${escapeXml(post.excerpt || "")}</description>
    </item>`;
      })
      .join("");

    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>EducationalTechs</title>
    <link>${SITE_URL}</link>
    <description>Clear, practical guides on education, technology, career growth, space exploration, and science.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    ${itemsXml}
  </channel>
</rss>`;

    return new NextResponse(rssXml, {
      status: 200,
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control":
          "public, s-maxage=604800, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("Error generating RSS feed:", err);
    return new NextResponse("Failed to generate RSS feed", { status: 500 });
  }
}
