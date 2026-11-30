import { api } from "@/shared/lib/api";
import type { PublicUser } from "@/shared/types/user";
import type { Post } from "../types";

export type PostDetail = Omit<
  Post,
  "likes_count" | "comments_count" | "liked_by_me"
>;

export type ToggleLikeResponse = {
  liked: boolean;
  count: number;
};

export type PostComment = {
  id: string;
  created_at: string;
  post_id: string;
  user_id: string;
  parent_comment_id: string | null;
  content: string;
  user: PublicUser;
  replies?: PostComment[];
};

export const postActionsService = {
  getPost(postId: string): Promise<PostDetail> {
    return api.get<PostDetail>(`/post/${encodeURIComponent(postId)}`);
  },

  getComments(postId: string): Promise<PostComment[]> {
    return api.get<PostComment[]>(
      `/comments/post/${encodeURIComponent(postId)}`,
    );
  },

  createComment(
    postId: string,
    content: string,
    parentCommentId?: string,
  ): Promise<PostComment> {
    return api.post<PostComment>("/comments", {
      post_id: postId,
      content,
      ...(parentCommentId ? { parent_comment_id: parentCommentId } : {}),
    });
  },

  toggleLike(postId: string): Promise<ToggleLikeResponse> {
    return api.post<ToggleLikeResponse>("/likes/toggle", {
      post_id: postId,
    });
  },
};