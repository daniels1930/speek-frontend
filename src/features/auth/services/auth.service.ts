import { api } from "@/shared/lib/api";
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
};
