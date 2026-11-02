"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UserMenu } from "@/components";
import { session } from "@/shared/lib/session";
import type { PublicUser } from "@/shared/types/user";
import { authService } from "../services/auth.service";

// Connects UserMenu to the session: loads the user and handles logout
export default function SessionMenu() {
  const router = useRouter();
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
    try {
      await authService.logout();
    } catch {
      // Log out locally even if the backend fails
    } finally {
      session.removeToken();
      // replace: the back button should not reopen the feed
      router.replace("/login");
    }
  }

  if (!user) return null;

  return <UserMenu user={user} onLogout={handleLogout} isLoggingOut={isLoggingOut} />;
}
