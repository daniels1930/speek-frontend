"use client";

import { useEffect, useState } from "react";
import { Bookmark, Car, Package, Settings, Shield, User } from "lucide-react";
import { UserMenu, type UserMenuItem } from "@/components";
import { session } from "@/shared/lib/session";
import type { PublicUser } from "@/shared/types/user";
import { authService } from "../services/auth.service";

// Enlaces del menú de usuario. "Admin panel" se muestra solo a admins cuando Sofía agregue el rol al store
const MENU_ITEMS: UserMenuItem[] = [
  { label: "My profile", href: "/profile", icon: <User className="size-4" /> },
  { label: "Dream Garage", href: "/dream-garage", icon: <Car className="size-4" /> },
  { label: "Saved posts", href: "/saved", icon: <Bookmark className="size-4" /> },
  { label: "My orders", href: "/orders", icon: <Package className="size-4" /> },
  { label: "Settings", href: "/settings", icon: <Settings className="size-4" /> },
  { label: "Admin panel", href: "/admin/users", icon: <Shield className="size-4" /> },
];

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

  return <UserMenu user={user} onLogout={handleLogout} isLoggingOut={isLoggingOut} items={MENU_ITEMS} />;
}
