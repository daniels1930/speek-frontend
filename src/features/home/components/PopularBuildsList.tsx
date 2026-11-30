"use client";

import { useState } from "react";
import { useToastStore } from "@/shared/store/toast.store";
import { showcaseService } from "../services/showcase.service";
import type { ShowcaseCardData } from "../types";
import ShowcaseGrid from "./ShowcaseGrid";

type PopularBuildsListProps = {
  initialCards: ShowcaseCardData[];
  pageSize: number;
};

// The endpoint only takes a limit, so "Load more" asks again for one more page of builds
export default function PopularBuildsList({ initialCards, pageSize }: PopularBuildsListProps) {
  const showToast = useToastStore((state) => state.show);
  const [cards, setCards] = useState(initialCards);
  const [isLoading, setIsLoading] = useState(false);
  // If the backend returned a full page, there may be more
  const [hasMore, setHasMore] = useState(initialCards.length === pageSize);

  async function loadMore() {
    setIsLoading(true);
    try {
      const nextLimit = cards.length + pageSize;
      const next = await showcaseService.getPopularBuilds(nextLimit);
      setCards(next);
      setHasMore(next.length === nextLimit);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not load more builds.", "error");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {/* The Figma bento is for the first 5; the rest go below in a simple grid */}
      <ShowcaseGrid cards={cards.slice(0, pageSize)} layout="builds" />
      {cards.length > pageSize && <ShowcaseGrid cards={cards.slice(pageSize)} layout="builds" fillEmpty={false} />}

      <div className="flex flex-col items-center gap-2">
        {hasMore && (
          <button
            type="button"
            onClick={loadMore}
            disabled={isLoading}
            className="btn rounded-field border-none bg-base-200 px-5 text-sm font-semibold shadow-none hover:bg-base-300"
          >
            {isLoading && <span className="loading loading-spinner loading-xs" />}
            Load more builds
          </button>
        )}
        <p className="text-xs text-base-content/60">
          Showing {cards.length} {cards.length === 1 ? "build" : "builds"}
        </p>
      </div>
    </div>
  );
}
