import type { Metadata } from "next";
import { PostDetailPageView } from "@/features/feed";

export const metadata: Metadata = { title: "Post detail | Speek" };

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PostDetailPageView postId={id} />;
}
