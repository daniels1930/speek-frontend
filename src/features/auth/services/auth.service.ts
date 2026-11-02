import { api } from "@/shared/lib/api";
import type { AuthResponse } from "../types";

export type RegisterPayload = {
  name: string;
  username: string;
  email: string;
  password: string;
};

export const authService = {
  register(payload: RegisterPayload): Promise<AuthResponse> {
    return api.post<AuthResponse>("/auth/register", payload);
  },
};