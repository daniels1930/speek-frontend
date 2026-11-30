import type { Metadata } from "next";
import { DreamGarageView } from "@/features/dream-garage";

export const metadata: Metadata = { title: "Dream Garage | Speek" };

// 13 · Dream Garage: los vehículos de la comunidad que guardé
export default function DreamGaragePage() {
  return <DreamGarageView />;
}
