"use client";

import {
  Bell,
  ChevronRight,
  Heart,
  HelpCircle,
  MessageSquare,
  UserPlus,
} from "lucide-react";
import { Card } from "@/components/Card";
import { timeAgo } from "@/shared/lib/time";
import {
  canNavigateNotification,
  type NotificationItem,
  type NotificationType,
} from "../types";

interface NotificationItemCardProps {
  notification: NotificationItem;
  isPending?: boolean;
  onSelect: (notification: NotificationItem) => void;
}

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case "new_follower":
      return {
        Icon: UserPlus,
        colorClass: "text-info bg-info/10 border-info/30",
      };
    case "new_comment":
      return {
        Icon: MessageSquare,
        colorClass: "text-primary bg-primary/10 border-primary/30",
      };
    case "new_like":
      return {
        Icon: Heart,
        colorClass: "text-error bg-error/10 border-error/30",
      };
    case "question":
      return {
        Icon: HelpCircle,
        colorClass: "text-warning bg-warning/10 border-warning/30",
      };
    default:
      return {
        Icon: Bell,
        colorClass: "text-base-content/80 bg-base-300 border-base-300",
      };
  }
}

// Tarjeta de una notificación individual: icono según type, mensaje, tiempo relativo y punto naranja (accent) si no está leída
export default function NotificationItemCard({
  notification,
  isPending = false,
  onSelect,
}: NotificationItemCardProps) {
  const { Icon, colorClass } = getNotificationIcon(notification.type);
  const isUnread = !notification.is_read;
  const canNavigate = canNavigateNotification(notification);
  const isInteractive = isUnread || canNavigate;

  return (
    <Card
      className={`transition-colors ${
        isUnread
          ? "border-base-300 bg-base-200 hover:border-primary/40"
          : "border-base-300/70 bg-base-200/60 hover:border-base-300"
      } ${isPending ? "opacity-70" : ""}`}
    >
      <button
        type="button"
        disabled={isPending}
        onClick={() => onSelect(notification)}
        className={`flex w-full items-center justify-between gap-4 p-4 text-left focus-visible:outline-none ${
          isInteractive ? "cursor-pointer" : "cursor-default"
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-full border ${colorClass}`}
          >
            <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p
              className={`text-sm leading-snug ${
                isUnread
                  ? "font-semibold text-base-content"
                  : "font-normal text-base-content/75"
              }`}
            >
              {notification.message}
            </p>

            <span className="text-xs text-base-content/55">
              {timeAgo(notification.created_at)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {isPending ? (
            <span className="loading loading-spinner loading-xs text-accent" />
          ) : (
            isUnread && (
              <span
                aria-label="Unread notification"
                className="size-2.5 rounded-full bg-accent"
              />
            )
          )}

          {canNavigate && (
            <ChevronRight
              className="size-4 text-base-content/45"
              aria-hidden="true"
            />
          )}
        </div>
      </button>
    </Card>
  );
}
