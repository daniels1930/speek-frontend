import type { Metadata } from "next";
import GroupDetailView from "@/features/groups/components/GroupDetailView";

export const metadata: Metadata = { title: "Group | Speek" };

// La ruta privada depende de la sesión del usuario.
export const instant = false;

export default async function GroupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <GroupDetailView groupId={id} />;
}
