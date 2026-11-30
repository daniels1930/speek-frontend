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

/** Resuelve la ruta de destino según reference_type y reference_id */
export function getNotificationHref(
  notification: Pick<NotificationItem, "reference_type" | "reference_id">,
): string | null {
  if (!notification.reference_id) return null;

  if (notification.reference_type === "user") {
    return `/users/${notification.reference_id}`;
  }

  if (notification.reference_type === "post") {
    return `/posts/${notification.reference_id}`;
  }

  // Para "question" el reference_id es el id de la pregunta (no el car_id), por lo que no navega
  return null;
}
