import type { Metadata } from "next";
import { Suspense } from "react";
import SearchResultsPage from "@/features/discover/components/SearchResultsPage";

export const metadata: Metadata = { title: "Search | Speek" };
export const instant = false;

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="skeleton h-96 w-full rounded-xl" aria-label="Loading search" />
      }
    >
      <SearchResultsPage />
    </Suspense>
  );
}
