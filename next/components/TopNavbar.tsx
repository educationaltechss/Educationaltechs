"use client";

import Link from "next/link";
import { Sun, Moon } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Search from "./Search";

export default function TopNavbar() {
  const [darkMode, setDarkMode] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollYRef = useRef(0);

  // Sync theme state with current DOM / saved preference
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("theme");
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      const isDark = savedTheme ? savedTheme === "dark" : prefersDark;
      document.documentElement.classList.toggle("dark", isDark);
      setDarkMode(isDark);
    } catch {
      setDarkMode(document.documentElement.classList.contains("dark"));
    }
  }, []);

  // Show navbar on scroll up or near top; hide on sustained scroll down
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (currentY <= 16) {
        setVisible(true);
      } else if (delta > 10) {
        setVisible(false);
      } else if (delta < -10) {
        setVisible(true);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Toggle theme and persist preference
  const toggleTheme = () => {
    const html = document.documentElement;
    const nextDark = !html.classList.contains("dark");
    html.classList.toggle("dark", nextDark);
    setDarkMode(nextDark);

    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage write errors
    }
  };

  return (
    <nav
      aria-label="Primary navigation"
      className={`fixed top-0 left-0 right-0 h-14 transition-transform duration-300 ease-in-out ${
        visible ? "translate-y-0" : "-translate-y-full"
      } bg-white/95 dark:bg-gray-900/95 backdrop-blur-xs border-b border-gray-200 dark:border-gray-800 shadow-xs z-50 flex items-center justify-between px-4`}
    >
      <Link href="/" className="flex items-center gap-2 shrink-0">
        <Image
          src="/favicon.ico"
          alt="EducationalTechs logo"
          width={28}
          height={28}
          className="rounded-sm"
        />
        <span className="font-bold text-base sm:text-lg text-gray-900 dark:text-white">
          EducationalTechs
        </span>
      </Link>

      <Search />

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer shrink-0"
      >
        {darkMode ? (
          <Sun size={20} className="text-yellow-400" aria-hidden="true" />
        ) : (
          <Moon
            size={20}
            className="text-gray-700 dark:text-gray-200"
            aria-hidden="true"
          />
        )}
      </button>
    </nav>
  );
}