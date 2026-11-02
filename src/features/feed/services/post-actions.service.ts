import { api } from "@/shared/lib/api";
import type { Post } from "../types";

export type PostDetail = Omit<
  Post,
  "likes_count" | "comments_count" | "liked_by_me"
>;

export type ToggleLikeResponse = {
  liked: boolean;
  count: number;
};

export const postActionsService = {
  getPost(postId: string): Promise<PostDetail> {
    return api.get<PostDetail>(`/post/${encodeURIComponent(postId)}`);
  },

  toggleLike(postId: string): Promise<ToggleLikeResponse> {
    return api.post<ToggleLikeResponse>("/likes/toggle", {
      post_id: postId,
    });
  },
};