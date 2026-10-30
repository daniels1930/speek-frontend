"use client";

import { useFeed } from "@/features/feed";

export default function FeedPage() {
  const { posts, isLoading, error } = useFeed();

  if (isLoading) return <p>Loading posts...</p>;
  if (error) return <p className="text-error">{error}</p>;
  if (posts.length === 0) return <p>There are no posts yet.</p>;

  // Lista simple: la vista final de las publicaciones la reemplaza
  return (
    <ul className="flex flex-col gap-4">
      {posts.map((post) => (
        <li key={post.id}>
          <p className="font-semibold">@{post.user.username}</p>
          <p>{post.description}</p>
          <p className="text-sm">
            {post.likes_count} likes · {post.comments_count} comments
          </p>
        </li>
      ))}
    </ul>
  );
}
