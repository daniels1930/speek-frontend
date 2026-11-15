import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Groups | Speek" };

// Ruta reservada: Diana la construye en feature/groups
export default function GroupsPage() {
  return <PagePlaceholder title="Groups" owner="Diana" branch="feature/groups" />;
}
