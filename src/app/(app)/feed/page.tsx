"use client";

import { Pagination } from "@/components";
import { useFeed } from "@/features/feed";

export default function FeedPage() {
  const { posts, meta, isLoading, isLoadingMore, error, loadMore } = useFeed();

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
            <p className="font-semibold">@{post.user.username}</p>
            <p>{post.description}</p>
            <p className="text-sm">
              {post.likes_count} likes · {post.comments_count} comments
            </p>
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
    </div>
  );
}
