import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LoadingState } from "@/components";
import { getVehicleForPage } from "@/features/garage/server/get-vehicle";
import { VehicleQuestionsView } from "@/features/questions";

// Respaldo: la vista cambia el título por el del vehículo apenas lo carga
export const metadata: Metadata = { title: "Vehicle questions | Speek" };

// Se arma en el cliente con datos del backend: no aplica la validación de navegación instantánea
export const instant = false;

interface QuestionsPageProps {
  params: Promise<{ id: string }>;
}

// 10 · Questions
export default function QuestionsPage({ params }: QuestionsPageProps) {
  return (
    <Suspense fallback={<LoadingState label="Loading questions…" />}>
      <QuestionsContent params={params} />
    </Suspense>
  );
}

async function QuestionsContent({ params }: QuestionsPageProps) {
  const { id } = await params;
  if ((await getVehicleForPage(id)) === null) notFound();
  return <VehicleQuestionsView vehicleId={id} />;
}
