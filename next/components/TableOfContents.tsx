"use client";

import { useEffect, useRef, useState } from "react";

type HeadingItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

type TableOfContentsProps = {
  variant?: "sticky" | "collapsible";
  containerSelector?: string;
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

export default function TableOfContents({
  variant = "sticky",
  containerSelector = "#post-content",
}: TableOfContentsProps) {
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 1. Extract H2 & H3 headings from #post-content and enforce unique IDs
  useEffect(() => {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const scanHeadings = () => {
      const elements = Array.from(
        container.querySelectorAll<HTMLHeadingElement>("h2, h3")
      );

      const usedIds = new Map<string, number>();
      const extracted: HeadingItem[] = [];

      elements.forEach((el, idx) => {
        const text = el.textContent?.trim();
        if (!text) return;

        const baseId = el.id?.trim() || slugify(text) || `section-${idx}`;
        const count = usedIds.get(baseId) ?? 0;
        usedIds.set(baseId, count + 1);

        // Always enforce a unique ID even if two headings had the same existing id
        const finalId = count === 0 ? baseId : `${baseId}-${count + 1}`;
        if (el.id !== finalId) {
          el.id = finalId;
        }

        el.style.scrollMarginTop = "96px";

        extracted.push({
          id: finalId,
          text,
          level: el.tagName === "H3" ? 3 : 2,
        });
      });

      queueMicrotask(() => {
        setHeadings(extracted);
        if (extracted.length > 0) {
          setActiveId((prev) =>
            extracted.some((item) => item.id === prev) ? prev : extracted[0].id
          );
        }
      });
    };

    scanHeadings();

    const mutationObserver = new MutationObserver(scanHeadings);
    mutationObserver.observe(container, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
    };
  }, [containerSelector]);

  // 2. Track active heading while scrolling
  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScrollRef.current) return;

        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-80px 0px -65% 0px",
        threshold: 0.1,
      }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  if (headings.length < 2) return null;

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;

    isProgrammaticScrollRef.current = true;
    setActiveId(id);

    target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, "", `#${id}`);
    }

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 700);

    if (variant === "collapsible") {
      setIsOpen(false);
    }
  };

  const renderList = () => (
    <ul className="space-y-1.5">
      {headings.map((item, index) => {
        const isActive = activeId === item.id;
        const isSubheading = item.level === 3;

        return (
          <li key={`${item.id}-${index}`} className={isSubheading ? "pl-4" : ""}>
            <a
              href={`#${item.id}`}
              onClick={(e) => handleLinkClick(e, item.id)}
              className={`group flex items-start gap-2 rounded-md px-2 py-1.5 transition-colors leading-snug ${
                isSubheading ? "text-[13px]" : "text-sm font-medium"
              } ${
                isActive
                  ? "bg-blue-50/80 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 font-semibold"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100/70 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-100"
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                  isActive
                    ? "bg-blue-600 dark:bg-blue-400"
                    : isSubheading
                    ? "bg-gray-300 dark:bg-gray-700 group-hover:bg-gray-400"
                    : "bg-transparent group-hover:bg-gray-400"
                }`}
              />
              <span className="flex-1">{item.text}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );

  if (variant === "collapsible") {
    return (
      <nav
        aria-label="Table of contents"
        className="mb-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/70 overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="w-full flex items-center justify-between px-4 py-3.5 text-left font-semibold text-gray-900 dark:text-gray-100 hover:bg-gray-100/80 dark:hover:bg-gray-800/60 transition"
        >
          <span className="flex items-center gap-2 text-sm">
            <svg
              className="w-4 h-4 text-blue-600 dark:text-blue-400"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h12M4 18h8"
              />
            </svg>
            Table of Contents
            <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
              ({headings.length})
            </span>
          </span>
          <svg
            className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {isOpen && (
          <div className="px-3 pb-3.5 pt-2 border-t border-gray-200 dark:border-gray-800 max-h-72 overflow-y-auto">
            {renderList()}
          </div>
        )}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Table of contents"
      className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-xs"
    >
      <p className="px-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2.5">
        On this page
      </p>
      <div className="max-h-[55vh] overflow-y-auto pr-1">
        {renderList()}
      </div>
    </nav>
  );
}