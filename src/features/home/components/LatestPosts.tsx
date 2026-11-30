"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bookmark, Heart, MessageCircle, Share2 } from "lucide-react";
import { Avatar, EmptyState, ErrorState, LoadingState } from "@/components";
import { postService, type Post } from "@/features/feed";
import { useToastStore } from "@/shared/store/toast.store";
import { SECTION, SectionHeader } from "./HomeSections";

const PAGE_SIZE = 3;

function timeAgo(isoDate: string) {
  const minutes = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (minutes < 60) return `${Math.max(minutes, 1)} m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}

// Home only: the 3 newest posts of the feed (GET /post/feed needs the session token)
export default function LatestPosts() {
  const showToast = useToastStore((state) => state.show);
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const loadFirstPage = useCallback(async () => {
    setStatus("loading");
    try {
      const response = await postService.getFeed(1, PAGE_SIZE);
      setPosts(response.data);
      setPage(1);
      setTotal(response.meta.total);
      setHasNext(response.meta.has_next_page);
      setStatus("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the posts.");
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    // Loads the first page once the home mounts in the browser
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadFirstPage();
  }, [loadFirstPage]);

  async function loadMore() {
    setIsLoadingMore(true);
    try {
      const response = await postService.getFeed(page + 1, PAGE_SIZE);
      setPosts((current) => [...current, ...response.data]);
      setPage(page + 1);
      setHasNext(response.meta.has_next_page);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not load more posts.", "error");
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <section className={`${SECTION} py-14`}>
      <SectionHeader
        title="Latest posts"
        kicker="Fresh from the garage"
        description="Updates, mods and track days from the riders you follow."
        href="/feed"
      />

      {status === "loading" && <LoadingState label="Loading posts…" />}
      {status === "error" && <ErrorState message={error} onRetry={loadFirstPage} />}
      {status === "ready" && posts.length === 0 && (
        <EmptyState
          title="No posts yet"
          description="Follow riders or share your first post to fill this space."
          action={
            <Link href="/posts/new" className="btn btn-sm rounded-field border-none bg-base-content text-base-100">
              New post
            </Link>
          }
        />
      )}

      {status === "ready" && posts.length > 0 && (
        <div className="flex flex-col gap-8">
          <div className="grid gap-4 md:grid-cols-3">
            {posts.map((post) => (
              <PostPreview key={post.id} post={post} />
            ))}
          </div>
          <div className="flex flex-col items-center gap-2">
            {hasNext && (
              <button
                type="button"
                onClick={loadMore}
                disabled={isLoadingMore}
                className="btn rounded-field border-none bg-base-200 px-5 text-sm font-semibold shadow-none hover:bg-base-300"
              >
                {isLoadingMore && <span className="loading loading-spinner loading-xs" />}
                Load more posts
              </button>
            )}
            <p className="text-xs text-base-content/60">
              Showing {posts.length} of {total} posts
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

// Uploaded photos can come from any host, so they skip the optimizer; a broken one shows a plain block
function PreviewPhoto({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative mt-auto aspect-[4/3] w-full bg-linear-to-br from-base-300 to-primary/40">
      {!failed && (
        <Image src={src} alt="" fill unoptimized className="object-cover" onError={() => setFailed(true)} />
      )}
    </div>
  );
}

// Compact post card of the home (the full card and its actions live in the feed)
function PostPreview({ post }: { post: Post }) {
  const photo = post.media.find((media) => media.media_type === "photo");
  const meta = [timeAgo(post.created_at), post.car ? `${post.car.brand} ${post.car.model}` : post.group?.name]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="flex flex-col overflow-hidden rounded-box border border-white/8 bg-base-200">
      <header className="flex items-center gap-3 p-4">
        <Avatar name={post.user.name} src={post.user.picture} size="sm" />
        <div className="flex min-w-0 flex-col">
          <Link href={`/users/${post.user.id}`} className="truncate text-sm font-semibold hover:underline">
            {post.user.name}
          </Link>
          <span className="truncate text-xs text-base-content/60">{meta}</span>
        </div>
      </header>

      <Link href={`/posts/${post.id}`} className="flex flex-1 flex-col">
        {post.description && <p className="line-clamp-2 px-4 pb-4 text-sm text-base-content/85">{post.description}</p>}
        {photo && <PreviewPhoto src={photo.media_url} />}
      </Link>

      <footer className="flex items-center gap-4 p-4 text-xs text-base-content/70">
        <span className="flex items-center gap-1.5">
          <Heart aria-hidden size={14} className={post.liked_by_me ? "fill-primary text-primary" : ""} />
          {post.likes_count}
        </span>
        <span className="flex items-center gap-1.5">
          <MessageCircle aria-hidden size={14} />
          {post.comments_count}
        </span>
        <span className="flex items-center gap-1.5">
          <Share2 aria-hidden size={14} />
          Share
        </span>
        <span className="ml-auto flex items-center gap-1.5">
          <Bookmark aria-hidden size={14} />
          Save
        </span>
      </footer>
    </article>
  );
}
