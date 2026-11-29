/**
 * Auth public API for the rest of the app (Paula, Diana, Daniels, Sofía).
 *
 * Examples:
 * - Read session: `const user = useSessionStore(selectUser);`
 * - Check admin role: `const isAdmin = useSessionStore(selectIsAdmin);`
 * - Protect a private route: `<AuthGuard>{children}</AuthGuard>`
 * - Protect an admin route: `<RoleGuard allowedRoles={[USER_ROLES.ADMIN]}>{children}</RoleGuard>`
 */
export { default as AuthGuard, type AuthGuardProps } from "./components/AuthGuard";
export { default as LoginForm } from "./components/LoginForm";
export { default as RoleGuard, type RoleGuardProps } from "./components/RoleGuard";
export { default as SessionMenu } from "./components/SessionMenu";
export { authService } from "./services/auth.service";
export type { LoginData, RegisterPayload } from "./services/auth.service";
export {
  USER_ROLES,
  isAdminRole,
  normalizeRole,
  type AuthOnboarding,
  type AuthResponse,
  type AuthUser,
  type RawRole,
  type UserRole,
} from "./types";
export {
  selectClearSession,
  selectHasHydrated,
  selectIsAdmin,
  selectIsAuthenticated,
  selectLogin,
  selectLogout,
  selectRole,
  selectToken,
  selectUpdateUser,
  selectUser,
  useSessionStore,
  type SessionState,
  type SessionUserUpdate,
} from "@/shared/store/session.store";
