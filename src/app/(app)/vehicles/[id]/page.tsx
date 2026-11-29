import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LoadingState } from "@/components";
import { VehicleProfileView } from "@/features/garage";
import { getVehicleForPage } from "@/features/garage/server/get-vehicle";

// Respaldo: la vista cambia el título por el del vehículo apenas lo carga
export const metadata: Metadata = { title: "Vehicle profile | Speek" };

// Se arma en el cliente con datos del backend: no aplica la validación de navegación instantánea
export const instant = false;

interface VehiclePageProps {
  params: Promise<{ id: string }>;
}

// 09 · Vehicle profile
export default function VehicleProfilePage({ params }: VehiclePageProps) {
  return (
    <Suspense fallback={<LoadingState label="Loading vehicle…" />}>
      <VehicleProfileContent params={params} />
    </Suspense>
  );
}

async function VehicleProfileContent({ params }: VehiclePageProps) {
  const { id } = await params;
  // Si el vehículo no existe se muestra la página 404 de la app
  if ((await getVehicleForPage(id)) === null) notFound();
  return <VehicleProfileView vehicleId={id} />;
}
