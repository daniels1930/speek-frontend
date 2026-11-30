import { PostDetailModalRoute } from "@/features/feed";

export default async function InterceptedPostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PostDetailModalRoute postId={id} />;
}
