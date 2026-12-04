import { createClient } from "@sanity/client";

export function getSanityWriteClient() {
  const projectId = (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "").trim();
  const token = (
    process.env.SANITY_API_TOKEN ||
    process.env.SANITY_WRITE_TOKEN ||
    ""
  ).trim();

  if (!projectId || !token) {
    return null;
  }

  const rawVersion = (process.env.NEXT_PUBLIC_SANITY_API_VERSION || "")
    .trim()
    .replace(/^v/i, "");
  const apiVersion =
    rawVersion === "1" || /^\d{4}-\d{2}-\d{2}$/.test(rawVersion)
      ? rawVersion
      : "2024-01-01";

  return createClient({
    projectId,
    dataset: (process.env.NEXT_PUBLIC_SANITY_DATASET || "production").trim(),
    apiVersion,
    token,
    useCdn: false,
  });
}