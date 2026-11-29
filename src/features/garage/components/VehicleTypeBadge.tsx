import { Car, Motorbike } from "lucide-react";
import type { VehicleType } from "../types";

// Badge Car / Motorcycle con su ícono (Figma: Type badge)
export function VehicleTypeBadge({ type }: { type: VehicleType }) {
  const isMoto = type === "moto";
  const Icon = isMoto ? Motorbike : Car;

  return (
    <span className="flex h-6 items-center gap-1 rounded-selector bg-base-content/24 px-2 text-xs leading-4 font-semibold tracking-[0.96px] uppercase">
      <Icon className="size-4" strokeWidth={1.5} aria-hidden="true" />
      {isMoto ? "Motorcycle" : "Car"}
    </span>
  );
}

// Badge rojo del vehículo principal (Figma: Main badge)
export function MainBadge() {
  return (
    <span className="flex h-6 items-center rounded-selector bg-primary px-2 text-xs leading-4 font-semibold tracking-[0.96px] text-primary-content uppercase">
      Main
    </span>
  );
}
