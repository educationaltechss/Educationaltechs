import type { Metadata } from "next";
import Link from "next/link";
import { client } from "@/src/sanity/client";

export const metadata: Metadata = {
  title: "Page Not Found | EducationalTechs",
  description:
    "The page or article you requested could not be found. Explore categories, guides, or the sitemap on EducationalTechs.",
  robots: {
    index: false,
    follow: false,
  },
};

interface RecentPostItem {
  title?: string;
  slug?: string;
  categoryTitle?: string;
}

const RECENT_POSTS_QUERY = `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && seo.noIndex != true] | order(coalesce(publishedAt, _createdAt) desc)[0...6]{
  title,
  "slug": slug.current,
  "categoryTitle": coalesce(categories[0]->title, category->title)
}`;

const CATEGORIES = [
  { label: "Science", href: "/category/science" },
  { label: "Technology", href: "/category/technology" },
  { label: "Education", href: "/category/education" },
  { label: "Career", href: "/category/career" },
  { label: "Space", href: "/category/space" },
];

export default async function NotFound() {
  const recentPosts: RecentPostItem[] = client
    ? await client.fetch(RECENT_POSTS_QUERY)
    : [];

  const validPosts = (recentPosts ?? []).filter((p) => Boolean(p?.slug));

  return (
    <main className="max-w-4xl mx-auto px-4 py-14">
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 sm:p-10 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          404 — Page Not Found
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
          This article or page isn&apos;t here anymore
        </h1>
        <p className="mt-3 max-w-2xl mx-auto text-gray-600 dark:text-gray-400">
        The link may be outdated or the article may have been removed. Use
          the links below to explore a topic or browse the full directory.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition"
          >
            Back to Home
          </Link>
          <Link
            href="/sitemap"
            className="rounded-lg border border-gray-300 dark:border-gray-700 px-5 py-2.5 text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            Browse Full Sitemap
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
            Explore by Category
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                className="rounded-full bg-gray-100 dark:bg-gray-800 px-3.5 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-gray-700 transition"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {validPosts.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Latest Articles
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {validPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/post/${post.slug}`}
                className="block rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 hover:border-blue-500 dark:hover:border-blue-400 transition"
              >
                {post.categoryTitle && (
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    {post.categoryTitle}
                  </span>
                )}
                <p className="mt-1 text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-2">
                  {post.title || post.slug}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}