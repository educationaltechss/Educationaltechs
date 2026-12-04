import fs from "node:fs";
import path from "node:path";
import { createClient } from "@sanity/client";

const APPLY_CHANGES = process.argv.includes("--apply");
const MIN_OVERLAP_RATIO = 0.45;
const MIN_SHARED_TOKENS = 2;

const STOP_WORDS = new Set([
  "the", "and", "for", "are", "but", "not", "you", "all", "can", "had",
  "her", "was", "one", "our", "out", "day", "get", "has", "him", "his",
  "how", "man", "new", "now", "old", "see", "two", "way", "who", "boy",
  "did", "its", "let", "put", "say", "she", "too", "use", "what", "when",
  "with", "have", "this", "will", "your", "from", "they", "been", "many",
  "some", "than", "them", "into", "more", "most", "over", "such", "only",
  "work", "works", "working", "type", "types", "guide", "career", "careers",
  "course", "courses", "detail", "details", "history", "complete",
  "information", "different", "bachelor", "degree", "exam", "exams",
  "after", "about", "using", "their", "best", "top", "class", "12th",
  "explained", "ultimate", "pro", "vs", "there", "that", "does", "why"
]);

const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID;
const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET ||
  process.env.SANITY_DATASET ||
  "production";
const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";
const token = process.env.SANITY_API_TOKEN;

if (!projectId) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID in environment.");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

function tokenize(str = "") {
  return str
    .toLowerCase()
    .replace(/\.html$/i, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function scoreMatch(oldSlug, post) {
  const oldTokens = [...new Set(tokenize(oldSlug))];
  const candidateTokens = new Set([
    ...tokenize(post.slug || ""),
    ...tokenize(post.title || ""),
  ]);
  if (!oldTokens.length || !candidateTokens.size) {
    return { ratio: 0, shared: 0 };
  }

  let shared = 0;
  for (const t of oldTokens) {
    if (candidateTokens.has(t)) shared++;
  }
  return {
    ratio: shared / oldTokens.length,
    shared,
  };
}

const xmlPath = path.resolve("blogger-sitemap.xml");
if (!fs.existsSync(xmlPath)) {
  console.error("Missing blogger-sitemap.xml in current directory.");
  process.exit(1);
}

const xml = fs.readFileSync(xmlPath, "utf8");

const oldSlugs = [
  ...new Set(
    [...xml.matchAll(/<loc>[^<]*?\/([^/<>]+)\.html<\/loc>/gi)].map((m) =>
      m[1].trim()
    )
  ),
];

const posts = await client.fetch(
  `*[_type == "post" && !(_id in path("drafts.**"))]{
    _id,
    title,
    "slug": slug.current,
    legacySlugs
  }`
);

console.log(`Found ${oldSlugs.length} unique old slugs in sitemap.`);
console.log(`Found ${posts.length} published Sanity posts.\n`);

const updatesByPost = new Map();
const unmatched = [];

for (const oldSlug of oldSlugs) {
  const exact = posts.find((p) => p.slug === oldSlug);
  if (exact) continue;

  const alreadyLinked = posts.find(
    (p) => Array.isArray(p.legacySlugs) && p.legacySlugs.includes(oldSlug)
  );
  if (alreadyLinked) continue;

  let bestPost = null;
  let bestResult = { ratio: 0, shared: 0 };

  for (const p of posts) {
    const res = scoreMatch(oldSlug, p);
    if (
      res.ratio > bestResult.ratio ||
      (res.ratio === bestResult.ratio && res.shared > bestResult.shared)
    ) {
      bestResult = res;
      bestPost = p;
    }
  }

  if (
    bestPost &&
    bestResult.shared >= MIN_SHARED_TOKENS &&
    bestResult.ratio >= MIN_OVERLAP_RATIO
  ) {
    const existing = updatesByPost.get(bestPost._id) || {
      post: bestPost,
      addSlugs: [],
    };
    existing.addSlugs.push({
      oldSlug,
      ratio: Number(bestResult.ratio.toFixed(2)),
      shared: bestResult.shared,
    });
    updatesByPost.set(bestPost._id, existing);
  } else {
    unmatched.push({
      oldSlug,
      bestSlug: bestPost?.slug || null,
      ratio: Number(bestResult.ratio.toFixed(2)),
      shared: bestResult.shared,
    });
  }
}

console.log(
  `--- Suggested Matches (shared >= ${MIN_SHARED_TOKENS}, ratio >= ${MIN_OVERLAP_RATIO}) ---`
);
for (const { post, addSlugs } of updatesByPost.values()) {
  console.log(
    `Post: "${post.title}" (/post/${post.slug}) <= ${addSlugs
      .map((x) => `${x.oldSlug} [shared:${x.shared}, ratio:${x.ratio}]`)
      .join(", ")}`
  );
}

console.log(`\n--- Unmatched Old Slugs (${unmatched.length}) ---`);
for (const u of unmatched) {
  console.log(
    `${u.oldSlug}  (closest: ${u.bestSlug || "none"}, shared:${u.shared}, ratio:${u.ratio})`
  );
}

if (APPLY_CHANGES) {
  if (!token) {
    console.error("\nSet SANITY_API_TOKEN to run with --apply.");
    process.exit(1);
  }
  for (const { post, addSlugs } of updatesByPost.values()) {
    const merged = Array.from(
      new Set([...(post.legacySlugs || []), ...addSlugs.map((x) => x.oldSlug)])
    );
    await client.patch(post._id).set({ legacySlugs: merged }).commit();
  }
  console.log("\nApplied legacySlugs updates to Sanity.");
} else {
  console.log(
    "\nDry run complete. Review matches above, then run with --apply to save to Sanity."
  );
}