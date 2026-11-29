import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LoadingState } from "@/components";
import { VehicleProfileView, vehicleName } from "@/features/garage";
import { getVehicleForPage } from "@/features/garage/server/get-vehicle";

interface VehiclePageProps {
  params: Promise<{ id: string }>;
}

// Título y descripción con los datos del vehículo (para la pestaña y al compartir el enlace)
export async function generateMetadata({
  params,
}: VehiclePageProps): Promise<Metadata> {
  const { id } = await params;
  const vehicle = await getVehicleForPage(id);
  if (!vehicle || vehicle === "error")
    return { title: "Vehicle profile | Speek" };

  const name = vehicleName(vehicle);
  const description =
    vehicle.description ??
    `${vehicle.brand} ${vehicle.model} by @${vehicle.user.username} on Speek`;
  return {
    title: `${name} | Speek`,
    description,
    openGraph: {
      title: name,
      description,
      images: vehicle.photo ? [vehicle.photo] : undefined,
    },
  };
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
