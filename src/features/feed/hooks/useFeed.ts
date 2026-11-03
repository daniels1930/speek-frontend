"use client";

import { useEffect, useState } from "react";
import type { PaginationMeta } from "@/shared/types/pagination";
import { postService } from "../services/post.service";
import type { Post } from "../types";

const POSTS_PER_PAGE = 10;

export function useFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Primera página, al abrir el feed
  useEffect(() => {
    // Evita guardar la respuesta si el usuario ya salió de la pantalla
    let isCurrent = true;

    postService
      .getFeed(1, POSTS_PER_PAGE)
      .then((response) => {
        if (!isCurrent) return;
        setPosts(response.data);
        setMeta(response.meta);
      })
      .catch((err: Error) => {
        if (isCurrent) setError(err.message);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  async function loadMore() {
    if (!meta?.has_next_page || isLoadingMore) return;

    setIsLoadingMore(true);
    setError(null);
    try {
      // meta solo cambia si la página llega bien: al reintentar se pide la misma
      const response = await postService.getFeed(meta.page + 1, POSTS_PER_PAGE);
      // Si alguien publicó mientras tanto, una publicación puede repetirse entre páginas
      setPosts((current) => [
        ...current,
        ...response.data.filter((post) => !current.some((item) => item.id === post.id)),
      ]);
      setMeta(response.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsLoadingMore(false);
    }
  }

  // Mantiene el like igual en la tarjeta y en el detalle
  function updatePostLike(postId: string, liked: boolean, count: number) {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId ? { ...post, liked_by_me: liked, likes_count: count } : post,
      ),
    );
  }

  function updatePostCommentCount(postId: string, count: number) {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId ? { ...post, comments_count: count } : post,
      ),
    );
  }

  return {
    posts,
    meta,
    isLoading,
    isLoadingMore,
    error,
    loadMore,
    updatePostLike,
    updatePostCommentCount,
  };
}
