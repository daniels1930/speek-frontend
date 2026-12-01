import { api } from "@/shared/lib/api";
import type { Follow, Profile, ProfileUpdate } from "../types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export const profileService = {
  /** My profile with all my content (needs the session token) */
  getMe(): Promise<Profile> {
    return api.get<Profile>("/users/me");
  },

  /** Public profile of another user */
  getUser(id: string): Promise<Profile> {
    return api.get<Profile>(`/users/${id}`);
  },

  /** Server version for generateMetadata: the endpoint is public, so it needs no token. Null if not found */
  async getUserOnServer(id: string): Promise<Profile | null> {
    if (!/^\d+$/.test(id)) return null;
    try {
      const res = await fetch(`${API_BASE_URL}/users/${id}`);
      return res.ok ? await res.json() : null;
    } catch {
      // Backend not reachable (for example during the build): the page falls back to a generic title
      return null;
    }
  },

  updateMe(changes: ProfileUpdate): Promise<Profile> {
    return api.patch<Profile>("/users/me", changes);
  },

  /** Uploads the photo (POST /uploads) and returns the URL saved in picture */
  async uploadPicture(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const { url } = await api.upload<{ id: string; url: string }>("/uploads", formData);
    return url;
  },

  /** People who follow this user */
  getFollowers(userId: string): Promise<Follow[]> {
    return api.get<Follow[]>(`/followers?followed_user_id=${userId}`);
  },

  /** People this user follows */
  getFollowing(userId: string): Promise<Follow[]> {
    return api.get<Follow[]>(`/followers?follower_user_id=${userId}`);
  },

  /** Follow relation created when someone follows another user */
  getFollowById(followId: string): Promise<Follow> {
    return api.get<Follow>(`/followers/${encodeURIComponent(followId)}`);
  },

  /** The follow row between two users, or null if the first one does not follow the second */
  async findFollow(followerId: string, followedId: string): Promise<Follow | null> {
    const rows = await api.get<Follow[]>(`/followers?follower_user_id=${followerId}&followed_user_id=${followedId}`);
    return rows[0] ?? null;
  },

  /** The follower comes from the token */
  follow(userId: string): Promise<Follow> {
    return api.post<Follow>("/followers", { followed_user_id: userId });
  },

  unfollow(followId: string): Promise<unknown> {
    return api.delete(`/followers/${followId}`);
  },
};
