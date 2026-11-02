"use client";

import { useState } from "react";
import { Pagination } from "@/components";
import {
  FeedList,
  LikeButton,
  PostDetailModal,
  useFeed,
} from "@/features/feed";
import type { Post } from "@/features/feed";

export default function FeedPage() {
  const { posts, meta, isLoading, isLoadingMore, error, loadMore } = useFeed();
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  return (
    <div className="flex flex-col gap-8">
      <FeedList
        posts={posts}
        loading={isLoading}
        error={posts.length === 0 ? error : null}
        onOpenPost={setSelectedPost}
        renderFooter={(post) => (
          <LikeButton
            postId={post.id}
            liked={post.liked_by_me}
            count={post.likes_count}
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
        onClose={() => setSelectedPost(null)}
      />
    </div>
  );
}
