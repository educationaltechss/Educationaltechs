import type { Metadata } from "next";
import Link from "next/link";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read the EducationalTechs Privacy Policy covering cookies, analytics, Google AdSense advertising, newsletter subscriptions, and comments.",
  alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-12 space-y-6 text-neutral-800 dark:text-neutral-200">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
          Privacy Policy
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Last updated: November 25, 2026
        </p>
      </header>

      <p className="leading-relaxed">
        <strong>EducationalTechs</strong> (<code>{SITE_URL}</code>) values your
        privacy. This Privacy Policy explains how we collect, use, and protect information when
        you browse articles, subscribe to our newsletter, leave comments, or contact us.
      </p>

      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white pt-2">
        1. Information We Collect
      </h2>
      <ul className="list-disc pl-6 space-y-2 leading-relaxed">
        <li>
          <strong>Newsletter Subscriptions:</strong> When you subscribe, we store your email
          address to send site updates. We do not sell or rent subscriber lists.
        </li>
        <li>
          <strong>Comments:</strong> When you post a comment, we collect your display name,
          email address, and comment text. Your email address is used strictly for moderation and
          spam prevention and is never displayed publicly.
        </li>
        <li>
          <strong>Contact Form Inquiries:</strong> When you submit a message through our{" "}
          <Link
            href="/contact"
            className="underline font-medium text-blue-600 dark:text-blue-400"
          >
            Contact page
          </Link>
          , we collect your name, email address, subject, and message solely to review and
          respond to your inquiry.
        </li>
        <li>
          <strong>Log &amp; Usage Data:</strong> Like most websites, our hosting and analytics
          providers collect non-identifying technical data such as browser type, device category,
          referring pages, and approximate region to monitor performance and security.
        </li>
      </ul>

      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white pt-2">
        2. Cookies &amp; Google AdSense Advertising
      </h2>
      <p className="leading-relaxed">
        We use cookies and local storage to remember display preferences (such as dark mode),
        measure traffic, and support advertising. Third-party vendors, including Google, use
        cookies to serve ads based on a user&apos;s prior visits to this website or other websites.
      </p>
      <p className="leading-relaxed">
        Google&apos;s use of advertising cookies enables it and its partners to serve ads to users
        based on their visit to EducationalTechs and/or other sites on the Internet. Users may opt
        out of personalized advertising by visiting{" "}
        <a
          href="https://myadcenter.google.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-medium text-blue-600 dark:text-blue-400"
        >
          Google Ad Settings
        </a>{" "}
        or{" "}
        <a
          href="https://www.aboutads.info/choices/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-medium text-blue-600 dark:text-blue-400"
        >
          aboutads.info
        </a>
        .
      </p>

      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white pt-2">
        3. Spam &amp; Abuse Protection (reCAPTCHA)
      </h2>
      <p className="leading-relaxed">
        Our subscription and comment forms are protected by Google reCAPTCHA to prevent automated
        spam. Use of reCAPTCHA is subject to the Google{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-medium text-blue-600 dark:text-blue-400"
        >
          Privacy Policy
        </a>{" "}
        and{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-medium text-blue-600 dark:text-blue-400"
        >
          Terms of Service
        </a>
        .
      </p>

      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white pt-2">
        4. Data Retention &amp; Your Choices
      </h2>
      <p className="leading-relaxed">
        You can disable cookies at any time through your browser settings. If you want your
        newsletter subscription, contact inquiry, or published comment removed, reach out to us
        via our{" "}
        <Link
          href="/contact"
          className="underline font-medium text-blue-600 dark:text-blue-400"
        >
          Contact page
        </Link>
        .
      </p>

      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white pt-2">
        5. Policy Updates
      </h2>
      <p className="leading-relaxed">
        We may update this Privacy Policy from time to time. Any revisions will be posted on this
        page with an updated effective date.
      </p>
    </article>
  );
}
