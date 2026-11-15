import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Notifications | Speek" };

// Ruta reservada: Sofía la construye en feature/notifications
export default function NotificationsPage() {
  return <PagePlaceholder title="Notifications" owner="Sofía" branch="feature/notifications" />;
}
