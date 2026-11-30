import type { Metadata } from "next";
import CreateGroupForm from "@/features/groups/components/CreateGroupForm";

export const metadata: Metadata = { title: "Create group | Speek" };

// La ruta privada depende de la sesión del usuario.
export const instant = false;

export default function CreateGroupPage() {
  return <CreateGroupForm />;
}
