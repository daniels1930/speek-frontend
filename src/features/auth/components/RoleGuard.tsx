"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LoadingState } from "@/components";
import {
  selectHasHydrated,
  selectIsAuthenticated,
  selectRole,
  useSessionStore,
} from "@/shared/store/session.store";
import { normalizeRole, type UserRole } from "@/shared/types/auth";

export interface RoleGuardProps {
  children: ReactNode;
  /** Exact backend role names allowed to access this route (e.g. [USER_ROLES.ADMIN]) */
  allowedRoles: readonly UserRole[];
  /** Destination when the user is authenticated but lacks the required role (default: "/forbidden") */
  redirectTo?: string;
}

/**
 * Restricts routes to users whose normalized role matches `allowedRoles`.
 * Waits for session hydration, sends unauthenticated users to `/login`,
 * and redirects unauthorized roles to `/forbidden` (403 page).
 *
 * Usage:
 * ```tsx
 * import { RoleGuard, USER_ROLES } from "@/features/auth";
 *
 * export default function AdminLayout({ children }: { children: React.ReactNode }) {
 *   return <RoleGuard allowedRoles={[USER_ROLES.ADMIN]}>{children}</RoleGuard>;
 * }
 * ```
 */
export default function RoleGuard({ children, allowedRoles, redirectTo = "/forbidden" }: RoleGuardProps) {
  const router = useRouter();
  const hasHydrated = useSessionStore(selectHasHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);
  const role = useSessionStore(selectRole);

  const normalizedRole = normalizeRole(role);
  const hasAccess = normalizedRole !== null && allowedRoles.includes(normalizedRole);

  useEffect(() => {
    if (!hasHydrated) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (!hasAccess) {
      router.replace(redirectTo);
    }
  }, [hasHydrated, isAuthenticated, hasAccess, redirectTo, router]);

  if (!hasHydrated || !isAuthenticated || !hasAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingState label="Checking permissions..." />
      </div>
    );
  }

  return <>{children}</>;
}
