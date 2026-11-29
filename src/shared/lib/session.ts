import { useSessionStore } from "@/shared/store/session.store";

/**
 * Legacy compatibility bridge over useSessionStore.
 * Kept so in-progress branches importing `@/shared/lib/session` keep working.
 * For new code, import `useSessionStore` and its selectors from `@/features/auth`
 * or `@/shared/store/session.store`.
 */
export const session = {
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    return useSessionStore.getState().token;
  },

  setToken(token: string): void {
    if (typeof window === "undefined") return;
    useSessionStore.getState().setToken(token);
  },

  removeToken(): void {
    if (typeof window === "undefined") return;
    useSessionStore.getState().clearSession();
  },

  isAuthenticated(): boolean {
    if (typeof window === "undefined") return false;
    return useSessionStore.getState().isAuthenticated;
  },
};
