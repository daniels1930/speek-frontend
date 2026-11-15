import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Edit vehicle | Speek" };

// Ruta reservada: Daniels la construye en feature/vehicle-profile
export default function EditVehiclePage() {
  return <PagePlaceholder title="Edit vehicle" owner="Daniels" branch="feature/vehicle-profile" />;
}
