"use client";

import { useEffect, useState } from "react";
import { UserMenu } from "@/components";
import { session } from "@/shared/lib/session";
import type { PublicUser } from "@/shared/types/user";
import { authService } from "../services/auth.service";

// Connects UserMenu to the session: loads the user and handles logout
export default function SessionMenu() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    authService
      .getMe()
      .then((me) => {
        if (isCurrent) setUser(me);
      })
      // Without a valid session there is nothing to show; the route guard handles redirects
      .catch(() => {});
    return () => {
      isCurrent = false;
    };
  }, []);

  async function handleLogout() {
    setIsLoggingOut(true);
    // Wait for the backend at most 3 s; log out locally even if it fails or is slow
    await Promise.race([
      authService.logout().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
    session.removeToken();
    // Full reload instead of router.replace: it never hangs and clears the previous user's data.
    // replace: the back button should not reopen the feed
    window.location.replace("/login");
  }

  if (!user) return null;

  return <UserMenu user={user} onLogout={handleLogout} isLoggingOut={isLoggingOut} />;
}
