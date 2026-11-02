import { api } from "@/shared/lib/api";
import type { PublicUser } from "@/shared/types/user";
import type { AuthResponse } from "../types";

export type LoginData = {
  /** Email or username: the backend accepts both */
  login: string;
  password: string;
};

export const authService = {
  login(data: LoginData): Promise<AuthResponse> {
    return api.post<AuthResponse>("/auth/login", data);
  },

  // The backend invalidates every token issued before this call
  logout(): Promise<{ message: string }> {
    return api.post<{ message: string }>("/auth/logout");
  },

  // /auth/me has no name or photo, so the menu reads the profile instead
  getMe(): Promise<PublicUser> {
    return api.get<PublicUser>("/users/me");
  },
};
