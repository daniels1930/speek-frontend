import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Create group | Speek" };

// Ruta reservada: Diana la construye en feature/groups
export default function CreateGroupPage() {
  return <PagePlaceholder title="Create group" owner="Diana" branch="feature/groups" />;
}
