import { api } from "@/shared/lib/api";
import type { PaginatedResponse } from "@/shared/types/pagination";
import type { Post } from "../types";

export const postService = {
  getFeed(page: number, limit: number): Promise<PaginatedResponse<Post>> {
    return api.get<PaginatedResponse<Post>>(`/post/feed?page=${page}&limit=${limit}`);
  },

  createPost(payload: { description?: string; car_id?: string }): Promise<Post> {
    return api.post<Post>("/post", payload);
  },

  addPhoto(postId: string, mediaUrl: string): Promise<Post["media"][number]> {
    return api.post<Post["media"][number]>("/post-media", {
      post_id: postId,
      media_url: mediaUrl,
      media_type: "photo",
    });
  },
};
