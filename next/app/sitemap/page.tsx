import type { Metadata } from "next";
import Link from "next/link";
import { client } from "@/src/sanity/client";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";
const CACHE_REVALIDATE_SECONDS = 604800;

export const metadata: Metadata = {
  title: "Sitemap",
  description:
    "Browse all pages, categories, and published articles on EducationalTechs.",
  alternates: {
    canonical: `${SITE_URL}/sitemap`,
  },
};

export const revalidate = 604800;

const EXCLUDED_POST_SLUGS = [
  "about-us",
  "terms-and-conditions",
  "sitemap",
  "privacy-policy",
  "contact-us",
];

interface SitemapCategory {
  title?: string;
  slug?: string;
}

interface SitemapPost {
  title?: string;
  slug?: string;
  publishedAt?: string;
  categoryTitle?: string;
}

const SITEMAP_DATA_QUERY = `{
  "categories": *[_type == "category" && defined(slug.current)] | order(title asc) {
    title,
    "slug": slug.current
  },
  "posts": *[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && seo.noIndex != true && !(slug.current in $excluded)] | order(coalesce(publishedAt, _createdAt) desc) {
    title,
    "slug": slug.current,
    publishedAt,
    "categoryTitle": coalesce(categories[0]->title, category->title)
  }
}`;

const STATIC_PAGES = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "FAQs", href: "/faqs" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "XML Sitemap", href: "/sitemap.xml" },
  { label: "RSS Feed", href: "/feed.xml" },
];

function formatDate(dateString?: string): string | null {
  if (!dateString) return null;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default async function HtmlSitemapPage() {
  const data: {
    categories?: SitemapCategory[];
    posts?: SitemapPost[];
  } = client
    ? await client.fetch(
        SITEMAP_DATA_QUERY,
        { excluded: EXCLUDED_POST_SLUGS },
        {
          next: {
            revalidate: CACHE_REVALIDATE_SECONDS,
            tags: ["posts", "categories"],
          },
        }
      )
    : { categories: [], posts: [] };

  const categories = (data?.categories ?? []).filter((c) => Boolean(c?.slug));
  const posts = (data?.posts ?? []).filter((p) => Boolean(p?.slug));

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-4">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span className="mx-2" aria-hidden="true">
          &gt;
        </span>
        <span className="text-gray-700 dark:text-gray-300">Sitemap</span>
      </nav>

      <header className="mb-10 pb-6 border-b border-gray-200 dark:border-gray-800">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
          HTML Sitemap
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Complete directory of pages, categories ({categories.length}), and
          articles ({posts.length}) on EducationalTechs.
        </p>
      </header>

      <div className="grid gap-10 md:grid-cols-2 mb-12">
        {/* Main & Policy Pages */}
        <section>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Pages &amp; Feeds
          </h2>
          <ul className="space-y-2.5 text-sm">
            {STATIC_PAGES.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Categories */}
        <section>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Categories
          </h2>
          {categories.length > 0 ? (
            <ul className="space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                  >
                    {cat.title || cat.slug}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No categories found.
            </p>
          )}
        </section>
      </div>

      {/* All Articles */}
      <section>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          All Articles ({posts.length})
        </h2>
        {posts.length > 0 ? (
          <ul className="divide-y divide-gray-200 dark:divide-gray-800 border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 px-5">
            {posts.map((post) => {
              const formattedDate = formatDate(post.publishedAt);
              return (
                <li
                  key={post.slug}
                  className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm"
                >
                  <Link
                    href={`/post/${post.slug}`}
                    className="text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 font-medium"
                  >
                    {post.title || post.slug}
                  </Link>
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 shrink-0">
                    {post.categoryTitle && <span>{post.categoryTitle}</span>}
                    {formattedDate && (
                      <time dateTime={post.publishedAt}>{formattedDate}</time>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No articles found.
          </p>
        )}
      </section>
    </div>
  );
}
