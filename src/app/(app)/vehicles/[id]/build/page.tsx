import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Build and modifications | Speek" };

// Ruta reservada: Daniels la construye en feature/build
export default function BuildAndModificationsPage() {
  return <PagePlaceholder title="Build and modifications" owner="Daniels" branch="feature/build" />;
}
