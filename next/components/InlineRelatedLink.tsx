import Link from "next/link";

interface InlineRelatedLinkProps {
  href: string;
  title: string;
  label?: string;
}

export default function InlineRelatedLink({
  href,
  title,
  label = "Related reading",
}: InlineRelatedLinkProps) {
  return (
    <aside
      aria-label={label}
      className="my-6 flex flex-wrap items-baseline gap-2 rounded-lg border-l-4 border-blue-600 dark:border-blue-400 bg-gray-50 dark:bg-gray-900/60 px-4 py-3 text-sm"
    >
      <span className="shrink-0 font-semibold uppercase tracking-wide text-xs text-gray-500 dark:text-gray-400">
        {label}:
      </span>
      <Link
        href={href}
        className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
      >
        {title} →
      </Link>
    </aside>
  );
}