import { PortableTextComponents } from "@portabletext/react";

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
