import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "My Garage | Speek" };

// Ruta reservada: Daniels la construye en feature/garage
export default function MyGaragePage() {
  return <PagePlaceholder title="My Garage" owner="Daniels" branch="feature/garage" />;
}
