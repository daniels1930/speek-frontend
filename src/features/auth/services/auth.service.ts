import { api } from "@/shared/lib/api";
import type { PublicUser } from "@/shared/types/user";
import type { AuthResponse } from "../types";

export type RegisterPayload = {
  name: string;
  username: string;
  email: string;
  password: string;
};

export type LoginData = {
  /** Email or username: the backend accepts both */
  login: string;
  password: string;
};

export const authService = {
  register(payload: RegisterPayload): Promise<AuthResponse> {
    return api.post<AuthResponse>("/auth/register", payload);
  },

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

  // The backend always answers the same message, even if the email does not exist
  forgotPassword(email: string): Promise<{ message: string }> {
    return api.post<{ message: string }>("/auth/forgot-password", { email });
  },

  // The token comes from the email link (/reset-password?token=...) and works only once
  resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    return api.post<{ message: string }>("/auth/reset-password", { token, newPassword });
  },

  // Saves the onboarding answer: whether the user already has a vehicle
  completeOnboarding(hasVehicle: boolean): Promise<OnboardingResult> {
    return api.patch<OnboardingResult>("/users/me/onboarding", { has_vehicle: hasVehicle });
  },
};

export type OnboardingResult = {
  has_completed_onboarding: boolean;
  has_vehicle: boolean;
  next_step: "add_vehicle" | "community";
};
