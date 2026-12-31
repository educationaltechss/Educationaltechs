"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { Search as SearchIcon, X } from "lucide-react";

const SANITY_PROJECT_ID = "vay9ro92";
const SANITY_DATASET = "production";
const SANITY_API_VERSION = "2024-01-01";

const SEARCH_GROQ = `*[_type == "post" && !(_id in path("drafts.**")) && (title match $query + "*" || excerpt match $query + "*")]{
  _id,
  title,
  excerpt,
  "slug": slug.current,
  "thumbnail": mainImage.asset->url,
  categories[]->{ title, "slug": slug.current }
}`;

interface SearchPost {
  _id?: string;
  title: string;
  slug: string | { current?: string };
  excerpt?: string;
  thumbnail?: string;
}

function resolveSlug(slug: SearchPost["slug"]): string {
  if (typeof slug === "string") return slug;
  return slug?.current || "";
}

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const desktopContainerRef = useRef<HTMLDivElement | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    const sanitized = trimmed.replace(/[^\p{L}\p{N}\s-]/gu, "").trim();
    if (!sanitized) {
      setResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const url = new URL(
          `https://${SANITY_PROJECT_ID}.apicdn.sanity.io/v${SANITY_API_VERSION}/data/query/${SANITY_DATASET}`
        );
        url.searchParams.set("query", SEARCH_GROQ);
        url.searchParams.set("$query", JSON.stringify(sanitized));

        const res = await fetch(url.toString(), { signal: controller.signal });
        if (!res.ok) throw new Error(`Search failed: ${res.status}`);
        const data = await res.json();
        setResults(Array.isArray(data?.result) ? data.result : []);
        setDropdownOpen(true);
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          console.error("Search error:", err);
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  // Close desktop dropdown on outside click or Escape
  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        desktopContainerRef.current &&
        !desktopContainerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Lock background scroll and focus input when mobile search opens
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      mobileInputRef.current?.focus();
    }, 50);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [mobileOpen]);

  const showDesktopPopover =
    dropdownOpen && query.trim().length >= 2 && (loading || results.length > 0);

  const mobileOverlay =
    mounted && mobileOpen
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search articles"
            className="fixed inset-0 bg-white dark:bg-gray-950 z-100 flex flex-col"
          >
            <div className="flex items-center gap-2 p-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
              <div className="relative flex-1 flex items-center">
                <input
                  ref={mobileInputRef}
                  type="text"
                  inputMode="search"
                  enterKeyHint="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search posts..."
                  aria-label="Search posts"
                  className="w-full px-3.5 py-2 pr-9 text-base sm:text-sm border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("");
                      setResults([]);
                      mobileInputRef.current?.focus();
                    }}
                    className="absolute right-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
              <button
                type="button"
                aria-label="Close search"
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                <X
                  size={22}
                  className="text-gray-700 dark:text-gray-200"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 bg-white dark:bg-gray-950">
              {query.trim().length > 0 && query.trim().length < 2 && (
                <p className="text-xs text-gray-500 dark:text-gray-400 px-2 py-2">
                  Type at least 2 characters to search.
                </p>
              )}
              {loading && (
                <p className="text-sm text-gray-500 dark:text-gray-400 px-2 py-3">
                  Searching…
                </p>
              )}
              {!loading && query.trim().length >= 2 && results.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 px-2 py-3">
                  No articles found for &ldquo;{query.trim()}&rdquo;.
                </p>
              )}
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {results.map((post, idx) => {
                  const slug = resolveSlug(post.slug);
                  if (!slug) return null;

                  return (
                    <Link
                      key={post._id || `${slug}-${idx}`}
                      href={`/post/${slug}`} prefetch={false}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-2 py-3 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg transition-colors"
                    >
                      {post.thumbnail && (
                        <Image
                          src={post.thumbnail}
                          alt={post.title}
                          width={48}
                          height={48}
                          unoptimized
                          className="w-12 h-12 rounded-md object-cover shrink-0 bg-gray-100 dark:bg-gray-800"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1">
                          {post.title}
                        </p>
                        {post.excerpt && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">
                            {post.excerpt}
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {/* Desktop Search Bar */}
      <div
        ref={desktopContainerRef}
        className="hidden md:flex relative flex-1 max-w-md mx-4"
      >
        <div className="flex w-full">
          <input
            type="text"
            inputMode="search"
            value={query}
            onFocus={() => {
              if (query.trim().length >= 2) setDropdownOpen(true);
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setDropdownOpen(true);
            }}
            placeholder="Search posts..."
            aria-label="Search posts"
            className="flex-1 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-700 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <button
            type="button"
            aria-label="Submit search"
            onClick={() => setDropdownOpen(true)}
            className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-l-0 border-gray-300 dark:border-gray-700 rounded-r-lg transition-colors"
          >
            <SearchIcon
              size={18}
              className="text-gray-700 dark:text-gray-200"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Desktop Dropdown Suggestions */}
        {showDesktopPopover && (
          <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-3 text-sm text-gray-500 dark:text-gray-400">
                Searching…
              </div>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-700/70">
                {results.map((post, idx) => {
                  const slug = resolveSlug(post.slug);
                  if (!slug) return null;

                  return (
                    <li key={post._id || `${slug}-${idx}`}>
                      <Link
                        href={`/post/${slug}`}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700/70 transition-colors"
                      >
                        {post.thumbnail && (
                          <Image
                            src={post.thumbnail}
                            alt={post.title}
                            width={44}
                            height={44}
                            unoptimized
                            className="w-11 h-11 rounded-md object-cover shrink-0 bg-gray-100 dark:bg-gray-700"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                            {post.title}
                          </p>
                          {post.excerpt && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                              {post.excerpt}
                            </p>
                          )}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Mobile Search Trigger */}
      <button
        type="button"
        aria-label="Open search"
        className="md:hidden p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors touch-manipulation"
        onClick={() => setMobileOpen(true)}
      >
        <SearchIcon
          size={22}
          className="text-gray-700 dark:text-gray-200"
          aria-hidden="true"
        />
      </button>

      {mobileOverlay}
    </>
  );
}
