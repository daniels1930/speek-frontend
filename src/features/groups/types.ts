import type { PostMedia } from "@/features/feed/types";
import type { PublicUser } from "@/shared/types/user";

export type Group = {
  id: string;
  created_at: string;
  name: string;
  description: string | null;
  creator_id: string;
  creator?: PublicUser | null;
  photo: string | null;
  related_brand: string | null;
};

export type GroupMember = {
  id: string;
  group_id: string;
  user_id: string;
  joined_at: string;
  user: PublicUser;
  group?: Pick<Group, "id" | "name">;
};

export type GroupPost = {
  id: string;
  created_at: string;
  description: string | null;
  user: PublicUser;
  media: PostMedia[];
};

export type CreateGroupPayload = {
  name: string;
  description: string;
  related_brand?: string;
};
