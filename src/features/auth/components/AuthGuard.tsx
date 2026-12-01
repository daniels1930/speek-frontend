"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoadingState } from "@/components";
import { selectHasHydrated, selectIsAuthenticated, useSessionStore } from "@/shared/store/session.store";

const PUBLIC_PATHS = ["/shop", "/discover", "/search"] as const;

export interface AuthGuardProps {
  children: ReactNode;
}

function GuardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <LoadingState label="Checking session..." />
    </div>
  );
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
function AuthGuardContent({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const hasHydrated = useSessionStore(selectHasHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);
  const isPublicPath = PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  useEffect(() => {
    if (hasHydrated && !isAuthenticated && !isPublicPath) {
      router.replace("/login");
    }
  }, [hasHydrated, isAuthenticated, isPublicPath, router]);

  if (!hasHydrated || (!isAuthenticated && !isPublicPath)) {
    return <GuardLoading />;
  }

  return <>{children}</>;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  return (
    <Suspense fallback={<GuardLoading />}>
      <AuthGuardContent>{children}</AuthGuardContent>
    </Suspense>
  );
}
