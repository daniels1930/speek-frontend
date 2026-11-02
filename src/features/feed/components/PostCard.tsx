import type { ReactNode } from "react";
import { Heart, MessageCircle } from "lucide-react";
import Avatar from "@/components/avatar";
import { Card } from "@/components/Card";
import  ListItem from "@/components/listItem";
import type { Post } from "../types";

interface PostCardProps {
  post: Post;
  onOpen?: (post: Post) => void;
  footer?: ReactNode;
}

function timeAgo(isoDate: string) {
  const minutes = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (minutes < 60) return `${Math.max(minutes, 1)}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function PostCard({ post, onOpen, footer }: PostCardProps) {
  const photo = post.media.find((m) => m.media_type === "photo");

  return (
    <Card>
      <div
        onClick={() => onOpen?.(post)}
        className={onOpen ? "cursor-pointer" : ""}
      >

      <ListItem
        className="px-4 pt-4"
        leading={<Avatar name={post.user.name} />}
        title={post.user.name}
        subtitle={`@${post.user.username} · ${timeAgo(post.created_at)}`}
      />

        {post.description && (
          <p className="px-4 py-4 text-sm leading-relaxed">{post.description}</p>
        )}

        {photo && (
          <img src={photo.media_url} alt="" className="h-44 w-full object-cover" />
        )}
      </div>

      <div className="flex items-center justify-between px-4 py-3 text-sm">
        <div className="flex items-center gap-4">
          {footer ?? (
            <span className="flex items-center gap-1.5">
              <Heart className="size-4" /> {post.likes_count}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <MessageCircle className="size-4" /> {post.comments_count}
          </span>
        </div>
        {post.group && (
          <span className="text-xs opacity-60">{post.group.name}</span>
        )}
      </div>
    </Card>
  );
}