import Link from "next/link";
import Image from "next/image";
import {
  FaFacebook,
  FaLinkedin,
  FaInstagram,
  FaYoutube,
  FaXTwitter,
  FaRss,
} from "react-icons/fa6";
import SubscribeForm from "@/components/SubscribeForm";

const QUICK_LINKS = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "FAQs", href: "/faqs" },
];

const CATEGORY_LINKS = [
  { label: "Education", href: "/category/education" },
  { label: "Career", href: "/category/career" },
  { label: "Technology", href: "/category/technology" },
  { label: "Science", href: "/category/science" },
  { label: "Space", href: "/category/space" },
];

const SOCIAL_LINKS = [
  {
    name: "X",
    href: "https://x.com/educationalteks",
    label: "Follow EducationalTechs on X",
    hoverClass: "hover:text-gray-950 dark:hover:text-white hover:border-gray-400",
    Icon: FaXTwitter,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/educationaltechs.co",
    label: "Follow EducationalTechs on Facebook",
    hoverClass: "hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-400",
    Icon: FaFacebook,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/educationaltechs",
    label: "Connect with EducationalTechs on LinkedIn",
    hoverClass: "hover:text-blue-700 dark:hover:text-blue-400 hover:border-blue-400",
    Icon: FaLinkedin,
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@educationaltechs",
    label: "Subscribe to EducationalTechs on YouTube",
    hoverClass: "hover:text-red-600 dark:hover:text-red-400 hover:border-red-400",
    Icon: FaYoutube,
  },
  {
    name: "Instagram",
    href: "https://instagram.com/educationaltechs",
    label: "Follow EducationalTechs on Instagram",
    hoverClass: "hover:text-pink-600 dark:hover:text-pink-400 hover:border-pink-400",
    Icon: FaInstagram,
  },
];

export default function Footer() {
  return (
    <footer className="bg-gray-100 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 mt-12 pb-20 md:pb-6">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand + Mission + Socials (4 cols on desktop) */}
        <div className="sm:col-span-2 lg:col-span-4">
          <Link href="/" className="inline-flex items-center gap-3 mb-4 group">
            <Image
              src="/favicon.ico"
              alt="EducationalTechs logo"
              width={36}
              height={36}
              className="rounded-md"
            />
            <span className="font-bold text-xl text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              EducationalTechs
            </span>
          </Link>
          <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-5">
            EducationalTechs simplifies complex ideas across education, career
            growth, technology, science, and space—empowering students,
            professionals, and curious minds with clear explanations and
            practical guides.
          </p>

          {/* Social + RSS Icons */}
          <div className="flex flex-wrap gap-2.5">
            {SOCIAL_LINKS.map(({ name, href, label, hoverClass, Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={name}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors ${hoverClass}`}
              >
                <Icon size={17} aria-hidden="true" />
              </a>
            ))}
            <Link
              href="/feed.xml"
              aria-label="Subscribe via RSS Feed"
              title="RSS Feed"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-orange-500 hover:border-orange-400 transition-colors"
            >
              <FaRss size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Explore Topics (2 cols on desktop) */}
        <div className="lg:col-span-2">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Topics
          </h3>
          <ul className="space-y-2.5 text-sm">
            {CATEGORY_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Links (2 cols on desktop) */}
        <div className="lg:col-span-2">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Company
          </h3>
          <ul className="space-y-2.5 text-sm">
            {QUICK_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Compact Newsletter Column (4 cols on desktop) */}
        <div className="sm:col-span-2 lg:col-span-4">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
            🔭 Stay Curious, Stay Ahead
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
            Get weekly science discoveries, space updates, emerging tech
            breakdowns, and career guides straight to your inbox.
          </p>
          <SubscribeForm />
        </div>
      </div>

      {/* Bottom Legal & Copyright Bar */}
      <div className="max-w-7xl mx-auto px-6 border-t border-gray-200 dark:border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
        <p>© {new Date().getFullYear()} EducationalTechs. All rights reserved.</p>
        <p>Built for curious minds exploring Education, Tech, Career, Science &amp; Space.</p>
      </div>
    </footer>
  );
}