"use client";

import { useState } from "react";
import { Pagination } from "@/components";
import {
  FeedList,
  LikeButton,
  PostDetailModal,
  useFeed,
} from "@/features/feed";

export default function FeedPage() {
  const { posts, meta, isLoading, isLoadingMore, error, loadMore, updatePostLike } = useFeed();
  // Se guarda el id para que el detalle siempre lea la publicación actualizada
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null;

  return (
    <div className="flex flex-col gap-8">
      <FeedList
        posts={posts}
        loading={isLoading}
        error={posts.length === 0 ? error : null}
        onOpenPost={(post) => setSelectedPostId(post.id)}
        renderFooter={(post) => (
          <LikeButton
            key={`${post.id}-${post.liked_by_me}-${post.likes_count}`}
            postId={post.id}
            liked={post.liked_by_me}
            count={post.likes_count}
            onChange={(liked, count) => updatePostLike(post.id, liked, count)}
          />
        )}
      />

      {error && posts.length > 0 && (
        <p className="text-center text-error">{error}</p>
      )}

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
        onClose={() => setSelectedPostId(null)}
        onLikeChange={updatePostLike}
      />
    </div>
  );
}
