import type { ReactNode } from "react";
import type { Post } from "../types";
import { PostCard } from "./PostCard";

type FeedListProps = {
  posts: Post[];
  loading: boolean;
  error: string | null;
  onOpenPost?: (post: Post) => void;
  renderFooter?: (post: Post) => ReactNode;
};

const gridClasses = "grid gap-4 sm:grid-cols-2 lg:grid-cols-4";

export function FeedList({
  posts,
  loading,
  error,
  onOpenPost,
  renderFooter,
}: FeedListProps) {
  if (loading) {
    return (
      <div className={gridClasses} aria-busy="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-72 rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="alert alert-error">
        <span>{error}</span>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <p className="py-16 text-center text-sm opacity-60">
        Aún no hay publicaciones.
      </p>
    );
  }

  return (
    <div className={gridClasses}>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onOpen={onOpenPost}
          footer={renderFooter?.(post)}
        />
      ))}
    </div>
  );
}