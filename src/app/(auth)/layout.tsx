"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { selectHasHydrated, selectIsAuthenticated, selectUser, useSessionStore } from "@/shared/store/session.store";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasHydrated = useSessionStore(selectHasHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);
  const needsOnboarding = useSessionStore((state) => selectUser(state)?.onboarding?.completed === false);

  useEffect(() => {
    // Si el usuario ya tiene sesión, lo saca de las páginas de auth:
    // al onboarding si no lo ha terminado, si no al home (misma regla que LoginForm y RegisterForm)
    if (hasHydrated && isAuthenticated) {
      router.replace(needsOnboarding ? "/onboarding" : "/home");
    }
  }, [hasHydrated, isAuthenticated, needsOnboarding, router]);

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      {children}
    </main>
  );
}
