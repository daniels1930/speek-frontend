export type SettingsSectionId =
  | "account"
  | "notifications"
  | "privacy"
  | "danger";

export interface NotificationPreferences {
  notify_likes: boolean;
  notify_comments: boolean;
  notify_questions?: boolean;
  notify_follows?: boolean;
}

export interface PrivacyPreferences {
  show_email: boolean;
  show_vehicles?: boolean;
  show_posts?: boolean;
  show_groups?: boolean;
}

/**
 * Local-only profile payload returned by `GET /users/me`.
 * Kept in local component state inside `/settings` and NEVER persisted in any global store
 * (since `GET /users/me` includes internal backend fields like `token_version`).
 */
export interface UserSettingsProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  picture?: string | null;
  show_email: boolean;
  show_vehicles?: boolean;
  show_posts?: boolean;
  show_groups?: boolean;
  notify_likes: boolean;
  notify_comments: boolean;
  notify_questions?: boolean;
  notify_follows?: boolean;
  vehicles?: unknown[];
  builds?: unknown[];
  posts?: unknown[];
}

export interface ChangeEmailPayload {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface CloseAccountPayload {
  password: string;
  confirm: true;
}
