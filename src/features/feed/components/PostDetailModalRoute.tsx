"use client";

import { useRouter } from "next/navigation";
import PostDetailModal from "./PostDetailModal";
import { usePostDetailContext } from "./PostDetailContext";

export function PostDetailModalRoute({ postId }: { postId: string }) {
  const router = useRouter();
  const {
    selectedPost,
    updatePostLike,
    updatePostCommentCount,
  } = usePostDetailContext();
  const post = selectedPost?.id === postId ? selectedPost : null;

  return (
    <PostDetailModal
      post={post}
      postId={postId}
      isOpen
      onClose={() => router.back()}
      onLikeChange={updatePostLike}
      onCommentCountChange={updatePostCommentCount}
    />
  );
}
