"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PostDetailContent } from "./PostDetailContent";

export function PostDetailPageView({ postId }: { postId: string }) {
  return (
    <div className="space-y-8">
      <Link
        href="/feed"
        className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to feed
      </Link>
      <h1 className="font-display text-3xl font-semibold uppercase">
        Post detail
      </h1>
      <PostDetailContent postId={postId} post={null} />
    </div>
  );
}
