import { Bike, Car, Heart, Wrench } from "lucide-react";
import Avatar from "@/components/avatar";
import { Card } from "@/components/Card";
import CardMedia from "@/components/CardMedia";
import UserProfileLink from "@/components/UserProfileLink";
import type { BuildSummary } from "../types";

interface BuildCardProps {
  //Datos del proyecto (build) a mostrar 
  build: BuildSummary;
  //Posición en el ranking de populares (ej. 1 se muestra como #01) 
  rank?: number;
  onOpen?: (build: BuildSummary) => void;
}

//  2400 -> "2,4 k"
function formatCompactCount(count: number): string {
  if (count < 1000) return String(count);
  const thousands = (count / 1000).toFixed(1).replace(/\.0$/, "");
  return `${thousands.replace(".", ",")} k`;
}

export default function BuildCard({ build, rank, onOpen }: BuildCardProps) {
  const isMoto = build.type === "moto";
  const TypeIcon = isMoto ? Bike : Car;
  const typeLabel = isMoto ? "MOTORCYCLE" : "CAR";

  // Calcula instaladas desde modifications (status === 'installed') o usa la prop opcional
  const installedCount =
    build.installed_count ??
    build.modifications?.filter((mod) => mod.status === "installed").length ??
    0;

  // Total de modificaciones del proyecto (instaladas + planeadas)
  const totalModifications =
    build.modifications_count ?? build.modifications?.length ?? installedCount;

  // Línea de vehículo: marca + modelo + generación · año
  const vehicleTitle = [build.brand, build.model, build.generation]
    .filter(Boolean)
    .join(" ");
  const vehicleLine = [vehicleTitle, build.year].filter(Boolean).join(" · ");

  // Formatea el número de ranking a dos dígitos (#01, #02...)
  const rankLabel =
    rank !== undefined ? `#${String(rank).padStart(2, "0")}` : null;

  return (
    <Card className="flex w-full flex-col">
      <div
        onClick={() => onOpen?.(build)}
        className={`flex flex-1 flex-col ${onOpen ? "cursor-pointer" : ""}`}
      >
        <CardMedia
          src={build.photo}
          alt={build.name ?? vehicleTitle}
          type={build.type}
          overlay={
            rankLabel && (
              <span className="font-display text-sm font-medium tracking-wider text-base-content/90">
                {rankLabel}
              </span>
            )
          }
        />

        <div className="flex flex-1 flex-col gap-3 p-5">
          {/* Etiquetas de tipo de vehículo y modificaciones instaladas */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge gap-1.5 rounded-md border-0 bg-base-300 px-2.5 py-3 text-xs font-semibold tracking-wider text-base-content">
              <TypeIcon className="size-3.5" />
              {typeLabel}
            </span>

            <span className="badge gap-1.5 rounded-md border border-success/50 bg-success/10 px-2.5 py-3 text-xs font-semibold tracking-wider text-base-content">
              <span className="size-2 rounded-full bg-success" />
              {installedCount} INSTALLED
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h3 className="font-display text-2xl font-bold tracking-tight text-base-content">
              {build.name ?? vehicleTitle}
            </h3>
            <p className="text-sm text-base-content/60">{vehicleLine}</p>
          </div>

          {/* Dueño del proyecto */}
          <UserProfileLink
            userId={build.user.id}
            onClick={(event) => event.stopPropagation()}
            className="mt-1 flex items-center gap-2.5 hover:underline"
          >
            <Avatar
              name={build.user.name}
              src={build.user.picture}
              size="sm"
            />
            <span className="truncate text-sm text-base-content/70">
              @{build.user.username}
            </span>
          </UserProfileLink>
        </div>

        {/* Fila inferior: total de modificaciones y likes */}
        <div className="flex items-center justify-between gap-3 border-t border-base-300 px-5 py-3.5">
          <span className="flex items-center gap-2 font-display text-xs font-semibold tracking-wider text-base-content/90">
            <Wrench className="size-4 text-base-content/80" />
            {totalModifications} MODIFICATIONS
          </span>

          <span className="flex items-center gap-1.5 text-sm text-base-content/80">
            <Heart className="size-4" />
            {formatCompactCount(build.likes_count)}
          </span>
        </div>
      </div>
    </Card>
  );
}
