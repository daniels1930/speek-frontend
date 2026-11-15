import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Add vehicle | Speek" };

// Ruta reservada: Daniels la construye en feature/garage
export default function AddVehiclePage() {
  return <PagePlaceholder title="Add vehicle" owner="Daniels" branch="feature/garage" />;
}
