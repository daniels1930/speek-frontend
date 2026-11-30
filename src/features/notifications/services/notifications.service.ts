import { api } from "@/shared/lib/api";
import type { NotificationItem } from "../types";

export const notificationsService = {
  /** GET /notifications (o ?is_read=false si onlyUnread es true) */
  getAll(onlyUnread = false): Promise<NotificationItem[]> {
    const query = onlyUnread ? "?is_read=false" : "";
    return api.get<NotificationItem[]>(`/notifications${query}`);
  },

  /** PATCH /notifications/:id con { is_read: true } */
  markAsRead(id: string): Promise<NotificationItem> {
    return api.patch<NotificationItem>(
      `/notifications/${encodeURIComponent(id)}`,
      { is_read: true },
    );
  },

  /** DELETE /notifications/:id */
  remove(id: string): Promise<void> {
    return api.delete<void>(`/notifications/${encodeURIComponent(id)}`);
  },
};
