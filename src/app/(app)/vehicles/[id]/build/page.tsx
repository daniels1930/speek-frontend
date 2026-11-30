import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LoadingState } from "@/components";
import { VehicleBuildView } from "@/features/build";
import { getVehicleForPage } from "@/features/garage/server/get-vehicle";

// Respaldo: la vista cambia el título por el del vehículo apenas lo carga
export const metadata: Metadata = { title: "Build | Speek" };

// Se arma en el cliente con datos del backend: no aplica la validación de navegación instantánea
export const instant = false;

interface BuildPageProps {
  params: Promise<{ id: string }>;
}

// 11 · Build
export default function BuildPage({ params }: BuildPageProps) {
  return (
    <Suspense fallback={<LoadingState label="Loading build…" />}>
      <BuildContent params={params} />
    </Suspense>
  );
}

async function BuildContent({ params }: BuildPageProps) {
  const { id } = await params;
  if ((await getVehicleForPage(id)) === null) notFound();
  return <VehicleBuildView vehicleId={id} />;
}
