"use client";

import { VehicleProfileView } from "@/features/garage";
import VehicleBuild from "./VehicleBuild";

// /vehicles/:id/build: el encabezado del perfil con la pestaña Build abierta
export default function VehicleBuildView({ vehicleId }: { vehicleId: string }) {
  return (
    <VehicleProfileView
      vehicleId={vehicleId}
      section="build"
      renderSection={({ vehicle, isOwner, updatePaint, refresh }) => (
        <VehicleBuild
          vehicle={vehicle}
          isOwner={isOwner}
          onPaintChange={updatePaint}
          onBuildChange={refresh}
        />
      )}
    />
  );
}
