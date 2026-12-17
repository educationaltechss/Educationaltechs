import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Have a question, feedback, or partnership inquiry? Send a message directly to the EducationalTechs team.",
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
};

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-4">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span className="mx-2" aria-hidden="true">
          &gt;
        </span>
        <span className="text-gray-700 dark:text-gray-300">Contact</span>
      </nav>

      <header className="mb-8 pb-6 border-b border-gray-200 dark:border-gray-800">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
          Contact Us
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Have a question about an article, spotted an issue, or want to
          collaborate? Fill out the form below and we&apos;ll respond as soon as
          possible.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <ContactForm />
        </div>

        <aside className="space-y-5 text-sm text-gray-600 dark:text-gray-400">
          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-gray-900">
            <h2 className="font-semibold text-base text-gray-900 dark:text-white mb-2">
              Quick Links
            </h2>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/faqs"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  About EducationalTechs
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-gray-900">
            <h2 className="font-semibold text-base text-gray-900 dark:text-white mb-2">
              Response Time
            </h2>
            <p>
              We typically review and reply to messages within 24–48 hours on
              weekdays.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
