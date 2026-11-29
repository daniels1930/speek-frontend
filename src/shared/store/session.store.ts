import { create } from "zustand";
import { createJSONStorage, devtools, persist, type StateStorage } from "zustand/middleware";
import {
  USER_ROLES,
  isAdminRole,
  normalizeRole,
  type AuthResponse,
  type AuthUser,
  type RawRole,
  type UserRole,
} from "@/shared/types/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const SESSION_STORAGE_KEY = "speek_session";
const LEGACY_TOKEN_KEY = "speek_token";
const LOGOUT_TIMEOUT_MS = 3000;

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const safeLocalStorage = createJSONStorage(() =>
  typeof window !== "undefined" ? window.localStorage : noopStorage,
);

/**
 * Partial user fields allowed when merging refreshed profile data into the store.
 * Intentionally excludes role and internal backend fields (e.g. token_version) so
 * endpoints like /users/me or /auth/me cannot break role checks or drop name/picture.
 */
export type SessionUserUpdate = Partial<
  Pick<AuthUser, "name" | "username" | "email" | "picture" | "permissions" | "vehicles_count" | "onboarding">
>;

type PersistedSession = {
  user: AuthUser | null;
  token: string | null;
};

export type SessionState = {
  user: AuthUser | null;
  token: string | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  /** Becomes true after Zustand finishes rehydrating from localStorage on the client */
  hasHydrated: boolean;
  /** Saves the real backend login/register response into the store */
  login: (auth: AuthResponse) => void;
  /** Calls POST /auth/logout and always clears the local session, even if the request fails */
  logout: () => Promise<void>;
  /** Clears local session synchronously without calling the backend (used on 401 expiration) */
  clearSession: () => void;
  /** Merges refreshed profile fields into the current user without replacing missing fields */
  updateUser: (partial: SessionUserUpdate) => void;
  /** Legacy bridge for session.ts compatibility; prefer login(authResponse) */
  setToken: (token: string) => void;
  setHasHydrated: (hydrated: boolean) => void;
};

function sanitizeUser(raw: Omit<AuthUser, "role"> & { role?: RawRole }): AuthUser {
  const normalizedRole = normalizeRole(raw.role) ?? USER_ROLES.USER;
  const clean: AuthUser = {
    id: String(raw.id),
    name: raw.name,
    username: raw.username,
    email: raw.email,
    picture: raw.picture ?? null,
    role: normalizedRole,
    permissions: Array.isArray(raw.permissions) ? raw.permissions : [],
  };

  if (typeof raw.vehicles_count === "number") {
    clean.vehicles_count = raw.vehicles_count;
  }

  if (raw.onboarding) {
    clean.onboarding = {
      completed: Boolean(raw.onboarding.completed),
      has_vehicle: raw.onboarding.has_vehicle ?? null,
      next_step: raw.onboarding.next_step ?? null,
    };
  }

  return clean;
}

/**
 * Global session store (Zustand + persist + devtools).
 * Persists only `{ user, token }` in localStorage under "speek_session".
 *
 * Usage:
 * ```ts
 * import { useSessionStore, selectUser, selectIsAdmin, selectLogout } from "@/features/auth";
 *
 * const user = useSessionStore(selectUser);
 * const isAdmin = useSessionStore(selectIsAdmin);
 * const logout = useSessionStore(selectLogout);
 * ```
 */
