"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { selectHasHydrated, selectIsAuthenticated, useSessionStore } from "@/shared/store/session.store";

export default function Home() {
  const router = useRouter();
  const hasHydrated = useSessionStore(selectHasHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);

  useEffect(() => {
    if (!hasHydrated) return;

    // Con sesión va al feed; sin sesión va al login
    if (isAuthenticated) {
      router.replace("/feed");
    } else {
      router.replace("/login");
    }
  }, [hasHydrated, isAuthenticated, router]);

  return null;
}
