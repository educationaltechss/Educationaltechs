import { client } from "@/src/sanity/sanityImage";
import { allPostsQuery } from "@/src/sanity/queries";
import PostsGrid from "@/components/PostsGrid";

export const dynamic = "force-static";

export default async function BlogPage() {
  const posts = await client.fetch(allPostsQuery);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">Latest Posts</h1>
      <PostsGrid posts={posts} />
    </div>
  );
}
