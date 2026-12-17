import { cache } from "react";
import type { Metadata } from "next";
import { client, urlFor } from "@/src/sanity/sanityImage";
import {
  singlePostQuery,
  allPostsSlugsQuery,
  relatedPostsQuery,
} from "@/src/sanity/queries";
import PostBodyServer from "@/components/PostBodyServer";
import InlineRelatedLink from "@/components/InlineRelatedLink";
import LazyAd from "@/components/LazyAd";
import { ADSENSE_CLIENT, AD_SLOTS } from "@/src/config/ads";
import Image from "next/image";
import Link from "next/link";
import Comments from "@/components/Comments";
import TableOfContents from "@/components/TableOfContents";
import SubscribeForm from "@/components/SubscribeForm";
import ShareBar from "@/components/ShareBar";
import ReadingProgressBar from "@/components/ReadingProgressBar";
import BackToTopButton from "@/components/BackToTopButton";
import { notFound, permanentRedirect } from "next/navigation";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";
const CACHE_REVALIDATE_SECONDS = 604800;

const DEFAULT_AUTHOR_BIO =
  "Founder of EducationalTechs, exploring the intersections of education, emerging technology, career growth, space exploration, and science. Focused on turning complex ideas and new discoveries into clear, actionable guides for students, professionals, and curious minds.";

const DEFAULT_SITE_DESCRIPTION =
  "Explore clear, practical guides on education, technology, career growth, space exploration, and science on EducationalTechs.";

const AUTHOR_SOCIALS = [
  {
    name: "X",
    href: "https://x.com/educationalteks",
    ariaLabel: "Follow Vikash Kushwaha on X",
    svg: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/educationaltechs",
    ariaLabel: "Connect with Vikash Kushwaha on LinkedIn",
    svg: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@educationaltechs",
    ariaLabel: "Subscribe to EducationalTechs on YouTube",
    svg: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    name: "GitHub",
    href: "https://github.com/educationaltechs",
    ariaLabel: "Follow EducationalTechs on GitHub",
    svg: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </svg>
    ),
  },
];

type PageProps = {
  params: Promise<{ slug: string }>;
};

function getClient() {
  if (!client) {
    throw new Error("Sanity client is not initialized.");
  }
  return client;
}

const getPost = cache(async (slug: string) => {
  return getClient().fetch(
    singlePostQuery,
    { slug },
    {
      next: {
        revalidate: CACHE_REVALIDATE_SECONDS,
        tags: ["posts", `post:${slug}`],
      },
    }
  );
});

const getLegacyPostSlug = cache(async (legacySlug: string) => {
  const match = await getClient().fetch<{ currentSlug?: string } | null>(
    `*[_type == "post" && !(_id in path("drafts.**")) && $legacySlug in legacySlugs][0]{
      "currentSlug": slug.current
    }`,
    { legacySlug },
    {
      next: {
        revalidate: CACHE_REVALIDATE_SECONDS,
        tags: ["posts"],
      },
    }
  );
  return match?.currentSlug || null;
});

const getRelatedPosts = cache(async (slug: string) => {
  return getClient().fetch(
    relatedPostsQuery,
    { slug },
    {
      next: {
        revalidate: CACHE_REVALIDATE_SECONDS,
        tags: ["posts"],
      },
    }
  );
});

function getBlockWordCount(block: any): number {
  if (!block) return 0;

  if (block._type === "block" && Array.isArray(block.children)) {
    const text = block.children
      .map((child: any) => (typeof child.text === "string" ? child.text : ""))
      .join(" ")
      .trim();
    return text ? text.split(/\s+/).length : 0;
  }

  if (block._type === "code" && typeof block.code === "string") {
    const text = block.code.trim();
    return text ? text.split(/\s+/).length : 0;
  }

  return 0;
}

function getReadingTimeMinutes(
  body: any[] | undefined,
  wordsPerMinute = 200
): number {
  if (!Array.isArray(body) || body.length === 0) return 1;

  const totalWords = body.reduce(
    (sum, block) => sum + getBlockWordCount(block),
    0
  );

  return Math.max(1, Math.ceil(totalWords / wordsPerMinute));
}

