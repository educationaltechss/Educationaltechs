import type { Metadata } from "next";
import Link from "next/link";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about EducationalTechs, our mission to publish clear education, technology, career, and science guides, and our editorial standards.",
  alternates: { canonical: `${SITE_URL}/about` },
};

export default function AboutPage() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-12 space-y-6 text-neutral-800 dark:text-neutral-200">
      <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
        About EducationalTechs
      </h1>
      <p className="leading-relaxed">
        <strong>EducationalTechs</strong> publishes practical, research-backed articles covering
        education, technology, career growth, and science &amp; space. Our goal is to break down
        complex topics into clear, structured guides that students, learners, and builders can apply
        right away.
      </p>
      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white pt-2">
        Editorial Standards
      </h2>
      <p className="leading-relaxed">
        Every article is written and reviewed with accuracy, clarity, and usefulness in mind. When
        information changes or guides are expanded, we update published content so readers get
        reliable answers rather than outdated filler.
      </p>
      <p className="leading-relaxed">
        Have feedback, topic suggestions, or corrections? Visit our{" "}
        <Link href="/contact" className="underline font-medium text-blue-600 dark:text-blue-400">
          Contact page
        </Link>
        .
      </p>
    </article>
  );
}
