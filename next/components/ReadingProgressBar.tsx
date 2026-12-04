"use client";

import { useEffect, useState } from "react";

type ReadingProgressBarProps = {
  targetSelector?: string;
};

export default function ReadingProgressBar({
  targetSelector = "#post-content",
}: ReadingProgressBarProps) {
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    let rafId: number | null = null;

    const calculateProgress = () => {
      rafId = null;
      const target = document.querySelector<HTMLElement>(targetSelector);

      if (!target) {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        setProgress(Math.min(100, Math.max(0, pct)));
        return;
      }

      const rect = target.getBoundingClientRect();
      const elementTop = rect.top + window.scrollY;
      const elementHeight = target.offsetHeight;
      const windowHeight = window.innerHeight;

      const scrollableDistance = Math.max(1, elementHeight - windowHeight * 0.4);
      const currentOffset = window.scrollY - elementTop + windowHeight * 0.25;
      const pct = (currentOffset / scrollableDistance) * 100;

      setProgress(Math.min(100, Math.max(0, pct)));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(calculateProgress);
      }
    };

    calculateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [targetSelector]);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-0.75 bg-transparent pointer-events-none"
    >
      <div
        className="h-full bg-linear-to-r from-blue-600 via-indigo-500 to-purple-600 transition-[width] duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}