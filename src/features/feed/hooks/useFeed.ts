"use client";

import { useEffect, useState } from "react";
import type { PaginationMeta } from "@/shared/types/pagination";
import { postService } from "../services/post.service";
import type { Post } from "../types";

const POSTS_PER_PAGE = 10;

export function useFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Evita guardar una respuesta vieja si la página cambia antes de que llegue
    let isCurrent = true;

    postService
      .getFeed(page, POSTS_PER_PAGE)
      .then((response) => {
        if (!isCurrent) return;
        setPosts(response.data);
        setMeta(response.meta);
        setError(null);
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
  }, [page]);

  function goToPage(nextPage: number) {
    // Si la página no cambia, el efecto no corre y la carga nunca terminaría
    if (nextPage === page) return;
    setIsLoading(true);
    setPage(nextPage);
  }

  return { posts, meta, page, isLoading, error, goToPage };
}
