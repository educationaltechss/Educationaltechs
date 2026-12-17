import type { Metadata } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Review the Terms & Conditions governing your use of EducationalTechs articles, comments, and resources.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-12 space-y-6 text-neutral-800 dark:text-neutral-200">
      <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
        Terms &amp; Conditions
      </h1>
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        Last updated: November 2026
      </p>
      <p className="leading-relaxed">
        By accessing or using <strong>EducationalTechs</strong>, you agree to these Terms &amp;
        Conditions. If you do not agree with any part of these terms, please discontinue using the
        site.
      </p>

      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white pt-2">
        1. Educational Content &amp; Disclaimer
      </h2>
      <p className="leading-relaxed">
        Articles and guides on EducationalTechs are provided for informational and educational
        purposes only. While we strive for accuracy, we make no warranties regarding completeness or
        suitability for a specific decision or outcome.
      </p>

      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white pt-2">
        2. Intellectual Property
      </h2>
      <p className="leading-relaxed">
        All original text, graphics, branding, and site code on EducationalTechs belong to
        EducationalTechs or their respective licensors. You may share links to articles, but you
        may not republish or scrape full articles commercially without permission.
      </p>

      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white pt-2">
        3. User Comments
      </h2>
      <p className="leading-relaxed">
        Comments are moderated before publication. Submissions containing spam, abusive language,
        illegal material, or misleading links may be rejected or removed without notice.
      </p>

      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white pt-2">
        4. Changes to Terms
      </h2>
      <p className="leading-relaxed">
        We may update these Terms &amp; Conditions periodically. Continued use of the website after
        changes are posted constitutes acceptance of the updated terms.
      </p>
    </article>
  );
}
