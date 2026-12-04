import { createClient } from "next-sanity";

export const client = createClient({
  projectId: "vay9ro92",
  dataset: "production",
  apiVersion: "2023-01-01", // use a fixed past date
  useCdn: false,
  token: process.env.SANITY_API_TOKEN, // enables writes
});
