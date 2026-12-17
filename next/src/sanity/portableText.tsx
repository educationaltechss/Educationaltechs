import { PortableTextComponents } from "@portabletext/react";

function getYouTubeId(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "v") {
        return parts[1] || null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export const portableTextComponents: PortableTextComponents = {
  types: {
    // ✅ Custom image rendering
    image: ({ value }) => (
      <img
        src={value.asset?.url}
        alt={value.alt || ""}
        className="rounded-lg my-4"
      />
    ),
    // ✅ New table rendering
    table: ({ value }) => (
      <table className="border-collapse border border-gray-400 my-6 w-full">
        <tbody>
          {value.rows?.map((row: any, i: number) => (
            <tr key={i}>
              {row.cells?.map((cell: any, j: number) => (
                <td
                  key={j}
                  className="border border-gray-300 px-3 py-2 text-sm"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    ),
    // ✅ YouTube video rendering
    youtube: ({ value }) => {
      const videoId = getYouTubeId(value?.url);
      if (!videoId) return null;

      return (
        <figure className="my-6">
          <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-gray-300 dark:border-gray-700 bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}`}
              title={value?.caption || "YouTube video player"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="h-full w-full border-0"
            />
          </div>
          {value?.caption && (
            <figcaption className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
  },
  marks: {
    link: ({ children, value }) => (
      <a
        href={value.href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:underline"
      >
        {children}
      </a>
    ),
  },
  block: {
    h1: ({ children }) => (
      <h1 className="text-4xl font-bold mt-6 mb-4">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-3xl font-semibold mt-5 mb-3">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-2xl font-medium mt-4 mb-2">{children}</h3>
    ),
    normal: ({ children }) => (
      <p className="leading-7 mb-4">{children}</p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-gray-400 pl-4 italic my-4">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc list-inside space-y-2">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal list-inside space-y-2">{children}</ol>
    ),
  },
};