function formatPostDate(dateString?: string): string | null {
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

function shouldShowUpdatedDate(published?: string, updated?: string): boolean {
  if (!published || !updated) return false;
  const pubTime = new Date(published).getTime();
  const updTime = new Date(updated).getTime();
  if (Number.isNaN(pubTime) || Number.isNaN(updTime)) return false;

  return updTime - pubTime > 24 * 60 * 60 * 1000;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cleanSlug = String(slug);
  let post = await getPost(cleanSlug);

  if (!post) {
    const canonicalSlug = await getLegacyPostSlug(cleanSlug);
    if (canonicalSlug && canonicalSlug !== cleanSlug) {
      post = await getPost(canonicalSlug);
    }
  }

  if (!post) {
    return {
      title: "Post Not Found",
      robots: { index: false, follow: true },
    };
  }

  const title = post.seo?.metaTitle || post.title;
  const description =
    post.seo?.metaDescription || post.excerpt || DEFAULT_SITE_DESCRIPTION;
  const postUrl = `${SITE_URL}/post/${post.slug}`;
  const ogImageUrl = post.mainImage?.asset
    ? urlFor(post.mainImage)?.width(1200).height(630).fit("crop").url() ||
      `${SITE_URL}/og-image.webp`
    : `${SITE_URL}/og-image.webp`;

  return {
    title,
    description,
    ...(post.seo?.noIndex
      ? { robots: { index: false, follow: false } }
      : {}),
    alternates: {
      canonical: postUrl,
    },
    openGraph: {
      title: `${title} | EducationalTechs`,
      description,
      url: postUrl,
      type: "article",
      publishedTime: post.publishedAt || post.date,
      modifiedTime: post._updatedAt || post.updatedAt,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | EducationalTechs`,
      description,
      images: [ogImageUrl],
    },
  };
}

export async function generateStaticParams() {
  const slugs: { slug: string }[] = await getClient().fetch(
    allPostsSlugsQuery,
    {},
    {
      next: {
        revalidate: CACHE_REVALIDATE_SECONDS,
        tags: ["posts"],
      },
    }
  );
  return slugs
    .filter((post) => Boolean(post?.slug))
    .map((post) => ({ slug: post.slug }));
}

export const revalidate = 604800;

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const cleanSlug = String(slug);

  const post = await getPost(cleanSlug);

  if (!post) {
    const canonicalSlug = await getLegacyPostSlug(cleanSlug);
    if (canonicalSlug && canonicalSlug !== cleanSlug) {
      permanentRedirect(`/post/${canonicalSlug}`);
    }
    return notFound();
  }

  const related = await getRelatedPosts(post.slug || cleanSlug);

  const validRelated = Array.isArray(related)
    ? related.filter((item: any) => Boolean(item?.slug && item?.title))
    : [];
  const inlineRelatedLinks = validRelated.slice(0, 2);
  const bottomRelatedPosts =
    validRelated.length > 2 ? validRelated.slice(2) : validRelated;

  const postUrl = `${SITE_URL}/post/${post.slug}`;
  const mainImageUrl = post.mainImage?.asset
    ? urlFor(post.mainImage)?.width(1200).url() || undefined
    : undefined;
  const mainImageBlurUrl = post.mainImage?.asset
    ? urlFor(post.mainImage)?.width(24).blur(20).url() || undefined
    : undefined;
  const authorImageUrl = post.author?.image?.asset
    ? urlFor(post.author.image)?.width(64).height(64).url() || null
    : null;
  const authorBioImageUrl = post.author?.image?.asset
    ? urlFor(post.author.image)?.width(120).height(120).url() || null
    : null;

  const readingTimeMinutes = getReadingTimeMinutes(post.body);
  const rawPublished = post.publishedAt || post.date;
  const rawUpdated = post._updatedAt || post.updatedAt;
  const formattedDate = formatPostDate(rawPublished);
  const formattedUpdatedDate = shouldShowUpdatedDate(rawPublished, rawUpdated)
    ? formatPostDate(rawUpdated)
    : null;

  const authorName = post.author?.name || "Vikash Kushwaha";
  const authorBio = post.author?.bio || DEFAULT_AUTHOR_BIO;
  const primaryCategory = post.categories?.[0];

  const MIN_BLOCKS_BETWEEN_ADS = 16;
  const MIN_WORDS_BETWEEN_ADS = 350;
  const MAX_INLINE_ADS = 3;

  let blocksSinceLastAd = 0;
  let wordsSinceLastAd = 0;
  let inlineAdCount = 0;

  const MIN_BLOCKS_BETWEEN_LINKS = 12;
  const MAX_INLINE_LINKS = inlineRelatedLinks.length;
  let blocksSinceLastLink = 0;
  let inlineLinkCount = 0;

  const breadcrumbItems = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SITE_URL,
    },
    ...(primaryCategory?.slug
      ? [
          {
            "@type": "ListItem",
            position: 2,
            name: primaryCategory.title,
            item: `${SITE_URL}/category/${primaryCategory.slug}`,
          },
        ]
      : []),
    {
      "@type": "ListItem",
      position: primaryCategory?.slug ? 3 : 2,
      name: post.title,
      item: postUrl,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt || DEFAULT_SITE_DESCRIPTION,
        image: mainImageUrl ? [mainImageUrl] : [],
        timeRequired: `PT${readingTimeMinutes}M`,
        author: {
          "@type": "Person",
          name: authorName,
          url: SITE_URL,
          sameAs: AUTHOR_SOCIALS.map((s) => s.href),
        },
        publisher: {
          "@type": "Organization",
          name: "EducationalTechs",
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/logo.webp`,
          },
        },
        datePublished: rawPublished,
        dateModified: rawUpdated || rawPublished,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": postUrl,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbItems,
      },
    ],
  };

  return (
    <>
      <ReadingProgressBar targetSelector="#post-content" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT: Main content */}
        <article className="lg:col-span-2 min-w-0">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            {primaryCategory && (
              <>
                <span className="mx-2" aria-hidden="true">
                  &gt;
                </span>
                <Link
                  href={`/category/${primaryCategory.slug}`}
                  className="hover:underline"
                >
                  {primaryCategory.title}
                </Link>
              </>
            )}
            <span className="mx-2" aria-hidden="true">
              &gt;
            </span>
            <span className="text-gray-700 dark:text-gray-300">
              {post.title}
            </span>
          </nav>

          {/* Article Title */}
          <h1 className="text-3xl sm:text-4xl font-bold mb-3 leading-tight text-gray-900 dark:text-white">
            {post.title}
          </h1>

          {/* Lead Excerpt */}
          {post.excerpt && (
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 mb-5 leading-relaxed">
              {post.excerpt}
            </p>
          )}

          {/* Unified Byline + Published/Updated Date + Reading Time Bar */}
          <div className="flex flex-wrap items-center gap-y-2 gap-x-3 pb-5 mb-6 border-b border-gray-200 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-2.5">
              {authorImageUrl && (
                <Image
                  src={authorImageUrl}
                  alt={authorName}
                  width={32}
                  height={32}
                  className="rounded-full object-cover ring-1 ring-gray-200 dark:ring-gray-700"
                />
              )}
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {authorName}
              </span>
            </div>

            {formattedDate && (
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="text-gray-300 dark:text-gray-700"
                >
                  •
                </span>
                <time dateTime={rawPublished}>Published {formattedDate}</time>
              </div>
            )}

            {formattedUpdatedDate && (
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-medium">
                <span
                  aria-hidden="true"
                  className="text-gray-300 dark:text-gray-700"
                >
                  •
                </span>
                <time dateTime={rawUpdated}>Updated {formattedUpdatedDate}</time>
              </div>
            )}

            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="text-gray-300 dark:text-gray-700"
              >
                •
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800">
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 7v5l3 2"
                  />
                </svg>
                <span>{readingTimeMinutes} min read</span>
              </span>
            </div>
          </div>

          {/* Main Image */}
          {post.mainImage && mainImageUrl && (
            <div className="relative w-full h-72 sm:h-96 mb-6">
              <Image
                src={mainImageUrl}
                alt={post.title}
                fill
                priority
                className="object-cover rounded-xl"
                placeholder={mainImageBlurUrl ? "blur" : "empty"}
                blurDataURL={mainImageBlurUrl}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 66vw, 800px"
              />
            </div>
          )}

          {/* PLACEMENT #1: Below Featured Image */}
          <div className="my-6 min-h-25">
            <LazyAd
              client={ADSENSE_CLIENT}
              slot={AD_SLOTS.inArticle}
              variant="auto"
              eager
            />
          </div>

          {/* Mobile & Tablet Toggleable TOC (hidden on desktop) */}
          <div className="lg:hidden">
            <TableOfContents variant="collapsible" />
          </div>

          {/* PLACEMENT #2: Spaced In-Article Fluid Ads & Inline Related Links */}
          <div id="post-content">
            {post.body?.map((block: any, index: number) => {
              blocksSinceLastAd += 1;
              blocksSinceLastLink += 1;
              wordsSinceLastAd += getBlockWordCount(block);

              const hasEnoughRemainingBlocks = index < post.body.length - 4;
              const isNormalParagraph =
                block?._type === "block" &&
                (!block.style || block.style === "normal") &&
                !block.listItem;

              const showAd =
                hasEnoughRemainingBlocks &&
                isNormalParagraph &&
                inlineAdCount < MAX_INLINE_ADS &&
                blocksSinceLastAd >= MIN_BLOCKS_BETWEEN_ADS &&
                wordsSinceLastAd >= MIN_WORDS_BETWEEN_ADS;

              if (showAd) {
                blocksSinceLastAd = 0;
                wordsSinceLastAd = 0;
                inlineAdCount += 1;
              }

              const currentInlineLink = inlineRelatedLinks[inlineLinkCount];
              const showInlineLink =
                Boolean(currentInlineLink) &&
                !showAd &&
                hasEnoughRemainingBlocks &&
                isNormalParagraph &&
                inlineLinkCount < MAX_INLINE_LINKS &&
                blocksSinceLastLink >= MIN_BLOCKS_BETWEEN_LINKS;

              if (showInlineLink) {
                blocksSinceLastLink = 0;
                inlineLinkCount += 1;
              }

              return (
                <div key={block._key || index}>
                  <PostBodyServer value={[block]} />
                  {showInlineLink && (
                    <InlineRelatedLink
                      href={`/post/${currentInlineLink.slug}`}
                      title={currentInlineLink.title}
                    />
                  )}
                  {showAd && (
                    <div className="my-8 min-h-30">
                      <LazyAd
                        client={ADSENSE_CLIENT}
                        slot={AD_SLOTS.inArticle}
                        variant="in-article"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* PLACEMENT #3: End-of-Article Ad */}
          <div className="my-8 min-h-62.5">
            <LazyAd
              client={ADSENSE_CLIENT}
              slot={AD_SLOTS.endOfPost}
              variant="auto"
            />
          </div>

          {/* Category Tags BELOW post */}
          {Array.isArray(post.categories) && post.categories.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800 flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mr-1">
                Topics:
              </span>
              {post.categories.map((cat: any) => (
                <Link
                  key={cat.slug || cat.title}
                  href={`/category/${cat.slug}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 dark:hover:bg-emerald-900/70 transition"
                >
                  <span className="text-emerald-500">#</span>
                  {cat.title}
                </Link>
              ))}
            </div>
          )}

          {/* Share Bar CTA */}
          <div className="mt-8">
            <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
              🚀 Found This Insightful? Share the Knowledge
            </p>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2">
              Know a student, colleague, or fellow science and tech enthusiast who would enjoy this? Pass it along in one click.
            </p>
            <ShareBar url={postUrl} title={post.title} />
          </div>

          {/* About the Author Card + Social Follow Icons */}
          <section
            aria-label="About the author"
            className="mt-8 p-5 sm:p-6 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/70 flex flex-col sm:flex-row items-start sm:items-center gap-4"
          >
            {authorBioImageUrl && (
              <Image
                src={authorBioImageUrl}
                alt={authorName}
                width={72}
                height={72}
                className="rounded-full object-cover shrink-0 ring-2 ring-blue-500/20"
              />
            )}
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-0.5">
                About the Author
              </p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {authorName}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                {authorBio}
              </p>

              {/* Author Social Follow Icons */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mr-1">
                  Follow:
                </span>
                {AUTHOR_SOCIALS.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.ariaLabel}
                    title={social.name}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition"
                  >
                    {social.svg}
                  </a>
                ))}
              </div>
            </div>
          </section>

          {/* Pagination */}
          {(post.prevPost || post.nextPost) && (
            <div className="flex justify-between gap-4 mt-10 pt-6 border-t border-gray-200 dark:border-gray-800">
              {post.prevPost ? (
                <Link
                  href={`/post/${post.prevPost.slug}`}
                  className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                >
                  ← {post.prevPost.title}
                </Link>
              ) : (
                <span />
              )}
              {post.nextPost ? (
                <Link
                  href={`/post/${post.nextPost.slug}`}
                  className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-right"
                >
                  {post.nextPost.title} →
                </Link>
              ) : (
                <span />
              )}
            </div>
          )}

          {/* Related Posts with Thumbnails */}
          {Array.isArray(bottomRelatedPosts) && bottomRelatedPosts.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-bold mb-5">Related Posts</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {bottomRelatedPosts.map((r: any, index: number) => {
                  const rawImage = r.mainImage || r.image;
                  const thumbUrl = rawImage?.asset
                    ? urlFor(rawImage)?.width(640).height(360).fit("crop").url() || null
                    : null;

                  return (
                    <Link
                      key={r.slug || index}
                      href={`/post/${r.slug}`}
                      className="group flex flex-col border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden bg-white dark:bg-gray-900 hover:shadow-md transition"
                    >
                      <div className="relative w-full aspect-video bg-gray-100 dark:bg-gray-800 overflow-hidden">
                        {thumbUrl ? (
                          <Image
                            src={thumbUrl}
                            alt={r.title || "Related post thumbnail"}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            sizes="(max-width: 640px) 100vw, 50vw"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                            EducationalTechs
                          </div>
                        )}
                      </div>

                      <div className="p-4 flex-1 flex flex-col">
                        <h3 className="font-semibold text-base line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {r.title}
                        </h3>
                        {r.excerpt && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                            {r.excerpt}
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Subscription Tagline & Call to Action */}
          <div className="mt-12 bg-linear-to-r from-blue-600 to-purple-600 p-6 rounded-xl text-white border-4 border-yellow-400">
            <h2 className="text-2xl font-bold mb-1.5">
              🔭 Stay Curious, Stay Ahead
            </h2>
            <p className="text-white/95 font-medium mb-1">
              Your weekly dose of science breakthroughs, space discoveries, emerging tech, and practical career &amp; learning guides.
            </p>
            <p className="text-sm text-white/85 mb-4">
              Enter your email to get our best explainers and future-ready insights delivered straight to your inbox—zero spam.
            </p>
            <SubscribeForm />
          </div>

          {/* Comments CTA + Component */}
          <section
            aria-label="Comments"
            className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              💬 Join the Conversation
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              What are your thoughts on this topic? Share your perspective, ask a question, or suggest a science, tech, or career topic you&apos;d like us to explore next.
            </p>
            <Comments postId={post._id} />
          </section>
        </article>

        {/* PLACEMENT #4: Sticky Desktop Sidebar Ad */}
        <aside className="hidden lg:block lg:col-span-1 space-y-6 lg:sticky lg:top-20 self-start">
          <TableOfContents variant="sticky" />
          <div className="min-h-62.5">
            <LazyAd
              client={ADSENSE_CLIENT}
              slot={AD_SLOTS.sidebar}
              variant="auto"
            />
          </div>
        </aside>
      </div>

      <BackToTopButton />
    </>
  );
}
