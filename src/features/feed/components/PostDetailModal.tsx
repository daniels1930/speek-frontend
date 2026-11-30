"use client";

import { Modal } from "@/components";
import type { Post } from "../types";
import { PostDetailContent } from "./PostDetailContent";

type PostDetailModalProps = {
  post: Post | null;
  postId?: string;
  isOpen: boolean;
  onClose: () => void;
  onLikeChange?: (postId: string, liked: boolean, count: number) => void;
  onCommentCountChange?: (postId: string, count: number) => void;
};

export default function PostDetailModal({
  post,
  postId = post?.id,
  isOpen,
  onClose,
  onLikeChange,
  onCommentCountChange,
}: PostDetailModalProps) {
  return (
    <Modal
      isOpen={isOpen && Boolean(postId)}
      onClose={onClose}
      title="Post detail"
    >
      {postId && (
        <PostDetailContent
          key={postId}
          postId={postId}
          post={post}
          onLikeChange={onLikeChange}
          onCommentCountChange={onCommentCountChange}
        />
      )}
    </Modal>
  );
}
