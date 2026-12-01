"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Bell } from "lucide-react";
import {
  selectHasHydrated as selectSessionHydrated,
  selectIsAuthenticated,
  useSessionStore,
} from "@/shared/store/session.store";
import {
  selectFetchNotifications,
  selectHasUnread,
  selectNotificationsHasHydrated,
  selectNotificationsHasSynced,
  selectNotificationsIsLoading,
  useNotificationsStore,
} from "../store/notifications.store";

type NotificationBellProps = {
  hasUnread?: boolean;
};

// Campana de la barra conectada a useNotificationsStore: carga el contador al iniciar sesión y muestra el punto naranja si hay no leídas
export default function NotificationBell({ hasUnread }: NotificationBellProps) {
  const sessionHydrated = useSessionStore(selectSessionHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);

  const notificationsHydrated = useNotificationsStore(
    selectNotificationsHasHydrated,
  );
  const storeHasUnread = useNotificationsStore(selectHasUnread);
  const hasSynced = useNotificationsStore(selectNotificationsHasSynced);
  const isLoading = useNotificationsStore(selectNotificationsIsLoading);
  const fetchNotifications = useNotificationsStore(selectFetchNotifications);

  useEffect(() => {
    if (sessionHydrated && isAuthenticated && !hasSynced && !isLoading) {
      fetchNotifications();
    }
  }, [
    sessionHydrated,
    isAuthenticated,
    hasSynced,
    isLoading,
    fetchNotifications,
  ]);

  const showDot =
    hasUnread ?? (notificationsHydrated ? storeHasUnread : false);

  if (sessionHydrated && !isAuthenticated) return null;

  return (
    <Link
      href="/notifications"
      prefetch={false}
      aria-label={showDot ? "Notifications (unread)" : "Notifications"}
      className="btn btn-ghost btn-square relative size-11 lg:size-13"
    >
      <Bell className="size-5" strokeWidth={1.75} />
      {showDot && (
        <span className="absolute top-3.5 right-3 size-2 rounded-full bg-accent" />
      )}
    </Link>
  );
}
