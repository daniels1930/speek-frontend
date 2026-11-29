"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LoadingState } from "@/components";
import { selectHasHydrated, selectIsAuthenticated, useSessionStore } from "@/shared/store/session.store";

export interface AuthGuardProps {
  children: ReactNode;
}

/**
 * Protects private routes that require an active session.
 * Waits for Zustand persist hydration before redirecting so SSR never flickers;
 * redirects unauthenticated users to `/login`.
 *
 * Usage:
 * ```tsx
 * import { AuthGuard } from "@/features/auth";
 *
 * export default function PrivateLayout({ children }: { children: React.ReactNode }) {
 *   return <AuthGuard>{children}</AuthGuard>;
 * }
 * ```
 */
export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const hasHydrated = useSessionStore(selectHasHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);

  useEffect(() => {
    if (hasHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [hasHydrated, isAuthenticated, router]);

  if (!hasHydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingState label="Checking session..." />
      </div>
    );
  }

  return <>{children}</>;
}
