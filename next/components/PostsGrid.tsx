"use client";

import { useState } from "react";
import PostCard from "@/components/PostCard";

export interface PostGridItem {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  mainImage?: any;
  author?: { name?: string; image?: any };
  publishedAt?: string;
  category?: { title: string; slug?: string };
}

const INITIAL_POSTS = 6;
const LOAD_MORE_STEP = 6;

export default function PostsGrid({ posts }: { posts: PostGridItem[] }) {
  const [visiblePosts, setVisiblePosts] = useState(INITIAL_POSTS);

  if (!Array.isArray(posts) || posts.length === 0) {
    return (
      <p className="text-center text-gray-600 dark:text-gray-400 py-10">
        No posts available yet.
      </p>
    );
  }

  const displayedPosts = posts.slice(0, visiblePosts);
  const remainingCount = posts.length - visiblePosts;

  return (
    <>
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {displayedPosts.map((post, index) => (
          <PostCard
            key={post._id}
            title={post.title}
            slug={post.slug}
            excerpt={post.excerpt}
            mainImage={post.mainImage}
            author={post.author}
            publishedAt={post.publishedAt}
            category={post.category}
            isPriority={index < 2}
          />
        ))}
      </div>

      {remainingCount > 0 && (
        <div className="flex justify-center mt-10">
          <button
            type="button"
            onClick={() => setVisiblePosts((prev) => prev + LOAD_MORE_STEP)}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
          >
            View More ({remainingCount} more)
          </button>
        </div>
      )}
    </>
  );
}