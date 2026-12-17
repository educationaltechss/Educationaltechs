import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQs)",
  description:
    "Answers to common questions about EducationalTechs articles, newsletter subscriptions, comments, and content updates.",
  alternates: { canonical: `${SITE_URL}/faqs` },
};

const FAQ_ITEMS: { q: string; a: ReactNode; plainText: string }[] = [
  {
    q: "What topics does EducationalTechs cover?",
    a: "We publish guides, explainers, and tutorials across education, technology, career development, and science & space.",
    plainText:
      "We publish guides, explainers, and tutorials across education, technology, career development, and science & space.",
  },
  {
    q: "Why doesn't my comment appear immediately after submitting?",
    a: "Comments go through moderation before appearing publicly to keep discussions helpful and free of spam. Once approved, they show up on the article page.",
    plainText:
      "Comments go through moderation before appearing publicly to keep discussions helpful and free of spam. Once approved, they show up on the article page.",
  },
  {
    q: "How can I suggest a topic or report an error?",
    a: (
      <>
        Send us a message through our{" "}
        <Link
          href="/contact"
          className="underline font-medium text-blue-600 dark:text-blue-400"
        >
          Contact page
        </Link>{" "}
        with the article link and details so we can review and update it.
      </>
    ),
    plainText: `Send us a message through our Contact page (${SITE_URL}/contact) with the article link and details so we can review and update it.`,
  },
  {
    q: "Is EducationalTechs free to read?",
    a: "Yes. All articles and guides on EducationalTechs are free to read.",
    plainText: "Yes. All articles and guides on EducationalTechs are free to read.",
  },
];

export default function FaqsPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.plainText,
      },
    })),
  };

  return (
    <section className="max-w-3xl mx-auto px-4 py-12 space-y-8 text-neutral-800 dark:text-neutral-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Quick answers to common questions about EducationalTechs.
        </p>
      </div>

      <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-b border-neutral-200 dark:border-neutral-800">
        {FAQ_ITEMS.map((item) => (
          <div key={item.q} className="py-5 space-y-2">
            <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
              {item.q}
            </h2>
            <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">
              {item.a}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
