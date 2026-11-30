"use client";

import { VehicleProfileView } from "@/features/garage";
import VehicleQuestions from "./VehicleQuestions";

// /vehicles/:id/questions: el encabezado del perfil con la pestaña Questions abierta
export default function VehicleQuestionsView({
  vehicleId,
}: {
  vehicleId: string;
}) {
  return (
    <VehicleProfileView
      vehicleId={vehicleId}
      section="questions"
      renderSection={({ vehicle, isOwner }) => (
        <VehicleQuestions vehicle={vehicle} isOwner={isOwner} />
      )}
    />
  );
}
