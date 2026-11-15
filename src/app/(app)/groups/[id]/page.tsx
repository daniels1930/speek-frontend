import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Group | Speek" };

// Ruta reservada: Diana la construye en feature/groups
export default function GroupPage() {
  return <PagePlaceholder title="Group" owner="Diana" branch="feature/groups" />;
}
