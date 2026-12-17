import { cache } from "react";
import type { Metadata } from "next";
import { client } from "@/src/sanity/client";
import {
  allCategoriesSlugsQuery,
  categoryPostsQuery,
} from "@/src/sanity/queries";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { urlFor } from "@/src/sanity/sanityImage";
import LazyAd from "@/components/LazyAd";
import { ADSENSE_CLIENT, AD_SLOTS } from "@/src/config/ads";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";
const CACHE_REVALIDATE_SECONDS = 604800;

const FEATURED_CATEGORIES = [
  { label: "All", href: "/" },
  { label: "Education", slug: "education", href: "/category/education" },
  { label: "Career", slug: "career", href: "/category/career" },
  { label: "Technology", slug: "technology", href: "/category/technology" },
  { label: "Science", slug: "science", href: "/category/science" },
  { label: "Space", slug: "space", href: "/category/space" },
];

type PageProps = {
  params: Promise<{ slug: string }>;
};

const getCategoryPosts = cache(async (slug: string) => {
  return client.fetch(
    categoryPostsQuery,
    { slug },
    {
      next: {
        revalidate: CACHE_REVALIDATE_SECONDS,
        tags: ["posts", "categories"],
      },
    }
  );
});

function formatCategoryTitle(slug: string): string {
  return decodeURIComponent(slug)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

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

function getCategoryThumbUrl(mainImage: any): string | null {
  if (!mainImage?.asset) return null;
  const builder = urlFor(mainImage);
  if (!builder) return null;
  return (
    builder.width(640).height(360).fit("crop").auto("format").url() ?? null
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cleanSlug = decodeURIComponent(String(slug)).trim();
  const posts = await getCategoryPosts(cleanSlug);

  if (!posts || posts.length === 0) {
    return {
      title: "Category Not Found",
      robots: { index: false, follow: true },
    };
  }

  const categoryName =
    posts[0]?.categoryTitle || formatCategoryTitle(cleanSlug);
  const title = `${categoryName} Articles, Guides & Insights`;
  const description = `Browse our latest ${categoryName.toLowerCase()} articles, step-by-step tutorials, and insights on EducationalTechs.`;
  const categoryUrl = `${SITE_URL}/category/${cleanSlug}`;

  return {
    title,
    description,
    alternates: {
      canonical: categoryUrl,
    },
    openGraph: {
      title: `${title} | EducationalTechs`,
      description,
      url: categoryUrl,
      type: "website",
    },
  };
}

export async function generateStaticParams() {
  const slugs: { slug: string }[] = await client.fetch(
    allCategoriesSlugsQuery,
    {},
    {
      next: {
        revalidate: CACHE_REVALIDATE_SECONDS,
        tags: ["categories"],
      },
    }
  );
  return slugs
    .filter((cat) => Boolean(cat?.slug))
    .map((cat) => ({ slug: cat.slug }));
}

export const revalidate = 604800;

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const cleanSlug = decodeURIComponent(String(slug)).trim();

  const posts = await getCategoryPosts(cleanSlug);

  if (!posts || posts.length === 0) {
    return notFound();
  }

  const categoryName =
    posts[0]?.categoryTitle || formatCategoryTitle(cleanSlug);
  const categoryUrl = `${SITE_URL}/category/${cleanSlug}`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryName,
        item: categoryUrl,
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Breadcrumb Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-4">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span className="mx-2" aria-hidden="true">
          &gt;
        </span>
        <span className="text-gray-700 dark:text-gray-300">{categoryName}</span>
      </nav>

      {/* Category Header */}
      <header className="mb-8 pb-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
            {categoryName}
          </h1>
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {posts.length} {posts.length === 1 ? "article" : "articles"}
          </span>
        </div>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Explore our latest guides, explainers, and deep dives in{" "}
          <span className="font-medium text-gray-800 dark:text-gray-200">
            {categoryName}
          </span>
          .
        </p>

        {/* Quick Topic Switcher */}
        <div className="flex flex-wrap gap-2 mt-4">
          {FEATURED_CATEGORIES.map((item) => {
            const isActive = item.slug === cleanSlug;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      {/* Top Category Banner Ad */}
      <div className="mb-8 min-h-25">
        <LazyAd
          client={ADSENSE_CLIENT}
          slot={AD_SLOTS.category}
          variant="auto"
        />
      </div>

      {/* Posts Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post: any, index: number) => {
          const thumbUrl = getCategoryThumbUrl(post.mainImage);
          const publishedDate = formatDate(post.publishedAt || post.date);

          return (
            <Link
              key={post._id || post.slug}
              href={`/post/${post.slug}`}
              className="group flex flex-col h-full border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden bg-white dark:bg-gray-900 hover:shadow-md transition"
            >
              {/* Thumbnail */}
              <div className="relative w-full aspect-video bg-gray-100 dark:bg-gray-800 overflow-hidden">
                {thumbUrl ? (
                  <Image
                    src={thumbUrl}
                    alt={post.title}
                    fill
                    priority={index < 3}
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                    EducationalTechs
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col">
                {publishedDate && (
                  <time
                    dateTime={post.publishedAt || post.date}
                    className="text-xs text-gray-500 dark:text-gray-400 mb-2"
                  >
                    {publishedDate}
                  </time>
                )}

                <h2 className="font-semibold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {post.title}
                </h2>

                {post.excerpt && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 flex-1">
                    {post.excerpt}
                  </p>
                )}

                <span className="mt-4 inline-flex items-center text-sm font-medium text-blue-600 dark:text-blue-400">
                  Read article →
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Bottom Category Ad */}
      <div className="mt-10 min-h-62.5">
        <LazyAd
          client={ADSENSE_CLIENT}
          slot={AD_SLOTS.endOfPost}
          variant="auto"
        />
      </div>
    </div>
  );
}
