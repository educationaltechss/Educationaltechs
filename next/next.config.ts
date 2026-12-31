/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "educationaltechs.com",
      },
      {
        protocol: "https",
        hostname: "www.educationaltechs.com",
      },
    ],
    // Only enable in local dev if you hit private IP resolution issues
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
  },
  async redirects() {
    return [
      // 1. Old Blogger post URLs (/YYYY/MM/old-slug.html -> /post/old-slug)
      {
        source: "/:year(\\d{4})/:month(\\d{2})/:slug.html",
        destination: "/post/:slug",
        permanent: true,
      },
      {
        source: "/:year(\\d{4})/:month(\\d{2})/:slug",
        destination: "/post/:slug",
        permanent: true,
      },

      // 2. Old Blogger static pages
      { source: "/p/about.html", destination: "/about", permanent: true },
      { source: "/p/about-us.html", destination: "/about", permanent: true },
      { source: "/p/contact.html", destination: "/contact", permanent: true },
      { source: "/p/contact-us.html", destination: "/contact", permanent: true },
      {
        source: "/p/privacy-policy.html",
        destination: "/privacy",
        permanent: true,
      },
      {
        source: "/p/terms-and-conditions.html",
        destination: "/terms",
        permanent: true,
      },
      { source: "/p/:slug.html", destination: "/", permanent: true },

      // 3. Old Blogger category labels, search & feeds
      {
        source: "/search/label/:label",
        destination: "/category/:label",
        permanent: true,
      },
      { source: "/search", destination: "/blog", permanent: true },
      {
        source: "/feeds/posts/:path*",
        destination: "/feed.xml",
        permanent: true,
      },
      { source: "/atom.xml", destination: "/feed.xml", permanent: true },
    ];
  },
};

module.exports = nextConfig;

