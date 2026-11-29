import Link from "next/link";
import type { GarageVehicle } from "../types";
import { vehicleLine, vehicleName, vehicleSpecs } from "../utils";
import ColorDot from "./ColorDot";
import VehicleOptionsMenu from "./VehicleOptionsMenu";
import VehiclePhoto from "./VehiclePhoto";
import { VehicleTypeBadge } from "./VehicleTypeBadge";

interface GarageVehicleCardProps {
  vehicle: GarageVehicle;
  onEdit: () => void;
  onSetMain: () => void;
  onDelete: () => void;
}

// Tarjeta de los otros vehículos (Figma: Card · Type=Garage). La foto y el nombre llevan al perfil
export default function GarageVehicleCard({ vehicle, onEdit, onSetMain, onDelete }: GarageVehicleCardProps) {
  const name = vehicleName(vehicle);
  const specs = vehicleSpecs(vehicle);

  return (
    <article className="glow flex flex-col rounded-box border border-white/16 bg-base-200 shadow-[0_1px_2px_rgb(0_0_0/0.6),0_4px_12px_-2px_rgb(0_0_0/0.6)]">
      <Link href={`/vehicles/${vehicle.id}`} aria-label={`View ${name}`}>
        <VehiclePhoto src={vehicle.photo} alt={name} className="aspect-video w-full rounded-t-box" />
      </Link>

      <div className="flex flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2">
            <VehicleTypeBadge type={vehicle.type} />
          </div>
          <VehicleOptionsMenu vehicleName={name} isMain={false} onEdit={onEdit} onSetMain={onSetMain} onDelete={onDelete} />
        </div>

        <div className="flex flex-col gap-1">
          <Link href={`/vehicles/${vehicle.id}`} className="font-display text-2xl leading-[30px] font-semibold hover:underline">
            {name}
          </Link>
          <div className="flex items-center gap-2">
            <p className="text-sm leading-5 text-base-content/70">{vehicleLine(vehicle)}</p>
            <ColorDot color={vehicle.color} />
          </div>
          {specs && <p className="font-display text-[13px] leading-5 font-medium tracking-[0.52px] uppercase">{specs}</p>}
        </div>
      </div>
    </article>
  );
}
