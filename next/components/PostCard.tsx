import Image from "next/image";
import Link from "next/link";
import { urlFor } from "@/src/sanity/sanityImage";

interface PostCardProps {
  title: string;
  slug: string;
  excerpt?: string;
  mainImage?: any;
  author?: { name?: string; image?: any };
  publishedAt?: string;
  category?: { title: string; slug?: string };
  isPriority?: boolean;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getMainImageUrl(mainImage: any): string | null {
  if (!mainImage?.asset) return null;
  const builder = urlFor(mainImage);
  if (!builder) return null;
  return builder.width(800).height(450).fit("crop").auto("format").url() ?? null;
}

function getAuthorImageUrl(image: any): string | null {
  if (!image?.asset) return null;
  const builder = urlFor(image);
  if (!builder) return null;
  return builder.width(80).height(80).fit("crop").auto("format").url() ?? null;
}

export default function PostCard({
  title,
  slug,
  excerpt,
  mainImage,
  author,
  publishedAt,
  category,
  isPriority = false,
}: PostCardProps) {
  const postHref = `/post/${slug}`;
  const mainImageUrl = getMainImageUrl(mainImage);
  const authorImageUrl = getAuthorImageUrl(author?.image);
  const formattedDate = formatDate(publishedAt);

  return (
    <article className="flex flex-col h-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
      {/* Thumbnail */}
      <Link
        href={postHref}
        className="relative block aspect-video w-full bg-gray-100 dark:bg-gray-800 overflow-hidden"
      >
        {mainImageUrl ? (
          <Image
            src={mainImageUrl}
            alt={mainImage?.alt || title}
            fill
            priority={isPriority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs font-medium text-gray-400 dark:text-gray-500">
            EducationalTechs
          </div>
        )}
      </Link>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col">
        {category?.title && (
          <div className="mb-2.5">
            {category.slug ? (
              <Link
                href={`/category/${category.slug}`}
                className="inline-block bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 px-3 py-1 rounded-full text-xs font-medium transition-colors"
              >
                {category.title}
              </Link>
            ) : (
              <span className="inline-block bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-medium">
                {category.title}
              </span>
            )}
          </div>
        )}

        <Link href={postHref}>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2">
            {title}
          </h2>
        </Link>

        {excerpt && (
          <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm line-clamp-2 leading-relaxed">
            {excerpt}
          </p>
        )}

        {/* Author + Date Footer */}
        <div className="flex items-center mt-auto pt-4">
          {authorImageUrl ? (
            <Image
              src={authorImageUrl}
              alt={author?.name || "Author"}
              width={36}
              height={36}
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-sm font-semibold text-gray-700 dark:text-gray-200 shrink-0"
            >
              {author?.name?.trim()?.charAt(0).toUpperCase() || "E"}
            </div>
          )}

          <div className="ml-3 min-w-0">
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
              {author?.name || "EducationalTechs"}
            </p>
            {formattedDate && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formattedDate}
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}