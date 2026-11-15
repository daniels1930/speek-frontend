import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Post moderation | Speek" };

// Ruta reservada: Paula la construye en feature/admin-moderation
export default function PostModerationPage() {
  return <PagePlaceholder title="Post moderation" owner="Paula" branch="feature/admin-moderation" />;
}
