import { api } from "@/shared/lib/api";
import type {
  ChangeEmailPayload,
  ChangePasswordPayload,
  CloseAccountPayload,
  NotificationPreferences,
  PrivacyPreferences,
  UserSettingsProfile,
} from "../types";

/**
 * Detects when the backend rejects a password confirmation with 401 "Password is incorrect".
 */
export function isWrongPasswordError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return /password is incorrect/i.test(err.message);
}

export const settingsService = {
  /**
   * Fetches the authenticated user's profile and settings (`GET /users/me`).
   * Must be kept in local page state only and never saved whole into a global store.
   */
  getMyProfile(): Promise<UserSettingsProfile> {
    return api.get<UserSettingsProfile>("/users/me");
  },

  /**
   * Updates the user's email after confirming their current password (`PATCH /users/me/email`).
   * Uses `skipSessionExpiry: true` so a 401 from an incorrect password does not log the user out.
   */
  changeEmail(dto: ChangeEmailPayload): Promise<{ email: string }> {
    return api.patch<{ email: string }>("/users/me/email", dto, {
      skipSessionExpiry: true,
    });
  },

  /**
   * Updates the user's password after confirming their current password (`PATCH /users/me/password`).
   * Uses `skipSessionExpiry: true` so a 401 from an incorrect password does not log the user out.
   */
  changePassword(dto: ChangePasswordPayload): Promise<{ message: string }> {
    return api.patch<{ message: string }>("/users/me/password", dto, {
      skipSessionExpiry: true,
    });
  },

  /**
   * Updates notification toggles (`PATCH /users/me/notification-settings`).
   */
  updateNotificationSettings(
    dto: Partial<NotificationPreferences>,
  ): Promise<NotificationPreferences> {
    return api.patch<NotificationPreferences>(
      "/users/me/notification-settings",
      dto,
    );
  },

  /**
   * Updates privacy toggles (`PATCH /users/me/privacy`).
   */
  updatePrivacy(dto: Partial<PrivacyPreferences>): Promise<PrivacyPreferences> {
    return api.patch<PrivacyPreferences>("/users/me/privacy", dto);
  },

  /**
   * Permanently closes the user's account (`POST /users/me/close`).
   * Uses `skipSessionExpiry: true` so a 401 from an incorrect password shows an inline field error.
   */
  closeAccount(dto: CloseAccountPayload): Promise<{ message: string }> {
    return api.post<{ message: string }>("/users/me/close", dto, {
      skipSessionExpiry: true,
    });
  },
};
