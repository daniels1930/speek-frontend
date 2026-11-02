"use client";

import { Pagination } from "@/components";
import { useFeed } from "@/features/feed";
import { useState } from "react";
import { LikeButton, PostDetailModal } from "@/features/feed";
import type { Post } from "@/features/feed";

export default function FeedPage() {
  const { posts, meta, isLoading, isLoadingMore, error, loadMore } = useFeed();
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  if (isLoading) return <p>Loading posts...</p>;
  // Si falla "Load more", las publicaciones que ya cargaron se quedan en pantalla
  if (error && posts.length === 0) return <p className="text-error">{error}</p>;
  if (posts.length === 0) return <p>There are no posts yet.</p>;

  // Lista simple: la vista final de las publicaciones la reemplaza
  return (
    <div className="flex flex-col gap-8">
      <ul className="flex flex-col gap-4">
        {posts.map((post) => (
          <li key={post.id}>
            <article className="rounded-box border border-base-300 bg-base-100 p-4">
  <button
    type="button"
    onClick={() => setSelectedPost(post)}
    className="w-full text-left"
  >
    <p className="font-semibold">@{post.user.username}</p>
    <p className="mt-2">{post.description}</p>
  </button>

  <div className="mt-4 flex items-center gap-5">
    <LikeButton
      postId={post.id}
      liked={post.liked_by_me}
      count={post.likes_count}
    />
    <span className="text-sm">
      {post.comments_count} comments
    </span>
  </div>
</article>
          </li>
        ))}
      </ul>

      {error && <p className="text-center text-error">{error}</p>}


            {meta && (
        <Pagination
          shown={posts.length}
          total={meta.total}
          hasMore={meta.has_next_page}
          isLoading={isLoadingMore}
          label="Load more posts"
          onLoadMore={loadMore}
        />
      )}

      <PostDetailModal
        post={selectedPost}
        isOpen={selectedPost !== null}
        onClose={() => setSelectedPost(null)}
      />
    </div>
  );
}
