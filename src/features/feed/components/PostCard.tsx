import type { ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import type { Post } from "../types";

type PostCardProps = {
  post: Post;
  onOpen?: (post: Post) => void;
  footer?: ReactNode;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function timeAgo(isoDate: string) {
  const minutes = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (minutes < 60) return `${Math.max(minutes, 1)}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function PostCard({ post, onOpen, footer }: PostCardProps) {
  const photo = post.media.find((m) => m.media_type === "photo");

  return (
    <article className="overflow-hidden rounded-xl border border-base-300 bg-base-200">
      <div
        onClick={() => onOpen?.(post)}
        className={onOpen ? "cursor-pointer" : ""}
      >
        <header className="flex items-center gap-3 px-4 pt-4">
          <div className="flex size-10 items-center justify-center rounded-full bg-base-300 text-xs font-semibold">
            {getInitials(post.user.name)}
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold">{post.user.name}</p>
            <p className="text-xs opacity-60">
              @{post.user.username} · {timeAgo(post.created_at)}
            </p>
          </div>
        </header>

        {post.description && (
          <p className="px-4 py-4 text-sm leading-relaxed">{post.description}</p>
        )}

        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo.media_url}
            alt=""
            className="h-44 w-full object-cover"
          />
        )}
      </div>

      <footer className="flex items-center justify-between px-4 py-3 text-sm">
        <div className="flex items-center gap-4">
          {footer}
          <span className="flex items-center gap-1.5">
            <MessageCircle className="size-4" /> {post.comments_count}
          </span>
        </div>
        {post.group && (
          <span className="text-xs opacity-60">{post.group.name}</span>
        )}
      </footer>
    </article>
  );
}