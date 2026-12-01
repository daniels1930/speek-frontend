"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, CheckCheck, Compass } from "lucide-react";
import { EmptyState, ErrorState, Pagination } from "@/components";
import {
  selectHasHydrated as selectSessionHydrated,
  selectIsAuthenticated,
  useSessionStore,
} from "@/shared/store/session.store";
import {
  selectFetchNotifications,
  selectIsMarkingAll,
  selectMarkAllAsRead,
  selectMarkAsRead,
  selectNotifications,
  selectNotificationsError,
  selectNotificationsHasHydrated,
  selectNotificationsHasSynced,
  selectNotificationsIsLoading,
  selectNotificationsPendingIds,
  selectUnreadCount,
  useNotificationsStore,
} from "../store/notifications.store";
import { profileService } from "@/features/profile/services/profile.service";
import { useToastStore } from "@/shared/store/toast.store";
import { getNotificationHref, type NotificationItem } from "../types";
import NotificationItemCard from "./NotificationItemCard";
import { NotificationsSkeleton } from "./NotificationsSkeleton";

const PAGE_SIZE = 8;

type FilterTab = "all" | "unread";

// Vista principal de /notifications con refresco al entrar, filtro All/Unread, marcar una o todas y paginación
export default function NotificationsView() {
  const router = useRouter();
  const sessionHydrated = useSessionStore(selectSessionHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);

  const notificationsHydrated = useNotificationsStore(
    selectNotificationsHasHydrated,
  );
  const items = useNotificationsStore(selectNotifications);
  const unreadCount = useNotificationsStore(selectUnreadCount);
  const isLoading = useNotificationsStore(selectNotificationsIsLoading);
  const hasSynced = useNotificationsStore(selectNotificationsHasSynced);
  const error = useNotificationsStore(selectNotificationsError);
  const pendingIds = useNotificationsStore(selectNotificationsPendingIds);
  const isMarkingAll = useNotificationsStore(selectIsMarkingAll);
  const fetchNotifications = useNotificationsStore(selectFetchNotifications);
  const markAsRead = useNotificationsStore(selectMarkAsRead);
  const markAllAsRead = useNotificationsStore(selectMarkAllAsRead);

  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const showToast = useToastStore((state) => state.show);

  // Refresca la lista cada vez que el usuario entra a la página /notifications
  useEffect(() => {
    if (sessionHydrated && isAuthenticated) {
      fetchNotifications();
    }
  }, [sessionHydrated, isAuthenticated, fetchNotifications]);

  if (
    !notificationsHydrated ||
    !sessionHydrated ||
    (isLoading && !hasSynced && items.length === 0)
  ) {
    return <NotificationsSkeleton />;
  }

  const filteredItems =
    activeTab === "unread" ? items.filter((item) => !item.is_read) : items;

  const visibleItems = filteredItems.slice(0, visibleCount);
  const hasMore = visibleItems.length < filteredItems.length;

  async function handleSelectNotification(notification: NotificationItem) {
    if (!notification.is_read) {
      await markAsRead(notification.id);
    }

    if (
      notification.type === "new_follower" &&
      notification.reference_type === "user" &&
      notification.reference_id
    ) {
      try {
        const follow = await profileService.getFollowById(
          notification.reference_id,
        );
        router.push(`/users/${encodeURIComponent(follow.follower_user.id)}`);
      } catch (error) {
        showToast(
          error instanceof Error
            ? error.message
            : "Could not open this follower's profile.",
          "error",
        );
      }
      return;
    }

    const href = getNotificationHref(notification);
    if (href) {
      router.push(href);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-5">
        <span className="h-1 w-14 rounded-full bg-primary" />

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-[40px] leading-tight font-bold tracking-[-0.48px] text-base-content uppercase italic lg:text-5xl lg:leading-[52px]">
                NOTIFICATIONS
              </h1>
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-base-300 px-2.5 text-xs font-semibold text-base-content/80">
                {unreadCount}
              </span>
            </div>

            <p className="pt-2 text-base leading-6 text-base-content/70 lg:text-lg">
              Followers, comments, likes, and questions about your builds.
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              disabled={unreadCount === 0 || isMarkingAll}
              onClick={markAllAsRead}
              className="btn h-10 gap-2 rounded-field border border-base-300 bg-base-200 px-4 text-xs font-semibold text-base-content shadow-none hover:bg-base-300 disabled:opacity-40"
            >
              {isMarkingAll ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <CheckCheck className="size-4" aria-hidden="true" />
              )}
              <span>Mark all as read</span>
            </button>
          )}
        </div>

        {/* Pestañas de filtro All / Unread en el estilo visual de las páginas de lista */}
        {items.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter notifications"
            className="flex items-center gap-6 border-b border-base-300"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "all"}
              onClick={() => {
                setActiveTab("all");
                setVisibleCount(PAGE_SIZE);
              }}
              className={`cursor-pointer border-b-2 pb-3 text-sm font-semibold transition-colors ${
                activeTab === "all"
                  ? "border-primary text-base-content"
                  : "border-transparent text-base-content/60 hover:text-base-content"
              }`}
            >
              All ({items.length})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "unread"}
              onClick={() => {
                setActiveTab("unread");
                setVisibleCount(PAGE_SIZE);
              }}
              className={`cursor-pointer border-b-2 pb-3 text-sm font-semibold transition-colors ${
                activeTab === "unread"
                  ? "border-primary text-base-content"
                  : "border-transparent text-base-content/60 hover:text-base-content"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>
        )}
      </header>

      {error && items.length === 0 ? (
        <ErrorState message={error} onRetry={fetchNotifications} />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title={
            activeTab === "unread"
              ? "No unread notifications"
              : "No notifications yet"
          }
          description={
            activeTab === "unread"
              ? "You are all caught up. Switch to All to review your previous notifications."
              : "When other enthusiasts follow you, like your posts, or ask about your vehicles, they will appear here."
          }
          action={
            activeTab === "unread" && items.length > 0 ? (
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className="btn h-10 rounded-field border border-base-300 bg-base-200 px-4 text-xs font-semibold text-base-content hover:bg-base-300"
              >
                <Bell className="size-4" aria-hidden="true" />
                View all notifications
              </button>
            ) : (
              <Link
                href="/feed"
                className="btn h-10 gap-2 rounded-field border border-base-300 bg-base-200 px-4 text-xs font-semibold text-base-content hover:bg-base-300"
              >
                <Compass className="size-4" aria-hidden="true" />
                Go to Feed
              </Link>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          <section
            aria-label="Notifications list"
            className="flex flex-col gap-3"
          >
            {visibleItems.map((notification) => (
              <NotificationItemCard
                key={notification.id}
                notification={notification}
                isPending={Boolean(pendingIds[notification.id])}
                onSelect={handleSelectNotification}
              />
            ))}
          </section>

          <Pagination
            shown={visibleItems.length}
            total={filteredItems.length}
            hasMore={hasMore}
            label="Load more notifications"
            onLoadMore={() =>
              setVisibleCount((current) => current + PAGE_SIZE)
            }
          />
        </div>
      )}
    </div>
  );
}
