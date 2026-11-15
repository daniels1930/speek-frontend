import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Edit profile | Speek" };

// Ruta reservada: Paula la construye en feature/user-profile
export default function EditProfilePage() {
  return <PagePlaceholder title="Edit profile" owner="Paula" branch="feature/user-profile" />;
}
