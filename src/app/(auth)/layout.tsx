"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { selectHasHydrated, selectIsAuthenticated, useSessionStore } from "@/shared/store/session.store";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasHydrated = useSessionStore(selectHasHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);

  useEffect(() => {
    // Si el usuario ya tiene sesión, lo redirige al feed
    if (hasHydrated && isAuthenticated) {
      router.replace("/feed");
    }
  }, [hasHydrated, isAuthenticated, router]);

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      {children}
    </main>
  );
}
