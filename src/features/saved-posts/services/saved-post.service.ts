import { api } from "@/shared/lib/api";
import type { SavedPostRecord } from "../types";

export const savedPostService = {
  getMine(): Promise<SavedPostRecord[]> {
    return api.get<SavedPostRecord[]>("/saved-post/me");
  },

  remove(postId: string): Promise<{ saved: boolean }> {
    return api.delete<{ saved: boolean }>(
      `/saved-post/${encodeURIComponent(postId)}`,
    );
  },
};
