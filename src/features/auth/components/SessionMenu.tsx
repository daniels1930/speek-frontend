"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, Car, Package, Settings, Shield, User } from "lucide-react";
import { UserMenu, type UserMenuItem } from "@/components";
import {
  selectHasHydrated,
  selectIsAuthenticated,
  selectLogout,
  selectRole,
  selectUpdateUser,
  selectUser,
  useSessionStore,
} from "@/shared/store/session.store";
import { isAdminRole } from "@/shared/types/auth";
import { authService } from "../services/auth.service";

const BASE_MENU_ITEMS: UserMenuItem[] = [
  { label: "My profile", href: "/profile", icon: <User className="size-4" /> },
  { label: "Dream Garage", href: "/dream-garage", icon: <Car className="size-4" /> },
  { label: "Saved posts", href: "/saved", icon: <Bookmark className="size-4" /> },
  { label: "My orders", href: "/orders", icon: <Package className="size-4" /> },
  { label: "Settings", href: "/settings", icon: <Settings className="size-4" /> },
];

const ADMIN_MENU_ITEM: UserMenuItem = {
  label: "Admin panel",
  href: "/admin/users",
  icon: <Shield className="size-4" />,
};

// Connects UserMenu to the session store: renders user info, role-based items and logout
export default function SessionMenu() {
  const hasHydrated = useSessionStore(selectHasHydrated);
  const user = useSessionStore(selectUser);
  const role = useSessionStore(selectRole);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);
  const logout = useSessionStore(selectLogout);
  const updateUser = useSessionStore(selectUpdateUser);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;

    let isCurrent = true;
    authService
      .getMe()
      .then((me) => {
        if (!isCurrent) return;
        // Merge only display fields so /users/me never overwrites role (returned as an object)
        // or stores extraneous fields like token_version
        updateUser({
          name: me.name,
          username: me.username,
          picture: me.picture,
        });
      })
      // Without a valid session there is nothing to show; the route guard handles redirects
      .catch(() => {});

    return () => {
      isCurrent = false;
    };
  }, [isAuthenticated, updateUser]);

  async function handleLogout() {
    setIsLoggingOut(true);
    await logout();
    // Full reload instead of router.replace: it never hangs and clears the previous user's data.
    // replace: the back button should not reopen the feed
    window.location.replace("/login");
  }

  if (!hasHydrated) return null;
  if (!isAuthenticated || !user) {
    return (
      <Link
        href="/login"
        className="btn btn-sm min-h-10 rounded-field border-base-content bg-base-content px-5 font-semibold text-base-100 hover:bg-base-content/85"
      >
        Log in
      </Link>
    );
  }

  const menuItems = isAdminRole(role) ? [...BASE_MENU_ITEMS, ADMIN_MENU_ITEM] : BASE_MENU_ITEMS;

  return <UserMenu user={user} onLogout={handleLogout} isLoggingOut={isLoggingOut} items={menuItems} />;
}
