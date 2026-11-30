import type { Metadata } from "next";
import { Suspense } from "react";
import {
  NotificationsSkeleton,
  NotificationsView,
} from "@/features/notifications";

export const metadata: Metadata = { title: "Notifications | Speek" };

export default function NotificationsPage() {
  return (
    <Suspense fallback={<NotificationsSkeleton />}>
      <NotificationsView />
    </Suspense>
  );
}
