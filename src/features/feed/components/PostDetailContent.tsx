"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MessageCircle, Send } from "lucide-react";
import { Alert, Avatar, Button, Card, UserProfileLink } from "@/components";
import { useSessionStore } from "@/shared/store/session.store";
import type { Post } from "../types";
import LikeButton from "./LikeButton";
import {
  postActionsService,
  type PostComment,
  type PostDetail,
} from "../services/post-actions.service";
import PostPhoto from "./PostPhoto";

type PostDetailContentProps = {
  postId: string;
  post: Post | null;
  onLikeChange?: (postId: string, liked: boolean, count: number) => void;
  onCommentCountChange?: (postId: string, count: number) => void;
};

function countComments(comments: PostComment[]) {
  return comments.reduce(
    (total, comment) => total + 1 + (comment.replies?.length ?? 0),
    0,
  );
}

function mergeComments(
  loaded: PostComment[],
  current: PostComment[],
): PostComment[] {
  const currentById = new Map(current.map((comment) => [comment.id, comment]));
  const loadedIds = new Set(loaded.map((comment) => comment.id));
  const merged = loaded.map((comment) => {
    const existing = currentById.get(comment.id);
    if (!existing) return comment;

    const replyIds = new Set((comment.replies ?? []).map((reply) => reply.id));
    return {
      ...comment,
      replies: [
        ...(comment.replies ?? []),
        ...(existing.replies ?? []).filter((reply) => !replyIds.has(reply.id)),
      ],
    };
  });

  return [
    ...merged,
    ...current.filter((comment) => !loadedIds.has(comment.id)),
  ];
}

