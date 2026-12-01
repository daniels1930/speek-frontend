import { Bike, Car, Heart } from "lucide-react";
import Avatar from "@/components/avatar";
import { Card } from "@/components/Card";
import CardMedia from "@/components/CardMedia";
import UserProfileLink from "@/components/UserProfileLink";
import type { VehicleSummary } from "../types";

interface VehicleCardProps {
  /** Datos del vehículo a mostrar */
  vehicle: VehicleSummary;
  /** Estado visual opcional del botón Follow (no existe en el payload de Car) */
  isFollowing?: boolean;
  /** Se ejecuta al hacer clic en el botón Follow */
  onFollow?: (vehicle: VehicleSummary) => void;
  /** Se ejecuta al hacer clic en el cuerpo de la tarjeta para abrir el detalle */
  onOpen?: (vehicle: VehicleSummary) => void;
}

export default function VehicleCard({
  vehicle,
  isFollowing = false,
  onFollow,
  onOpen,
}: VehicleCardProps) {
  const isMoto = vehicle.type === "moto";
  const TypeIcon = isMoto ? Bike : Car;
  const typeLabel = isMoto ? "MOTORCYCLE" : "CAR";

  // Total de modificaciones desde la relación del backend o la prop opcional
  const modsTotal = vehicle.modifications?.length ?? vehicle.mods_count;

  // Línea de contexto: stage · N mods · ciudad (solo muestra los datos presentes)
  const metaParts = [
    vehicle.stage,
    modsTotal !== undefined ? `${modsTotal} mods` : null,
    vehicle.city,
  ].filter(Boolean);

  // Línea de specs: potence · torque (o motor/traction) · transmission
  const specsParts = [
    vehicle.potence,
    vehicle.torque ?? vehicle.motor ?? vehicle.traction,
    vehicle.transmission,
  ].filter(Boolean);

  // En el backend findFeatured devuelve saves_count; permitimos likes_count si se pasa
  const likesOrSaves = vehicle.likes_count ?? vehicle.saves_count ?? 0;

  return (
    <Card className="flex w-full flex-col">
      <div
        onClick={() => onOpen?.(vehicle)}
        className={`flex flex-1 flex-col ${onOpen ? "cursor-pointer" : ""}`}
      >
        <CardMedia
          src={vehicle.photo}
          alt={`${vehicle.brand} ${vehicle.model}`}
          type={vehicle.type}
        />

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div>
            <span className="badge gap-1.5 rounded-md border-0 bg-base-300 px-2.5 py-3 text-xs font-semibold tracking-wider text-base-content">
              <TypeIcon className="size-3.5" />
              {typeLabel}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <p className="text-sm text-base-content/70">{vehicle.brand}</p>
            <h3 className="font-display text-2xl font-bold tracking-tight text-base-content">
              {[vehicle.model, vehicle.year].filter(Boolean).join(" · ")}
            </h3>
          </div>

          {metaParts.length > 0 && (
            <p className="text-sm text-base-content/60">
              {metaParts.join(" · ")}
            </p>
          )}

          {specsParts.length > 0 && (
            <p className="font-display text-sm font-medium tracking-wide text-base-content/90">
              {specsParts.join(" · ")}
            </p>
          )}
        </div>
      </div>

      {/* Fila inferior: dueño, botón Follow y contador de likes */}
      <div className="flex items-center justify-between gap-3 border-t border-base-300 px-5 py-3.5">
        <UserProfileLink
          userId={vehicle.user.id}
          onClick={(event) => event.stopPropagation()}
          className="flex min-w-0 items-center gap-2.5 hover:underline"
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

        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => onFollow?.(vehicle)}
            className="btn btn-outline btn-sm h-9 rounded-lg border-base-300 bg-base-300/40 px-4 text-sm font-semibold text-base-content hover:bg-base-300"
          >
            {isFollowing ? "Following" : "Follow"}
          </button>

          <span className="flex items-center gap-1.5 text-sm text-base-content/80">
            <Heart className="size-4" />
            {likesOrSaves}
          </span>
        </div>
      </div>
    </Card>
  );
}
