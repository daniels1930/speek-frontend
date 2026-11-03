"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button, Pagination } from "@/components";
import {
  FeedList,
  LikeButton,
  PostDetailModal,
  useFeed,
} from "@/features/feed";
import { FeedSidebar } from "@/features/groups";

export default function FeedPage() {
  const router = useRouter();
  const { posts, meta, isLoading, isLoadingMore, error, loadMore, updatePostLike } = useFeed();
  // Se guarda el id para que el detalle siempre lea la publicación actualizada
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null;

  return (
    <div className="flex flex-col gap-10">
      {/* Resplandor rojo y naranja del fondo, como el Figma */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-225 overflow-hidden">
        <div className="absolute -top-95 -left-93 h-200 w-250 rounded-full bg-primary opacity-13 blur-[140px]" />
        <div className="absolute -top-90 right-0 h-150 w-175 rounded-full bg-accent opacity-5 blur-[140px]" />
      </div>

      <header className="flex flex-col gap-6">
        <span className="h-1 w-14 rounded-full bg-primary" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[40px] leading-tight font-bold tracking-[-0.48px] uppercase italic lg:text-5xl lg:leading-[52px]">
              Community
            </h1>
            <p className="pt-3 text-lg leading-7 text-base-content/70">
              Follow the progress, decisions, and stories behind every build.
            </p>
          </div>
          {/* Crear publicación todavía no existe: lleva a la página 404 */}
          <Button onClick={() => router.push("/posts/new")}>
            <Plus className="size-4" aria-hidden="true" />
            Create post
          </Button>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-8">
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
        </div>

        <div className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block">
          <FeedSidebar />
        </div>
      </div>

      <PostDetailModal
        post={selectedPost}
        isOpen={selectedPost !== null}
        onClose={() => setSelectedPostId(null)}
        onLikeChange={updatePostLike}
      />
    </div>
  );
}
