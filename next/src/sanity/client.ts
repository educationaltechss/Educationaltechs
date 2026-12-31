import { createClient } from "next-sanity";

// Read-only client for public queries & static builds (no token)
export const client = createClient({
  projectId: "vay9ro92",
  dataset: "production",
  apiVersion: "2023-01-01",
  useCdn: false, // captures latest published content at static build time
});

// Server-only write client for mutations (API routes / Cloudflare Worker)
export const writeClient = createClient({
  projectId: "vay9ro92",
  dataset: "production",
  apiVersion: "2023-01-01",
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
});
