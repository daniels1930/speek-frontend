import { api } from "@/shared/lib/api";
import type { PaginatedResponse } from "@/shared/types/pagination";
import type { Post } from "../types";

export const postService = {
  getFeed(page: number, limit: number): Promise<PaginatedResponse<Post>> {
    return api.get<PaginatedResponse<Post>>(`/post/feed?page=${page}&limit=${limit}`);
  },
};
