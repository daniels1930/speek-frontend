import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Access denied | Speek" };

// Ruta reservada: Paula la construye en feature/admin-moderation
export default function AccessDeniedPage() {
  return <PagePlaceholder title="Access denied" owner="Paula" branch="feature/admin-moderation" />;
}
