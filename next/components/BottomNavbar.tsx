"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function BottomNavbar() {
  const [visible, setVisible] = useState(true);
  const [, setDarkMode] = useState(false);
  const pathname = usePathname();

  // Load theme preference from localStorage or system
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
      setDarkMode(savedTheme === "dark");
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      document.documentElement.classList.toggle("dark", prefersDark);
      setDarkMode(prefersDark);
    }
  }, []);

  // Scroll show/hide
  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      if (window.scrollY > lastScrollY) {
        setVisible(false);
      } else {
        setVisible(true);
      }
      lastScrollY = window.scrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const categories = [
    { name: "Education", slug: "education", icon: "📘" },
    { name: "Career", slug: "career", icon: "💼" },
    { name: "Technology", slug: "technology", icon: "💻" },
    { name: "Science", slug: "science", icon: "🔬" },
    { name: "Space", slug: "space", icon: "🚀" },
  ];

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 transition-all duration-500 ease-in-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
      } bg-white dark:bg-gray-900 border-t shadow-sm z-50 flex justify-around items-center py-2`}
    >
      {categories.map((cat) => {
        const isActive = pathname === `/category/${cat.slug}`;
        return (
          <Link
            key={cat.slug}
            href={`/category/${cat.slug}`}
            className={`flex flex-col items-center text-sm ${
              isActive
                ? "text-blue-600 dark:text-blue-400 font-semibold"
                : "text-gray-800 dark:text-gray-200"
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
