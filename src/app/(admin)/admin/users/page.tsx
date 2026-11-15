import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Users and roles | Speek" };

// Ruta reservada: Paula la construye en feature/admin-users
export default function UsersAndRolesPage() {
  return <PagePlaceholder title="Users and roles" owner="Paula" branch="feature/admin-users" />;
}
