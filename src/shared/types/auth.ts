import type { PublicUser } from "./user";

/** Exact role names defined by the backend (db/scripts/inserts.sql) */
export const USER_ROLES = {
  USER: "user",
  ADMIN: "admin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

/**
 * Raw role formats returned by the backend:
 * - /auth/login, /auth/register, /auth/me return a string ("user" | "admin")
 * - /users/me returns a relation object ({ role_name: "user" | "admin" })
 */
export type RawRole = string | { role_name?: string | null } | null | undefined;

export type AuthOnboarding = {
  completed: boolean;
  has_vehicle: boolean | null;
  next_step: string | null;
};

/** Signed-in user stored in the session store (clean fields only, no token_version) */
export type AuthUser = PublicUser & {
  email: string;
  role: UserRole;
  permissions: string[];
  vehicles_count?: number;
  onboarding?: AuthOnboarding;
};

/** Response returned by POST /auth/login and POST /auth/register */
export type AuthResponse = {
  access_token: string;
  token_type: "Bearer";
  user: AuthUser;
};

/**
 * Normalizes a role coming either as a string ("user" | "admin") or as an object
 * ({ role_name: "user" | "admin" }) into a canonical UserRole, or null if unknown.
 */
export function normalizeRole(raw: RawRole): UserRole | null {
  const value = typeof raw === "string" ? raw : raw?.role_name;
  if (!value) return null;

  const normalized = value.trim().toLowerCase();
  if (normalized === USER_ROLES.ADMIN) return USER_ROLES.ADMIN;
  if (normalized === USER_ROLES.USER) return USER_ROLES.USER;
  return null;
}

/** Returns true when the normalized role equals "admin". */
export function isAdminRole(raw: RawRole): boolean {
  return normalizeRole(raw) === USER_ROLES.ADMIN;
}
