"use client";

import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error caught:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
        <div className="max-w-3xl mx-auto py-20 px-4 text-center">
          <h2 className="text-2xl font-bold mb-4">Something went wrong</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            We&apos;re sorry, but an unexpected error occurred. Please try again
            or head back to the home page.
          </p>

          <button
            type="button"
            onClick={() => reset()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>

          <div className="mt-4">
            <a
              href="/"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Back to Home
            </a>
          </div>

          {process.env.NODE_ENV === "development" && (
            <div className="mt-6 text-sm text-red-500 text-left inline-block">
              <p>
                <strong>Error message:</strong> {error.message}
              </p>
              {error.digest && (
                <p>
                  <strong>Digest:</strong> {error.digest}
                </p>
              )}
            </div>
          )}
        </div>
      </body>
    </html>
  );
}
