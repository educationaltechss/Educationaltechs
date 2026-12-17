import React from "react";
import Link from "next/link";
import Image from "next/image";
import { PortableText } from "@portabletext/react";
import { urlFor } from "@/src/sanity/sanityImage";
import LazyAd from "./LazyAd";
import { AD_SLOTS } from "@/src/config/ads";

function extractPlainText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return "";
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

function getYouTubeId(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "v") {
        return parts[1] || null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export default function PostBodyServer({ value }: { value: any }) {
  let paragraphCount = 0;

  return (
    <div
      id="post-content"
      className="prose prose-lg dark:prose-invert max-w-none prose-img:rounded-xl"
    >
      <PortableText
        value={value}
        components={{
          types: {
            image: ({ value: img }) => {
              if (!img?.asset) return null;

              const baseBuilder = urlFor(img);
              if (!baseBuilder) return null;

              const imageUrl = baseBuilder.width(1200).auto("format").url();
              const blurUrl = baseBuilder.width(24).blur(20).auto("format").url();

              if (!imageUrl || !blurUrl) return null;

              return (
                <figure className="my-6">
                  <Image
                    src={imageUrl}
                    alt={img.alt || "Article illustration"}
                    width={1200}
                    height={700}
                    className="rounded-xl object-cover w-full h-auto"
                    placeholder="blur"
                    blurDataURL={blurUrl}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 900px"
                  />
                  {img.caption && (
                    <figcaption className="text-center text-xs text-gray-500 dark:text-gray-400 mt-2">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              );
            },
            table: ({ value: table }) => (
              <div className="overflow-x-auto my-6 not-prose">
                <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-700 rounded-lg text-sm">
                  <tbody>
                    {table.rows?.map((row: any, i: number) => (
                      <tr
                        key={i}
                        className={
                          i === 0
                            ? "bg-gray-100 dark:bg-gray-800 font-semibold"
                            : "even:bg-gray-50/60 dark:even:bg-gray-900/40"
                        }
                      >
                        {row.cells?.map((cell: any, j: number) => (
                          <td
                            key={j}
                            className="border border-gray-300 dark:border-gray-700 px-3 py-2 text-gray-800 dark:text-gray-200"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ),
            youtube: ({ value: yt }: { value?: { url?: string; caption?: string } }) => {
              const videoId = getYouTubeId(yt?.url);
              if (!videoId) return null;

              return (
                <figure className="my-6 not-prose">
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-black">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                      title={yt?.caption || "YouTube video player"}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                      className="h-full w-full border-0"
                    />
                  </div>
                  {yt?.caption && (
                    <figcaption className="text-center text-xs text-gray-500 dark:text-gray-400 mt-2">
                      {yt.caption}
                    </figcaption>
                  )}
                </figure>
              );
            },
          },
          marks: {
            link: ({ children, value: linkVal }) => {
              const href: string = linkVal?.href || "#";
              const isInternal =
                href.startsWith("/") ||
                href.startsWith("https://educationaltechs.com");

              if (isInternal) {
                return (
                  <Link
                    href={href}
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {children}
                  </Link>
                );
              }

              return (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {children}
                </a>
              );
            },
          },
          block: {
            normal: ({ children }) => {
              const plain = extractPlainText(children).trim();
              if (plain.length > 0) {
                paragraphCount += 1;
              }
              const showAd =
                plain.length > 0 &&
                (paragraphCount === 3 || paragraphCount === 8);

              return (
                <>
                  <p>{children}</p>
                  {showAd && (
                    <div className="not-prose">
                      <LazyAd
                        slot={AD_SLOTS.inArticle}
                        variant="in-article"
                      />
                    </div>
                  )}
                </>
              );
            },
            h2: ({ children }) => {
              const id = slugifyHeading(extractPlainText(children));
              return (
                <h2
                  id={id}
                  className="text-2xl font-bold mt-8 mb-4 scroll-mt-20"
                >
                  {children}
                </h2>
              );
            },
            h3: ({ children }) => {
              const id = slugifyHeading(extractPlainText(children));
              return (
                <h3
                  id={id}
                  className="text-xl font-semibold mt-6 mb-3 scroll-mt-20"
                >
                  {children}
                </h3>
              );
            },
          },
          list: {
            bullet: ({ children }) => (
              <ul className="list-disc pl-6 space-y-2">{children}</ul>
            ),
            number: ({ children }) => (
              <ol className="list-decimal pl-6 space-y-2">{children}</ol>
            ),
          },
        }}
      />
    </div>
  );
}