export const useSessionStore = create<SessionState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        token: null,
        role: null,
        isAuthenticated: false,
        hasHydrated: false,

        login: (auth) => {
          const cleanUser = sanitizeUser(auth.user);
          const role = normalizeRole(auth.user.role) ?? cleanUser.role;

          if (typeof window !== "undefined") {
            localStorage.removeItem(LEGACY_TOKEN_KEY);
          }

          set(
            {
              user: cleanUser,
              token: auth.access_token,
              role,
              isAuthenticated: Boolean(auth.access_token),
            },
            false,
            "session/login",
          );
        },

        logout: async () => {
          const currentToken = get().token;

          if (currentToken) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), LOGOUT_TIMEOUT_MS);

            try {
              await fetch(`${API_BASE_URL}/auth/logout`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${currentToken}`,
                },
                signal: controller.signal,
              });
            } catch {
              // Ignore network/timeout/401 errors so local logout always completes
            } finally {
              clearTimeout(timeoutId);
            }
          }

          get().clearSession();
        },

        clearSession: () => {
          if (typeof window !== "undefined") {
            localStorage.removeItem(LEGACY_TOKEN_KEY);
          }

          set(
            {
              user: null,
              token: null,
              role: null,
              isAuthenticated: false,
            },
            false,
            "session/clearSession",
          );
        },

        updateUser: (partial) => {
          const currentUser = get().user;
          if (!currentUser) return;

          const merged: AuthUser = {
            ...currentUser,
            ...(partial.name !== undefined ? { name: partial.name } : {}),
            ...(partial.username !== undefined ? { username: partial.username } : {}),
            ...(partial.email !== undefined ? { email: partial.email } : {}),
            ...(partial.picture !== undefined ? { picture: partial.picture } : {}),
            ...(Array.isArray(partial.permissions) ? { permissions: partial.permissions } : {}),
            ...(typeof partial.vehicles_count === "number" ? { vehicles_count: partial.vehicles_count } : {}),
            ...(partial.onboarding !== undefined ? { onboarding: partial.onboarding } : {}),
          };

          const cleanUser = sanitizeUser({ ...merged, role: currentUser.role });

          set(
            {
              user: cleanUser,
              role: normalizeRole(cleanUser.role),
            },
            false,
            "session/updateUser",
          );
        },

        setToken: (token) => {
          set(
            (state) => ({
              token,
              isAuthenticated: Boolean(token),
              role: normalizeRole(state.role ?? state.user?.role),
            }),
            false,
            "session/setToken",
          );
        },

        setHasHydrated: (hydrated) => {
          set({ hasHydrated: hydrated }, false, "session/setHasHydrated");
        },
      }),
      {
        name: SESSION_STORAGE_KEY,
        storage: safeLocalStorage,
        partialize: (state): PersistedSession => ({
          user: state.user ? sanitizeUser(state.user) : null,
          token: state.token,
        }),
        merge: (persistedState, currentState) => {
          const persisted = persistedState as Partial<PersistedSession> | undefined;
          const token = typeof persisted?.token === "string" && persisted.token.length > 0 ? persisted.token : null;
          const user = persisted?.user ? sanitizeUser(persisted.user) : null;

          return {
            ...currentState,
            user,
            token,
            role: normalizeRole(user?.role),
            isAuthenticated: Boolean(token),
          };
        },
        onRehydrateStorage: () => (state) => {
          if (typeof window === "undefined") return;
          if (state) {
            state.setHasHydrated(true);
          } else {
            useSessionStore.setState({ hasHydrated: true });
          }
        },
      },
    ),
    {
      name: "SessionStore",
      enabled: process.env.NODE_ENV !== "production",
    },
  ),
);

// Selectors — prefer passing these to useSessionStore(...) to avoid unnecessary re-renders
export const selectUser = (state: SessionState): AuthUser | null => state.user;
export const selectToken = (state: SessionState): string | null => state.token;
export const selectRole = (state: SessionState): UserRole | null => normalizeRole(state.role ?? state.user?.role);
export const selectIsAdmin = (state: SessionState): boolean => isAdminRole(state.role ?? state.user?.role);
export const selectIsAuthenticated = (state: SessionState): boolean => state.isAuthenticated;
export const selectHasHydrated = (state: SessionState): boolean => state.hasHydrated;
export const selectLogin = (state: SessionState): SessionState["login"] => state.login;
export const selectLogout = (state: SessionState): SessionState["logout"] => state.logout;
export const selectClearSession = (state: SessionState): SessionState["clearSession"] => state.clearSession;
export const selectUpdateUser = (state: SessionState): SessionState["updateUser"] => state.updateUser;
