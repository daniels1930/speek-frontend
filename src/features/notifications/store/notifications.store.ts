import { create } from "zustand";
import {
  createJSONStorage,
  devtools,
  persist,
  type StateStorage,
} from "zustand/middleware";
import { useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { notificationsService } from "../services/notifications.service";
import type { NotificationItem } from "../types";

const NOTIFICATIONS_STORAGE_KEY = "speek_notifications";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const safeLocalStorage = createJSONStorage(() =>
  typeof window !== "undefined" ? window.localStorage : noopStorage,
);

type PersistedNotifications = {
  unreadCount: number;
};

function countUnread(items: NotificationItem[]): number {
  return items.reduce((acc, item) => acc + (item.is_read ? 0 : 1), 0);
}

export type NotificationsState = {
  /** Lista de notificaciones cargada desde el backend (no se persiste en localStorage) */
  items: NotificationItem[];
  /** Cantidad de notificaciones no leídas (único campo persistido para mostrar el punto en la campana al instante) */
  unreadCount: number;
  /** True cuando Zustand ya rehidrató unreadCount desde localStorage */
  hasHydrated: boolean;
  /** True mientras GET /notifications está cargando */
  isLoading: boolean;
  /** True si ya se consultó GET /notifications al menos una vez en la sesión actual */
  hasSynced: boolean;
  /** Mensaje de error si falla GET /notifications */
  error: string | null;
  /** Mapa de IDs con PATCH /notifications/:id en curso para evitar dobles clics */
  pendingIds: Record<string, boolean>;
  /** True mientras se están marcando todas como leídas */
  isMarkingAll: boolean;

  /** Carga la lista de notificaciones del backend y actualiza unreadCount */
  fetchNotifications: () => Promise<void>;
  /** Marca una notificación como leída en el backend (PATCH /notifications/:id) */
  markAsRead: (id: string) => Promise<boolean>;
  /** Marca todas las no leídas usando Promise.allSettled y recalcula unreadCount con las que sí funcionaron */
  markAllAsRead: () => Promise<void>;
  /** Vacía la lista y el contador (se invoca automáticamente al cerrar o expirar sesión) */
  clear: () => void;
  setHasHydrated: (hydrated: boolean) => void;
};

/**
 * Store global de notificaciones (Zustand + persist + devtools).
 * Persiste únicamente `{ unreadCount }` en localStorage bajo `"speek_notifications"`
 * para que la campana de la barra muestre el punto naranja al instante; la lista `items`
 * siempre se pide fresca al backend (`GET /notifications`).
 *
 * Cómo usarlo:
 * ```ts
 * import {
 *   useNotificationsStore,
 *   selectNotifications,
 *   selectUnreadCount,
 *   selectHasUnread,
 *   selectFetchNotifications,
 *   selectMarkAsRead,
 *   selectMarkAllAsRead,
 * } from "@/features/notifications";
 *
 * const notifications = useNotificationsStore(selectNotifications);
 * const unreadCount = useNotificationsStore(selectUnreadCount);
 * const hasUnread = useNotificationsStore(selectHasUnread);
 * ```
 */
export const useNotificationsStore = create<NotificationsState>()(
  devtools(
    persist(
      (set, get) => ({
        items: [],
        unreadCount: 0,
        hasHydrated: false,
        isLoading: false,
        hasSynced: false,
        error: null,
        pendingIds: {},
        isMarkingAll: false,

        fetchNotifications: async () => {
          if (!useSessionStore.getState().isAuthenticated) {
            set(
              { isLoading: false, hasSynced: true, error: null },
              false,
              "notifications/skipUnauth",
            );
            return;
          }

          set({ isLoading: true, error: null }, false, "notifications/fetchStart");
          try {
            const list = await notificationsService.getAll();
            const safeList = Array.isArray(list) ? list : [];
            set(
              {
                items: safeList,
                unreadCount: countUnread(safeList),
                isLoading: false,
                hasSynced: true,
                error: null,
              },
              false,
              "notifications/fetchSuccess",
            );
          } catch (err) {
            const message =
              err instanceof Error
                ? err.message
                : "Could not load your notifications. Please try again.";
            set(
              { isLoading: false, hasSynced: true, error: message },
              false,
              "notifications/fetchError",
            );
          }
        },

        markAsRead: async (id) => {
          const target = get().items.find((item) => item.id === id);
          if (!target || target.is_read) return true;
          if (get().pendingIds[id]) return false;

          set(
            (state) => ({
              pendingIds: { ...state.pendingIds, [id]: true },
            }),
            false,
            "notifications/markReadPending",
          );

          try {
            const updated = await notificationsService.markAsRead(id);
            set(
              (state) => {
                const nextItems = state.items.map((item) =>
                  item.id === id
                    ? { ...item, is_read: updated?.is_read ?? true }
                    : item,
                );
                const nextPending = { ...state.pendingIds };
                delete nextPending[id];
                return {
                  items: nextItems,
                  unreadCount: countUnread(nextItems),
                  pendingIds: nextPending,
                };
              },
              false,
              "notifications/markReadSuccess",
            );
            return true;
          } catch (err) {
            set(
              (state) => {
                const nextPending = { ...state.pendingIds };
                delete nextPending[id];
                return { pendingIds: nextPending };
              },
              false,
              "notifications/markReadError",
            );

            const message =
              err instanceof Error
                ? err.message
                : "Could not mark notification as read.";
            useToastStore.getState().show(message, "error");
            return false;
          }
        },

        markAllAsRead: async () => {
          if (get().isMarkingAll) return;
          const unreadItems = get().items.filter((item) => !item.is_read);
          if (unreadItems.length === 0) return;

          set({ isMarkingAll: true }, false, "notifications/markAllStart");

          const results = await Promise.allSettled(
            unreadItems.map((item) => notificationsService.markAsRead(item.id)),
          );

          const succeededIds = new Set<string>();
          let failedCount = 0;

          results.forEach((result, index) => {
            if (result.status === "fulfilled") {
              succeededIds.add(unreadItems[index].id);
            } else {
              failedCount += 1;
            }
          });

          set(
            (state) => {
              const nextItems = state.items.map((item) =>
                succeededIds.has(item.id) ? { ...item, is_read: true } : item,
              );
              return {
                items: nextItems,
                unreadCount: countUnread(nextItems),
                isMarkingAll: false,
              };
            },
            false,
            "notifications/markAllSettled",
          );

          if (failedCount > 0) {
            useToastStore
              .getState()
              .show(
                `Could not mark ${failedCount} notification${failedCount === 1 ? "" : "s"} as read.`,
                "error",
              );
          } else {
            useToastStore
              .getState()
              .show("All notifications marked as read", "success");
          }
        },

        clear: () => {
          set(
            {
              items: [],
              unreadCount: 0,
              error: null,
              pendingIds: {},
              isMarkingAll: false,
              hasSynced: false,
            },
            false,
            "notifications/clear",
          );
        },

        setHasHydrated: (hydrated) => {
          set(
            { hasHydrated: hydrated },
            false,
            "notifications/setHasHydrated",
          );
        },
      }),
      {
        name: NOTIFICATIONS_STORAGE_KEY,
        storage: safeLocalStorage,
        // Guarda únicamente unreadCount para no dejar una lista vieja en localStorage
        partialize: (state): PersistedNotifications => ({
          unreadCount: state.unreadCount,
        }),
        onRehydrateStorage: () => (state) => {
          if (typeof window === "undefined") return;
          if (state) {
            state.setHasHydrated(true);
          } else {
            useNotificationsStore.setState({ hasHydrated: true });
          }
        },
      },
    ),
    {
      name: "NotificationsStore",
      enabled: process.env.NODE_ENV !== "production",
    },
  ),
);

// Vacía automáticamente las notificaciones cuando la sesión se cierra o expira
if (typeof window !== "undefined") {
  useSessionStore.subscribe((state, prevState) => {
    if (prevState.isAuthenticated && !state.isAuthenticated) {
      useNotificationsStore.getState().clear();
    }
  });
}

// Selectores para evitar re-renders innecesarios al suscribirse a useNotificationsStore(...)
export const selectNotifications = (
  state: NotificationsState,
): NotificationItem[] => state.items;
export const selectUnreadCount = (state: NotificationsState): number =>
  state.unreadCount;
export const selectHasUnread = (state: NotificationsState): boolean =>
  state.unreadCount > 0;
export const selectNotificationsHasHydrated = (
  state: NotificationsState,
): boolean => state.hasHydrated;
export const selectNotificationsIsLoading = (
  state: NotificationsState,
): boolean => state.isLoading;
export const selectNotificationsHasSynced = (
  state: NotificationsState,
): boolean => state.hasSynced;
export const selectNotificationsError = (
  state: NotificationsState,
): string | null => state.error;
export const selectNotificationsPendingIds = (
  state: NotificationsState,
): Record<string, boolean> => state.pendingIds;
export const selectIsMarkingAll = (state: NotificationsState): boolean =>
  state.isMarkingAll;
export const selectFetchNotifications = (
  state: NotificationsState,
): NotificationsState["fetchNotifications"] => state.fetchNotifications;
export const selectMarkAsRead = (
  state: NotificationsState,
): NotificationsState["markAsRead"] => state.markAsRead;
export const selectMarkAllAsRead = (
  state: NotificationsState,
): NotificationsState["markAllAsRead"] => state.markAllAsRead;
export const selectClearNotifications = (
  state: NotificationsState,
): NotificationsState["clear"] => state.clear;
