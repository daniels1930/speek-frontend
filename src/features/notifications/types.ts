export type NotificationType =
  | "new_follower"
  | "new_comment"
  | "new_like"
  | "question"
  | (string & {});

export type NotificationReferenceType =
  | "user"
  | "post"
  | "question"
  | (string & {});

/** Entidad Notifications devuelta por GET /notifications y PATCH /notifications/:id */
export interface NotificationItem {
  id: string;
  created_at: string;
  user_id: string;
  type: NotificationType;
  reference_type: NotificationReferenceType | null;
  reference_id: string | null;
  message: string;
  is_read: boolean;
}

/** Resuelve destinos directos; las relaciones de seguidores se resuelven desde la vista. */
export function getNotificationHref(
  notification: Pick<
    NotificationItem,
    "type" | "reference_type" | "reference_id"
  >,
): string | null {
  if (!notification.reference_id) return null;

  if (notification.reference_type === "user") {
    // For new_follower, reference_id is the follow relation ID, not a user ID.
    if (notification.type === "new_follower") return null;
    return `/users/${notification.reference_id}`;
  }

  if (notification.reference_type === "post") {
    return `/posts/${notification.reference_id}`;
  }

  // Para "question" el reference_id es el id de la pregunta (no el car_id), por lo que no navega
  return null;
}

export function canNavigateNotification(
  notification: Pick<
    NotificationItem,
    "type" | "reference_type" | "reference_id"
  >,
): boolean {
  if (notification.type === "new_follower") {
    return (
      notification.reference_type === "user" &&
      Boolean(notification.reference_id)
    );
  }
  return Boolean(getNotificationHref(notification));
}
