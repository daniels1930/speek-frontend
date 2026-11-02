"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components";
import type { Post } from "../types";
import LikeButton from "./LikeButton";
import PostPhoto from "./PostPhoto";
import {
  postActionsService,
  type PostDetail,
} from "../services/post-actions.service";

type PostDetailModalProps = {
  post: Post | null;
  isOpen: boolean;
  onClose: () => void;
  onLikeChange?: (postId: string, liked: boolean, count: number) => void;
};

export default function PostDetailModal({
  post,
  isOpen,
  onClose,
  onLikeChange,
}: PostDetailModalProps) {
  const postId = post?.id;
  const [detailResult, setDetailResult] = useState<{
    id: string;
    detail: PostDetail;
  } | null>(null);
  const [errorResult, setErrorResult] = useState<{
    id: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen || !postId) return;

    let isCurrent = true;

    postActionsService
      .getPost(postId)
      .then((detail) => {
        if (isCurrent) setDetailResult({ id: postId, detail });
      })
      .catch((requestError) => {
        if (isCurrent) {
          setErrorResult({
            id: postId,
            message:
              requestError instanceof Error
                ? requestError.message
                : "Could not load the post.",
          });
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [isOpen, postId]);

  const detail =
    detailResult && detailResult.id === postId ? detailResult.detail : null;
  const error =
    errorResult && errorResult.id === postId ? errorResult.message : "";
  const isLoading = isOpen && Boolean(post) && !detail && !error;
  const content = detail ?? post;

  return (
    <Modal
      isOpen={isOpen && Boolean(post)}
      onClose={onClose}
      title="Post detail"
    >
      {isLoading && (
        <p className="py-8 text-center" aria-live="polite">
          Loading post...
        </p>
      )}

      {error && (
        <p role="alert" className="alert alert-error mb-4">
          {error}
        </p>
      )}

      {content && post && (
        <article className="space-y-4">
          <header>
            <p className="font-semibold">{content.user.name}</p>
            <p className="text-sm text-base-content/70">
              @{content.user.username}
            </p>
          </header>

          {content.description && (
            <p className="whitespace-pre-wrap">{content.description}</p>
          )}

          {content.media.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {content.media.map((media) =>
                media.media_type === "video" ? (
                  <video
                    key={media.id}
                    src={media.media_url}
                    controls
                    preload="metadata"
                    className="max-h-96 w-full rounded-box object-cover"
                  />
                ) : (
                  <div key={media.id} className="overflow-hidden rounded-box">
                    <PostPhoto src={media.media_url} />
                  </div>
                ),
              )}
            </div>
          )}

          {content.car && (
            <p className="text-sm text-base-content/70">
              {content.car.name ?? `${content.car.brand} ${content.car.model}`}
            </p>
          )}

          <footer className="flex gap-4 border-t border-base-300 pt-3 text-sm">
            {/* key: si el like cambió en la tarjeta, vuelve a tomar el valor actual */}
            <LikeButton
              key={`${post.id}-${post.liked_by_me}-${post.likes_count}`}
              postId={post.id}
              liked={post.liked_by_me}
              count={post.likes_count}
              onChange={(liked, count) => onLikeChange?.(post.id, liked, count)}
            />
            <span>{post.comments_count} comments</span>
          </footer>
        </article>
      )}
    </Modal>
  );
}