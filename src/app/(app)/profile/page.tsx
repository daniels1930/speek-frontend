import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "My profile | Speek" };

// Ruta reservada: Paula la construye en feature/user-profile
export default function MyProfilePage() {
  return <PagePlaceholder title="My profile" owner="Paula" branch="feature/user-profile" />;
}
