import { Heart } from "lucide-react";
import { Avatar, UserProfileLink } from "@/components";
import { shortAgo } from "@/shared/lib/time";
import type { Answer } from "../types";

interface AnswerItemProps {
  answer: Answer;
  /** Respuesta a otra respuesta: avatar más pequeño */
  isReply?: boolean;
  liked: boolean;
  onLike: () => void;
  onReply: () => void;
  /** Solo en las respuestas propias */
  onDelete?: () => void;
  /** Respuestas principales con respuestas debajo: mostrar / ocultar */
  repliesToggle?: { count: number; open: boolean; onToggle: () => void };
}

const ACTION =
  "flex h-9 items-center rounded-selector px-2 text-sm leading-5 font-semibold tracking-[0.14px] text-base-content/70 transition-colors hover:bg-base-content/10 hover:text-base-content";

// Figma: Comment (Root / Reply). La del dueño lleva el badge OWNER y la burbuja teñida
export default function AnswerItem({
  answer,
  isReply,
  liked,
  onLike,
  onReply,
  onDelete,
  repliesToggle,
}: AnswerItemProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex shrink-0 self-start">
        <Avatar
          name={answer.user.name}
          src={answer.user.picture}
          size={isReply ? "sm" : "md"}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div
          className={`flex flex-col gap-1 rounded-box border border-white/16 px-4 py-3 ${
            answer.is_owner
              ? "bg-[color-mix(in_oklab,var(--color-primary)_9%,var(--color-base-200))]"
              : "glow bg-base-200"
          }`}
        >
          <p className="flex flex-wrap items-center gap-2">
            <UserProfileLink
              userId={answer.user.id}
              className="text-sm leading-5 font-semibold tracking-[0.14px] hover:underline"
            >
              {answer.user.name}
            </UserProfileLink>
            {answer.is_owner && (
              <span className="flex h-6 items-center rounded-selector border border-base-300 bg-neutral px-2 text-xs leading-4 font-semibold tracking-[0.96px] text-neutral-content uppercase">
                Owner
              </span>
            )}
            <time
              dateTime={answer.created_at}
              className="text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70"
            >
              {shortAgo(answer.created_at)}
            </time>
          </p>
          <p className="text-sm leading-5 break-words whitespace-pre-line">
            {answer.answer_text}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onLike}
            aria-pressed={liked}
            aria-label={liked ? "Remove like" : "Like answer"}
            className={`flex h-9 items-center gap-1 rounded-selector px-2 text-sm leading-5 transition-colors hover:bg-base-content/10 ${
              liked ? "text-primary" : "text-base-content/70"
            }`}
          >
            <Heart
              size={20}
              strokeWidth={1.75}
              aria-hidden
              className={`transition-transform duration-300 ${liked ? "scale-110 fill-primary" : ""}`}
            />
            {answer.likes_count}
          </button>
          <button type="button" onClick={onReply} className={ACTION}>
            Reply
          </button>
          {repliesToggle && (
            <button
              type="button"
              onClick={repliesToggle.onToggle}
              aria-expanded={repliesToggle.open}
              className={ACTION}
            >
              {repliesToggle.open
                ? "Hide replies"
                : `See ${repliesToggle.count} ${repliesToggle.count === 1 ? "reply" : "replies"}`}
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className={`${ACTION} hover:text-error`}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
