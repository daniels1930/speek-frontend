import type { PublicUser } from "@/shared/types/user";

/** Post as the moderation screens use it (from GET /post/feed or GET /post/:id) */
export type ModerationPost = {
  id: string;
  created_at: string;
  description: string | null;
  user: PublicUser;
  car: { brand: string; model: string; year: number | null } | null;
  group: { name: string } | null;
  media: { id: string; media_url: string; media_type: "photo" | "video" }[];
  /** Only in the feed list */
  likes_count?: number;
  comments_count?: number;
};

export type ModerationComment = {
  id: string;
  created_at: string;
  content: string;
  parent_comment_id: string | null;
  user: PublicUser;
  /** Post the comment belongs to (added by the service) */
  post: { id: string; description: string | null };
};