function timeAgo(value: string) {
  const date = Date.parse(value);
  if (!Number.isFinite(date)) return "";

  const minutes = Math.max(1, Math.floor((Date.now() - date) / 60_000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function PostDetailContent({
  postId,
  post,
  onLikeChange,
  onCommentCountChange,
}: PostDetailContentProps) {
  const currentUser = useSessionStore((state) => state.user);
  const [detailResult, setDetailResult] = useState<{
    id: string;
    detail: PostDetail;
  } | null>(null);
  const [detailError, setDetailError] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const [commentsResult, setCommentsResult] = useState<{
    id: string;
    comments: PostComment[];
  } | null>(null);
  const [commentsError, setCommentsError] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const [commentDraft, setCommentDraft] = useState<{
    id: string;
    value: string;
  } | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyTarget, setReplyTarget] = useState<{
    postId: string;
    commentId: string;
  } | null>(null);
  const [commentSubmitError, setCommentSubmitError] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const [replySubmitError, setReplySubmitError] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [submittingReplyKey, setSubmittingReplyKey] = useState<string | null>(
    null,
  );

  useEffect(() => {
    let isCurrent = true;

    postActionsService
      .getPost(postId)
      .then((detail) => {
        if (isCurrent) setDetailResult({ id: postId, detail });
      })
      .catch((requestError) => {
        if (isCurrent) {
          setDetailError({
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
  }, [postId]);

  useEffect(() => {
    let isCurrent = true;

    postActionsService
      .getComments(postId)
      .then((loadedComments) => {
        if (!isCurrent) return;
        setCommentsResult((current) => ({
          id: postId,
          comments:
            current?.id === postId
              ? mergeComments(loadedComments, current.comments)
              : loadedComments,
        }));
        setCommentsError(null);
      })
      .catch((requestError) => {
        if (isCurrent) {
          setCommentsError({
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
  }, [postId]);

  const detail =
    detailResult?.id === postId ? detailResult.detail : null;
  const detailErrorMessage =
    detailError?.id === postId ? detailError.message : "";
  const content = detail ?? post;
  const comments =
    commentsResult?.id === postId ? commentsResult.comments : [];
  const commentsErrorMessage =
    commentsError?.id === postId ? commentsError.message : "";
  const isLoadingComments =
    commentsResult?.id !== postId && !commentsErrorMessage;
  const commentContent =
    commentDraft?.id === postId ? commentDraft.value : "";
  const commentError =
    commentSubmitError?.id === postId ? commentSubmitError.message : "";
  const commentCount = post?.comments_count ?? countComments(comments);
  const media = content?.media ?? [];
  const photos = media
    .filter((item) => item.media_type === "photo")
    .slice()
    .sort((a, b) => Number(a.id) - Number(b.id));
  const isLoadingPost = !content && !detailErrorMessage;

  // Solo limpia el borrador cuando el servidor confirma la publicación.
  async function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedContent = commentContent.trim();
    if (!trimmedContent || isSubmittingComment) return;

    setIsSubmittingComment(true);
    setCommentSubmitError(null);

    try {
      const createdComment = await postActionsService.createComment(
        postId,
        trimmedContent,
      );
      setCommentsResult((current) => ({
        id: postId,
        comments:
          current?.id === postId
            ? [...current.comments, createdComment]
            : [createdComment],
      }));
      setCommentDraft({ id: postId, value: "" });
      onCommentCountChange?.(postId, commentCount + 1);
    } catch (requestError) {
      setCommentSubmitError({
        id: postId,
        message:
          requestError instanceof Error
            ? requestError.message
            : "Could not send your comment.",
      });
    } finally {
      setIsSubmittingComment(false);
    }
  }

  async function handleReplySubmit(
    event: FormEvent<HTMLFormElement>,
    parentCommentId: string,
  ) {
    event.preventDefault();
    const key = `${postId}:${parentCommentId}`;
    const trimmedContent = (replyDrafts[key] ?? "").trim();
    if (!trimmedContent || submittingReplyKey) return;

    setSubmittingReplyKey(key);
    setReplySubmitError(null);

    try {
      const createdReply = await postActionsService.createComment(
        postId,
        trimmedContent,
        parentCommentId,
      );
      setCommentsResult((current) => ({
        id: postId,
        comments: (current?.id === postId ? current.comments : []).map(
          (comment) =>
            comment.id === parentCommentId
              ? {
                  ...comment,
                  replies: [...(comment.replies ?? []), createdReply],
                }
              : comment,
        ),
      }));
      setReplyDrafts((current) => ({ ...current, [key]: "" }));
      setReplyTarget(null);
      onCommentCountChange?.(postId, commentCount + 1);
    } catch (requestError) {
      setReplySubmitError({
        key,
        message:
          requestError instanceof Error
            ? requestError.message
            : "Could not send your reply.",
      });
    } finally {
      setSubmittingReplyKey(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      {isLoadingPost && (
        <p className="py-12 text-center" aria-live="polite">
          Loading post...
        </p>
      )}

      {detailErrorMessage && (
        <Alert type="error">{detailErrorMessage}</Alert>
      )}

      {content && (
        <article className="space-y-8">
          <Card>
            <header className="flex items-center gap-3 p-5">
              <Avatar
                name={content.user.name}
                src={content.user.picture}
                size="md"
              />
              <div className="min-w-0">
                <UserProfileLink
                  userId={content.user.id}
                  className="font-semibold hover:underline"
                >
                  {content.user.name}
                </UserProfileLink>
                <p className="text-sm text-base-content/70">
                  @{content.user.username}
                  {timeAgo(content.created_at) && ` · ${timeAgo(content.created_at)}`}
                  {content.group?.name && ` · ${content.group.name}`}
                </p>
              </div>
            </header>

            {content.description && (
              <p className="px-5 pb-5 text-base leading-6">
                {content.description}
              </p>
            )}

            {photos.length > 0 && (
              <div
                className={`grid gap-1 ${
                  photos.length > 1 ? "grid-cols-2" : "grid-cols-1"
                }`}
              >
                {photos.map((photo) => (
                  <PostPhoto
                    key={photo.id}
                    src={photo.media_url}
                    vehicleType={content.car?.type}
                    className="aspect-square"
                  />
                ))}
              </div>
            )}

            {media
              .filter((item) => item.media_type === "video")
              .map((item) => (
                <video
                  key={item.id}
                  src={item.media_url}
                  controls
                  preload="metadata"
                  className="max-h-[36rem] w-full object-cover"
                />
              ))}

            {content.car && (
              <div className="flex items-center gap-2 border-b border-base-300 px-5 py-3">
                <span className="rounded-selector bg-base-content/18 px-2 py-1 text-xs font-semibold uppercase">
                  {content.car.type === "moto" ? "Motorcycle" : "Car"}
                </span>
                <p className="min-w-0 flex-1 truncate text-sm font-semibold">
                  {content.car.name ??
                    `${content.car.brand} ${content.car.model}`}
                </p>
                {content.car.user_id === content.user.id && (
                  <span className="rounded-selector border border-base-300 px-2 py-1 text-xs font-semibold uppercase">
                    Owner
                  </span>
                )}
              </div>
            )}

            <footer className="flex items-center gap-3 border-t border-base-300 p-3 text-sm">
              {post && (
                <LikeButton
                  key={`${post.id}-${post.liked_by_me}-${post.likes_count}`}
                  postId={post.id}
                  liked={post.liked_by_me}
                  count={post.likes_count}
                  onChange={(liked, count) =>
                    onLikeChange?.(postId, liked, count)
                  }
                />
              )}
              <span className="flex items-center gap-1 text-base-content/70">
                <MessageCircle className="size-5" aria-hidden="true" />
                {commentCount}
              </span>
              <span className="text-base-content/70">
                {commentCount === 1 ? "comment" : "comments"}
              </span>
            </footer>
          </Card>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold uppercase">
              Comments
            </h2>

            <Card className="p-5">
              <form onSubmit={handleCommentSubmit} className="flex gap-3">
                <Avatar
                  name={currentUser?.name ?? "You"}
                  src={currentUser?.picture}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={`comment-${postId}`}
                    className="mb-2 block text-xs font-semibold tracking-wider uppercase"
                  >
                    Add a comment
                  </label>
                  <textarea
                    id={`comment-${postId}`}
                    name="comment"
                    value={commentContent}
                    maxLength={300}
                    disabled={isSubmittingComment}
                    placeholder="Ask a question or add something useful..."
                    onChange={(event) => {
                      setCommentDraft({
                        id: postId,
                        value: event.target.value,
                      });
                      setCommentSubmitError(null);
                    }}
                    className="textarea min-h-30 w-full resize-y rounded-field border border-base-300 bg-base-100 px-4 py-3 text-base shadow-none focus:border-primary focus:outline-none"
                  />
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="text-xs text-base-content/60">
                      {commentContent.length}/300
                    </span>
                    <Button
                      type="submit"
                      size="sm"
                      isLoading={isSubmittingComment}
                      disabled={!commentContent.trim() || isSubmittingComment}
                    >
                      <Send className="size-4" aria-hidden="true" />
                      Send
                    </Button>
                  </div>
                  {commentError && (
                    <p role="alert" className="alert alert-error mt-3 text-sm">
                      {commentError}
                    </p>
                  )}
                </div>
              </form>
            </Card>

            {isLoadingComments && (
              <p className="py-6 text-center text-sm" aria-live="polite">
                Loading comments...
              </p>
            )}

            {commentsErrorMessage && (
              <Alert type="error">{commentsErrorMessage}</Alert>
            )}

            {!isLoadingComments &&
              !commentsErrorMessage &&
              comments.length === 0 && (
                <p className="rounded-box border border-base-300 bg-base-200 py-10 text-center text-sm text-base-content/70">
                  No comments yet. Be the first to comment.
                </p>
              )}

            {comments.length > 0 && (
              <ul className="divide-y divide-base-300 overflow-hidden rounded-box border border-base-300 bg-base-200">
                {comments.map((comment) => {
                  const replyKey = `${postId}:${comment.id}`;
                  const isReplying =
                    replyTarget?.postId === postId &&
                    replyTarget.commentId === comment.id;
                  const replyContent = replyDrafts[replyKey] ?? "";
                  const replyError =
                    replySubmitError?.key === replyKey
                      ? replySubmitError.message
                      : "";

                  return (
                    <li key={comment.id} className="p-4 sm:p-5">
                      <div className="flex items-start gap-3">
                        <Avatar
                          name={comment.user.name}
                          src={comment.user.picture}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold">
                            <UserProfileLink
                              userId={comment.user.id}
                              className="hover:underline"
                            >
                              {comment.user.name}
                            </UserProfileLink>
                            <span className="ml-2 font-normal text-base-content/60">
                              @{comment.user.username}
                              {timeAgo(comment.created_at) &&
                                ` · ${timeAgo(comment.created_at)}`}
                            </span>
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6">
                            {comment.content}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTarget(
                                isReplying
                                  ? null
                                  : { postId, commentId: comment.id },
                              );
                              setReplySubmitError(null);
                            }}
                            className="mt-2 rounded-sm px-2 py-1 text-sm font-semibold text-base-content/70 hover:bg-base-content/10 hover:text-base-content"
                          >
                            {isReplying ? "Cancel" : "Reply"}
                          </button>

                          {isReplying && (
                            <form
                              onSubmit={(event) =>
                                handleReplySubmit(event, comment.id)
                              }
                              className="mt-3 space-y-2"
                            >
                              <textarea
                                aria-label={`Reply to ${comment.user.name}`}
                                value={replyContent}
                                maxLength={300}
                                disabled={submittingReplyKey === replyKey}
                                placeholder={`Reply to @${comment.user.username}...`}
                                onChange={(event) => {
                                  setReplyDrafts((current) => ({
                                    ...current,
                                    [replyKey]: event.target.value,
                                  }));
                                  setReplySubmitError(null);
                                }}
                                className="textarea min-h-20 w-full resize-y rounded-field border border-base-300 bg-base-100 px-4 py-3 text-sm shadow-none focus:border-primary focus:outline-none"
                              />
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-xs text-base-content/60">
                                  {replyContent.length}/300
                                </span>
                                <Button
                                  type="submit"
                                  size="sm"
                                  isLoading={submittingReplyKey === replyKey}
                                  disabled={
                                    !replyContent.trim() ||
                                    submittingReplyKey !== null
                                  }
                                >
                                  <Send
                                    className="size-4"
                                    aria-hidden="true"
                                  />
                                  Reply
                                </Button>
                              </div>
                              {replyError && (
                                <p
                                  role="alert"
                                  className="alert alert-error text-sm"
                                >
                                  {replyError}
                                </p>
                              )}
                            </form>
                          )}

                          {(comment.replies?.length ?? 0) > 0 && (
                            <ul className="mt-4 space-y-4 border-l border-base-300 pl-4 sm:pl-5">
                              {comment.replies?.map((reply) => (
                                <li
                                  key={reply.id}
                                  className="flex items-start gap-3"
                                >
                                  <Avatar
                                    name={reply.user.name}
                                    src={reply.user.picture}
                                    size="sm"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold">
                                      <UserProfileLink
                                        userId={reply.user.id}
                                        className="hover:underline"
                                      >
                                        {reply.user.name}
                                      </UserProfileLink>
                                      <span className="ml-2 font-normal text-base-content/60">
                                        @{reply.user.username}
                                        {timeAgo(reply.created_at) &&
                                          ` · ${timeAgo(reply.created_at)}`}
                                      </span>
                                    </p>
                                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6">
                                      {reply.content}
                                    </p>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </article>
      )}
    </div>
  );
}
