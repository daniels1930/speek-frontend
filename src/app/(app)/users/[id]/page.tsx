import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "User profile | Speek" };

// Ruta reservada: Paula la construye en feature/user-profile
export default function UserProfilePage() {
  return <PagePlaceholder title="User profile" owner="Paula" branch="feature/user-profile" />;
}
