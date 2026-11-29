import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { GarageVehicle, VehicleStats } from "../types";
import { vehicleLine, vehicleName, vehicleSpecs } from "../utils";
import ColorDot from "./ColorDot";
import VehicleOptionsMenu from "./VehicleOptionsMenu";
import VehiclePhoto from "./VehiclePhoto";
import { MainBadge, VehicleTypeBadge } from "./VehicleTypeBadge";

interface MainVehicleCardProps {
  vehicle: GarageVehicle;
  /** null mientras cargan (se muestra "–") */
  stats: VehicleStats | null;
  onEdit: () => void;
  onDelete: () => void;
}

// Tarjeta horizontal del vehículo principal (Figma: Card · Type=Garage main)
export default function MainVehicleCard({ vehicle, stats, onEdit, onDelete }: MainVehicleCardProps) {
  const name = vehicleName(vehicle);
  const specs = vehicleSpecs(vehicle);
  const statItems = [
    { label: "Installed", value: stats?.installed },
    { label: "Planned", value: stats?.planned },
    { label: "Photos", value: stats?.photos },
  ];

  return (
    <article className="glow flex flex-col rounded-box border border-white/16 bg-base-200 shadow-[0_1px_2px_rgb(0_0_0/0.6),0_4px_12px_-2px_rgb(0_0_0/0.6)] lg:flex-row">
      <VehiclePhoto
        src={vehicle.photo}
        alt={name}
        className="aspect-video w-full rounded-t-box lg:aspect-auto lg:h-auto lg:min-h-101 lg:flex-1 lg:rounded-tr-none lg:rounded-l-box"
      />

      <div className="flex flex-col gap-4 p-6 lg:w-130 lg:shrink-0 lg:p-10">
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2">
            <MainBadge />
            <VehicleTypeBadge type={vehicle.type} />
          </div>
          <VehicleOptionsMenu vehicleName={name} isMain onEdit={onEdit} onSetMain={() => {}} onDelete={onDelete} />
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-display text-[32px] leading-10 font-semibold uppercase">{name}</h2>
          <div className="flex items-center gap-2">
            <p className="text-lg leading-7 text-base-content/70">{vehicleLine(vehicle)}</p>
            <ColorDot color={vehicle.color} />
          </div>
          {specs && <p className="font-display text-[13px] leading-5 font-medium tracking-[0.52px] uppercase">{specs}</p>}
        </div>

        <dl className="flex gap-8">
          {statItems.map((item) => (
            <div key={item.label} className="flex flex-col-reverse">
              <dt className="text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70">{item.label}</dt>
              <dd className="text-xl leading-7 font-semibold">{item.value ?? "–"}</dd>
            </div>
          ))}
        </dl>

        <Link
          href={`/vehicles/${vehicle.id}`}
          className="btn h-13 w-fit gap-2 rounded-field border-base-300 bg-base-content/6 px-5 text-[15px] leading-5 font-semibold tracking-[0.01em] text-base-content shadow-none hover:bg-base-content/16 active:scale-[0.98]"
        >
          View vehicle
          <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
