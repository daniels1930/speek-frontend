import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components";
import FollowList from "@/features/profile/components/FollowList";

export const metadata: Metadata = { title: "Followers | Speek" };

// FollowList uses useSearchParams in an [id] route, so it must be inside <Suspense> (or the build fails)
export default function FollowersPage({ params }: PageProps<"/users/[id]/followers">) {
  return (
    <Suspense fallback={<LoadingState label="Loading…" />}>
      <FollowersContent params={params} />
    </Suspense>
  );
}

async function FollowersContent({ params }: Pick<PageProps<"/users/[id]/followers">, "params">) {
  const { id } = await params;
  return <FollowList userId={id} />;
}
