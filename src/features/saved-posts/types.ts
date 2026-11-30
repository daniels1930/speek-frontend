import type { PostMedia } from "@/features/feed/types";

export type SavedPostRecord = {
  id: string;
  created_at: string;
  user_id: string;
  post_id: string;
  post: {
    id: string;
    created_at: string;
    description: string | null;
    user: {
      id: string;
      username: string;
      picture: string | null;
    };
    media: PostMedia[];
  };
};
