import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components";
import PostsModeration from "@/features/admin/components/PostsModeration";

export const metadata: Metadata = { title: "Moderate posts | Speek" };

// PostsModeration reads ?post=ID with useSearchParams, so it goes inside <Suspense>
export default function ModeratePostsPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando…" />}>
      <PostsModeration />
    </Suspense>
  );
}
