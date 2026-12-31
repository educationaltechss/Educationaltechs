import type { MetadataRoute } from "next";
import { client } from "@/src/sanity/client";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";

export const dynamic = "force-static";

const EXCLUDED_POST_SLUGS = [
  "about-us",
  "terms-and-conditions",
  "sitemap",
  "privacy-policy",
  "contact-us",
];

interface SitemapPostItem {
  slug: string;
  updatedAt?: string;
}

interface SitemapCategoryItem {
  slug: string;
  updatedAt?: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data: {
    posts?: SitemapPostItem[];
    categories?: SitemapCategoryItem[];
  } = client
    ? await client.fetch(
        `{
          "posts": *[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && seo.noIndex != true && !(slug.current in $excluded)]{
            "slug": slug.current,
            "updatedAt": coalesce(_updatedAt, publishedAt)
          },
          "categories": *[_type == "category" && !(_id in path("drafts.**")) && defined(slug.current) && count(*[_type == "post" && !(_id in path("drafts.**")) && seo.noIndex != true && references(^._id)]) > 0]{
            "slug": slug.current,
            "updatedAt": _updatedAt
          }
        }`,
        { excluded: EXCLUDED_POST_SLUGS }
      )
    : { posts: [], categories: [] };

  const posts = (data?.posts ?? []).filter((p) => Boolean(p?.slug));
  const categories = (data?.categories ?? []).filter((c) => Boolean(c?.slug));

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/about`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contact`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/faqs`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/sitemap`,
      changeFrequency: "weekly",
      priority: 0.4,
    },
  ];

  const categoryUrls: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${SITE_URL}/category/${cat.slug}`,
    lastModified: cat.updatedAt ? new Date(cat.updatedAt) : undefined,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const postUrls: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/post/${post.slug}`,
    lastModified: post.updatedAt ? new Date(post.updatedAt) : undefined,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticPages, ...categoryUrls, ...postUrls];
}
