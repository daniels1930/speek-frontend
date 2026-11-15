import Link from "next/link";
import { Bell } from "lucide-react";

type NotificationBellProps = {
  hasUnread?: boolean;
};

// Campana de la barra. Sofía la conecta al store de notificaciones en feature/notifications
export default function NotificationBell({ hasUnread = false }: NotificationBellProps) {
  return (
    <Link href="/notifications" prefetch={false} aria-label="Notifications" className="btn btn-ghost btn-square relative size-11 lg:size-13">
      <Bell className="size-5" strokeWidth={1.75} />
      {hasUnread && <span className="absolute top-3.5 right-3 size-2 rounded-full bg-accent" />}
    </Link>
  );
}
