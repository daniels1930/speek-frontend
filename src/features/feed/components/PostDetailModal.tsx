"use client";

import { useEffect, useState } from "react";
import { Avatar, Button, InputText, Modal } from "@/components";
import type { Post } from "../types";
import LikeButton from "./LikeButton";
import PhotoCarousel from "./PhotoCarousel";
import {
  postActionsService,
  type PostComment,
  type PostDetail,
} from "../services/post-actions.service";

type PostDetailModalProps = {
  post: Post | null;
  isOpen: boolean;
  onClose: () => void;
  onLikeChange?: (postId: string, liked: boolean, count: number) => void;
  onCommentCountChange?: (postId: string, count: number) => void;
};

export default function PostDetailModal({
  post,
  isOpen,
  onClose,
  onLikeChange,
  onCommentCountChange,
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
  const [commentsResult, setCommentsResult] = useState<{
    id: string;
    comments: PostComment[];
  } | null>(null);
  const [commentsErrorResult, setCommentsErrorResult] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const [commentDraft, setCommentDraft] = useState<{
    id: string;
    value: string;
  } | null>(null);
  const [commentSubmitError, setCommentSubmitError] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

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

  useEffect(() => {
    if (!isOpen || !postId) return;

    let isCurrent = true;

    postActionsService
      .getComments(postId)
      .then((comments) => {
        if (!isCurrent) return;
        setCommentsResult((current) => {
          if (current?.id !== postId) return { id: postId, comments };

          const commentIds = new Set(comments.map((comment) => comment.id));
          return {
            id: postId,
            comments: [
              ...comments,
              ...current.comments.filter(
                (comment) => !commentIds.has(comment.id),
              ),
            ],
          };
        });
        setCommentsErrorResult(null);
      })
      .catch((requestError) => {
        if (isCurrent) {
          setCommentsErrorResult({
            id: postId,
            message:
              requestError instanceof Error
                ? requestError.message
                : "Could not load comments.",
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
  const detailPhotos =
    content?.media.filter((media) => media.media_type === "photo") ?? [];
  const comments =
    commentsResult && commentsResult.id === postId
      ? commentsResult.comments
      : [];
  const commentsError =
    commentsErrorResult && commentsErrorResult.id === postId
      ? commentsErrorResult.message
      : "";
  const commentError =
    commentSubmitError && commentSubmitError.id === postId
      ? commentSubmitError.message
      : "";
  const commentContent =
    commentDraft && commentDraft.id === postId ? commentDraft.value : "";
  const isLoadingComments =
    isOpen &&
    Boolean(postId) &&
    commentsResult?.id !== postId &&
    !commentsError;

  async function handleCommentSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedContent = commentContent.trim();
    if (!post || !trimmedContent || isSubmittingComment) return;

    setIsSubmittingComment(true);
    setCommentSubmitError(null);

    try {
      const createdComment = await postActionsService.createComment(
        post.id,
        trimmedContent,
      );
      setCommentsResult((current) => ({
        id: post.id,
        comments:
          current?.id === post.id
            ? [...current.comments, createdComment]
            : [createdComment],
      }));
      setCommentDraft({ id: post.id, value: "" });
      setCommentSubmitError(null);
      setCommentsErrorResult(null);
      onCommentCountChange?.(post.id, post.comments_count + 1);
    } catch (requestError) {
      setCommentSubmitError({
        id: post.id,
        message:
          requestError instanceof Error
            ? requestError.message
            : "Could not send your comment.",
      });
    } finally {
      setIsSubmittingComment(false);
    }
  }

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

          {detailPhotos.length > 0 && (
            <div className="overflow-hidden rounded-box">
              <PhotoCarousel photos={detailPhotos} />
            </div>
          )}

          {content.media
            .filter((media) => media.media_type === "video")
            .map((media) => (
              <video
                key={media.id}
                src={media.media_url}
                controls
                preload="metadata"
                className="max-h-96 w-full rounded-box object-cover"
              />
            ))}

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
            <span>{post.comments_count} {post.comments_count === 1 ? "comment" : "comments"}</span>
          </footer>

          <section className="space-y-4 border-t border-base-300 pt-4">
            <h2 className="font-display text-xl font-semibold uppercase">
              Comments
            </h2>

            <form
              onSubmit={handleCommentSubmit}
              className="flex items-end gap-3"
            >
              <InputText
                label="Add a comment"
                name="comment"
                placeholder="Write a comment..."
                value={commentContent}
                maxLength={300}
                disabled={isSubmittingComment}
                onChange={(event) => {
                  setCommentDraft({ id: post.id, value: event.target.value });
                  setCommentSubmitError(null);
                }}
              />
              <Button
                type="submit"
                isLoading={isSubmittingComment}
                disabled={!commentContent.trim() || isSubmittingComment}
              >
                Comment
              </Button>
            </form>

            <p className="text-right text-xs text-base-content/60">
              {commentContent.length}/300
            </p>

            {commentError && (
              <p role="alert" className="alert alert-error text-sm">
                {commentError}
              </p>
            )}

            {isLoadingComments && (
              <p className="py-4 text-center text-sm" aria-live="polite">
                Loading comments...
              </p>
            )}

            {commentsError && (
              <p role="alert" className="alert alert-error text-sm">
                {commentsError}
              </p>
            )}

            {!isLoadingComments && !commentsError && comments.length === 0 && (
              <p className="py-4 text-center text-sm text-base-content/60">
                No comments yet.
              </p>
            )}

            <ul className="space-y-4">
              {comments.flatMap((comment) => [comment, ...(comment.replies ?? [])]).map((comment) => (
                <li key={comment.id} className="flex items-start gap-3">
                  <Avatar
                    name={comment.user.name}
                    src={comment.user.picture}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold">{comment.user.name}</p>
                    <p className="text-sm text-base-content/70">
                      @{comment.user.username}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm">
                      {comment.content}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </article>
      )}
    </Modal>
  );
}