import Link from "next/link";
import { Bike, Car } from "lucide-react";
import Avatar from "@/components/avatar";
import { Card } from "@/components/Card";
import CardMedia from "@/components/CardMedia";
import UserProfileLink from "@/components/UserProfileLink";
import type { VehicleSummary } from "@/features/feed/types";

type DiscoverVehicleCardProps = {
  vehicle: VehicleSummary;
};

export default function DiscoverVehicleCard({
  vehicle,
}: DiscoverVehicleCardProps) {
  const TypeIcon = vehicle.type === "moto" ? Bike : Car;
  const vehicleName = [vehicle.brand, vehicle.model, vehicle.generation]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="relative block h-full rounded-xl">
      <Link
        href={`/vehicles/${encodeURIComponent(vehicle.id)}`}
        aria-label={`View ${vehicleName}`}
        className="absolute inset-0 z-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      />
      <Card className="pointer-events-none relative z-10 flex h-full flex-col">
        <CardMedia
          src={vehicle.photo}
          alt={vehicle.name ?? vehicleName}
          type={vehicle.type}
        />
        <div className="flex flex-1 flex-col gap-4 p-5">
          <span className="badge w-fit gap-1.5 rounded-md border-0 bg-base-300 px-2.5 py-3 text-xs font-semibold tracking-wider text-base-content">
            <TypeIcon className="size-3.5" aria-hidden="true" />
            {vehicle.type === "moto" ? "MOTORCYCLE" : "CAR"}
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-xl font-bold tracking-tight text-base-content">
              {vehicle.name ?? vehicleName}
            </h3>
            <p className="text-sm text-base-content/60">
              {[vehicle.brand, vehicle.model, vehicle.year]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <UserProfileLink
            userId={vehicle.user.id}
            className="pointer-events-auto relative z-20 mt-auto flex min-w-0 items-center gap-2.5 hover:underline"
          >
            <Avatar
              name={vehicle.user.name}
              src={vehicle.user.picture}
              size="sm"
            />
            <span className="truncate text-sm text-base-content/70">
              @{vehicle.user.username}
            </span>
          </UserProfileLink>
        </div>
      </Card>
    </div>
  );
}
