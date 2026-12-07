import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import TopNavbar from "@/components/TopNavbar";
import BottomNavbar from "@/components/BottomNavbar";
import Footer from "@/components/Footer";
import { ADSENSE_CLIENT } from "@/src/config/ads";
import { GA_MEASUREMENT_ID } from "@/src/config/analytics";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://educationaltechs.com";

const IS_PRODUCTION =
  process.env.VERCEL_ENV === "production" ||
  (!process.env.VERCEL_ENV && process.env.NODE_ENV === "production");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "EducationalTechs",
    template: "%s | EducationalTechs",
  },
  description:
    "EducationalTechs blog covering education, career, technology, science, and space.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "EducationalTechs",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "EducationalTechs",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@educationaltechs",
    creator: "@educationalteks",
  },
  alternates: {
    canonical: "./",
    types: {
      "application/rss+xml": [
        {
          url: "/feed.xml",
          title: "EducationalTechs RSS Feed",
        },
      ],
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {ADSENSE_CLIENT && IS_PRODUCTION && (
          <script
            async
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          />
        )}
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
      >
        <TopNavbar />
        <main className="flex-1 pt-14 pb-14">{children}</main>
        <Footer />
        <BottomNavbar />
        {GA_MEASUREMENT_ID && IS_PRODUCTION ? (
          <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
        ) : null}
      </body>
    </html>
  );
}