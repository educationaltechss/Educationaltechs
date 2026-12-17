import { client } from "@/src/sanity/sanityImage";
import { allPostsQuery } from "@/src/sanity/queries";
import PostsGrid from "@/components/PostsGrid";

const CACHE_REVALIDATE_SECONDS = 604800;

export const revalidate = CACHE_REVALIDATE_SECONDS;

export default async function BlogPage() {
  const posts = await client.fetch(
    allPostsQuery,
    {},
    {
      next: {
        revalidate: CACHE_REVALIDATE_SECONDS,
        tags: ["posts"],
      },
    }
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">Latest Posts</h1>
      <PostsGrid posts={posts} />
    </div>
  );
}
