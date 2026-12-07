import { cache } from "react";
import { client } from "./client";
import { singlePostQuery, relatedPostsQuery } from "./queries";

export const getPostBySlug = cache(async (slug: string) => {
  return client.fetch(
    singlePostQuery,
    { slug },
    {
      next: {
        revalidate: 3600,
        tags: ["posts", `post:${slug}`],
      },
    }
  );
});

export const getRelatedPosts = cache(async (slug: string) => {
  return client.fetch(
    relatedPostsQuery,
    { slug },
    {
      next: {
        revalidate: 3600,
        tags: ["posts"],
      },
    }
  );
});