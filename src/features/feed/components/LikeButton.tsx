"use client";

import { useState } from "react";
import { postActionsService } from "../services/post-actions.service";

type LikeButtonProps = {
  postId: string;
  liked: boolean;
  count: number;
  /** Avisa el resultado del backend para actualizar la publicación */
  onChange?: (liked: boolean, count: number) => void;
};

export default function LikeButton({
  postId,
  liked,
  count,
  onChange,
}: LikeButtonProps) {
  const [isLiked, setIsLiked] = useState(liked);
  const [likeCount, setLikeCount] = useState(count);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    if (isPending) return;

    const previousState = { liked: isLiked, count: likeCount };
    const nextLiked = !isLiked;

    setIsLiked(nextLiked);
    setLikeCount((current) => current + (nextLiked ? 1 : -1));
    setIsPending(true);
    setError("");

    try {
      const response = await postActionsService.toggleLike(postId);
      setIsLiked(response.liked);
      setLikeCount(response.count);
      onChange?.(response.liked, response.count);
    } catch (requestError) {
      setIsLiked(previousState.liked);
      setLikeCount(previousState.count);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update the like.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-pressed={isLiked}
        aria-label={isLiked ? "Unlike post" : "Like post"}
        className="inline-flex items-center gap-1.5 disabled:opacity-60"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={`size-5 ${isLiked ? "text-primary" : "text-base-content"}`}
          fill={isLiked ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
        <span>{likeCount}</span>
      </button>
      {error && (
        <span role="alert" className="mt-1 text-xs text-error">
          {error}
        </span>
      )}
    </span>
  );
}