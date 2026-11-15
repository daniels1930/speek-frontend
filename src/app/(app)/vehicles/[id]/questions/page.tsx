import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Vehicle questions | Speek" };

// Ruta reservada: Daniels la construye en feature/vehicle-questions
export default function VehicleQuestionsPage() {
  return <PagePlaceholder title="Vehicle questions" owner="Daniels" branch="feature/vehicle-questions" />;
}
