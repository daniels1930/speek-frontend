import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Vehicle profile | Speek" };

// Ruta reservada: Daniels la construye en feature/vehicle-profile
export default function VehicleProfilePage() {
  return <PagePlaceholder title="Vehicle profile" owner="Daniels" branch="feature/vehicle-profile" />;
}
