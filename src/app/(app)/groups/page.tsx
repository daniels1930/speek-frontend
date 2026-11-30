import type { Metadata } from "next";
import GroupsExplorer from "@/features/groups/components/GroupsExplorer";

export const metadata: Metadata = { title: "Groups | Speek" };

// La ruta es privada mientras se completa la navegación instantánea para páginas autenticadas.
export const instant = false;

export default function GroupsPage() {
  return <GroupsExplorer />;
}
