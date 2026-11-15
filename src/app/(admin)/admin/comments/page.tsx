import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Comment moderation | Speek" };

// Ruta reservada: Paula la construye en feature/admin-moderation
export default function CommentModerationPage() {
  return <PagePlaceholder title="Comment moderation" owner="Paula" branch="feature/admin-moderation" />;
}
