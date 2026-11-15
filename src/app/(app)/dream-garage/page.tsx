import type { Metadata } from "next";
import { PagePlaceholder } from "@/components";

export const metadata: Metadata = { title: "Dream Garage | Speek" };

// Ruta reservada: Daniels la construye en feature/dream-garage
export default function DreamGaragePage() {
  return <PagePlaceholder title="Dream Garage" owner="Daniels" branch="feature/dream-garage" />;
}
