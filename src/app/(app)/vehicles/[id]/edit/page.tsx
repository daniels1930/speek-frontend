import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components";
import { EditVehicleView } from "@/features/garage";

export const metadata: Metadata = { title: "Edit vehicle | Speek" };

// Página privada que se arma en el cliente: no aplica la validación de navegación instantánea
export const instant = false;

interface EditVehiclePageProps {
  params: Promise<{ id: string }>;
}

// 08 · Edit vehicle (solo el dueño)
export default function EditVehiclePage({ params }: EditVehiclePageProps) {
  return (
    <Suspense fallback={<LoadingState label="Loading vehicle…" />}>
      <EditVehicleContent params={params} />
    </Suspense>
  );
}

async function EditVehicleContent({ params }: EditVehiclePageProps) {
  const { id } = await params;
  return <EditVehicleView vehicleId={id} />;
}
