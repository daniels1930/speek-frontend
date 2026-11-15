import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Followers | Speek" };

// Ruta reservada: Paula la construye en feature/user-profile
export default function FollowersPage() {
  return <PagePlaceholder title="Followers" owner="Paula" branch="feature/user-profile" />;
}
