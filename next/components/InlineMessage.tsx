"use client";

import { useEffect, useState } from "react";

export default function InlineMessage({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "success" | "error";
  onClose: () => void;
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300); // wait for fade-out before removing
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`mt-3 px-4 py-2 rounded-lg text-sm transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0"
      } ${
        type === "success"
          ? "bg-green-100 text-green-700 border border-green-400"
          : "bg-red-100 text-red-700 border border-red-400"
      }`}
    >
      {message}
    </div>
  );
}
