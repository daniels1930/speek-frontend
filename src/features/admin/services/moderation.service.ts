import { api } from "@/shared/lib/api";
import type { PaginatedResponse } from "@/shared/types/pagination";
import type { ModerationComment, ModerationPost } from "../moderation-types";

// The backend serves the feed in pages of at most 50; the admin list reads them all, then search and pages run in the browser
const FEED_PAGE_SIZE = 50;
const MAX_FEED_PAGES = 20;

type RawComment = Omit<ModerationComment, "post"> & { replies?: RawComment[] };

export const moderationService = {
  /** Every post with its likes and comments count (GET /post/feed returns all posts, newest first) */
  async listPosts(): Promise<ModerationPost[]> {
    const posts: ModerationPost[] = [];
    for (let page = 1; page <= MAX_FEED_PAGES; page++) {
      const response = await api.get<PaginatedResponse<ModerationPost>>(`/post/feed?page=${page}&limit=${FEED_PAGE_SIZE}`);
      posts.push(...response.data);
      if (!response.meta?.has_next_page) break;
    }
    return posts;
  },

  getPost(id: string): Promise<ModerationPost> {
    return api.get<ModerationPost>(`/post/${id}`);
  },

  /** Comments of one post with their replies flattened into one list */
  async listPostComments(post: Pick<ModerationPost, "id" | "description">): Promise<ModerationComment[]> {
    const roots = await api.get<RawComment[]>(`/comments/post/${post.id}`);
    const flat: ModerationComment[] = [];
    const walk = (items: RawComment[]) =>
      items.forEach(({ replies, ...comment }) => {
        flat.push({ ...comment, post: { id: post.id, description: post.description } });
        if (replies?.length) walk(replies);
      });
    walk(roots);
    return flat;
  },

  /** There is no "all comments" endpoint, so it reads the comments of every post */
  async listAllComments(): Promise<ModerationComment[]> {
    const posts = await this.listPosts();
    const perPost = await Promise.all(posts.map((post) => this.listPostComments(post)));
    return perPost.flat().sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  /** The backend lets the author or an admin with moderate_content delete it */
  deletePost(id: string): Promise<unknown> {
    return api.delete(`/post/${id}`);
  },

  deleteComment(id: string): Promise<unknown> {
    return api.delete(`/comments/${id}`);
  },
};
