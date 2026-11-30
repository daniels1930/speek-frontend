"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState, Pagination } from "@/components";
import { useToastStore } from "@/shared/store/toast.store";
import { savedPostService } from "../services/saved-post.service";
import type { SavedPostRecord } from "../types";
import SavedPostCard from "./SavedPostCard";

const PAGE_SIZE = 10;

type LoadState = "loading" | "ready" | "error";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Could not load your saved posts.";
}

export default function SavedPostsView() {
  const showToast = useToastStore((state) => state.show);
  const [savedPosts, setSavedPosts] = useState<SavedPostRecord[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [removingPostIds, setRemovingPostIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    savedPostService
      .getMine()
      .then((response) => {
        if (!active) return;
        setSavedPosts(response);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(getErrorMessage(error));
        setLoadState("error");
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  function retryLoading() {
    setLoadError(null);
    setLoadState("loading");
    setLoadAttempt((current) => current + 1);
  }

  async function removeSavedPost(postId: string) {
    if (removingPostIds.has(postId)) return;

    setRemovingPostIds((current) => new Set(current).add(postId));
    try {
      await savedPostService.remove(postId);
      setSavedPosts((current) =>
        current.filter((savedPost) => savedPost.post_id !== postId),
      );
      showToast("Post removed from saved posts.", "success");
    } catch (error: unknown) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setRemovingPostIds((current) => {
        const next = new Set(current);
        next.delete(postId);
        return next;
      });
    }
  }

  const visiblePosts = savedPosts.slice(0, visibleCount);

  return (
    <div className="mx-auto flex w-full max-w-190 flex-col gap-8">
      <header className="flex flex-col gap-4">
        <span className="h-1 w-14 rounded-full bg-primary" />
        <div>
          <h1 className="text-[40px] leading-tight font-bold tracking-[-0.48px] uppercase italic lg:text-5xl">
            Saved posts
          </h1>
          <p className="pt-3 text-lg leading-7 text-base-content/70">
            Keep the community posts you want to come back to.
          </p>
        </div>
      </header>

      {loadState === "loading" ? (
        <div className="flex flex-col gap-4" aria-busy="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="skeleton h-72 rounded-xl" />
          ))}
        </div>
      ) : loadState === "error" ? (
        <div role="alert" className="alert alert-error flex-wrap justify-between">
          <span>{loadError}</span>
          <button type="button" className="btn btn-sm" onClick={retryLoading}>
            Try again
          </button>
        </div>
      ) : savedPosts.length === 0 ? (
        <EmptyState
          title="No saved posts yet"
          description="Save posts from the community feed and they will appear here."
          action={
            <Link href="/feed" className="btn btn-primary btn-sm">
              Explore the feed
            </Link>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {visiblePosts.map((savedPost) => (
              <SavedPostCard
                key={savedPost.post_id}
                savedPost={savedPost}
                isRemoving={removingPostIds.has(savedPost.post_id)}
                onRemove={removeSavedPost}
              />
            ))}
          </div>
          <Pagination
            shown={visiblePosts.length}
            total={savedPosts.length}
            hasMore={visiblePosts.length < savedPosts.length}
            label="Load more saved posts"
            onLoadMore={() =>
              setVisibleCount((current) => current + PAGE_SIZE)
            }
          />
        </>
      )}
    </div>
  );
}
