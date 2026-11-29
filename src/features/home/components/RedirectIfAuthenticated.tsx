"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { selectHasHydrated, selectIsAuthenticated, useSessionStore } from "@/shared/store/session.store";

// The landing is public: a signed-in user goes straight to the home
export default function RedirectIfAuthenticated() {
  const router = useRouter();
  const hasHydrated = useSessionStore(selectHasHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);

  useEffect(() => {
    if (hasHydrated && isAuthenticated) router.replace("/home");
  }, [hasHydrated, isAuthenticated, router]);

  return null;
}
