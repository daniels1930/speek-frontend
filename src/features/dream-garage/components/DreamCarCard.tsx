import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";
import { Avatar } from "@/components";
import ColorDot from "@/features/garage/components/ColorDot";
import VehiclePhoto from "@/features/garage/components/VehiclePhoto";
import { vehicleName } from "@/features/garage/utils";
import { timeAgo } from "@/shared/lib/time";
import type { DreamEntry } from "../types";
import SaveHeart from "./SaveHeart";

interface DreamCarCardProps {
  entry: DreamEntry;
  /** null = sin corazón (es un vehículo mío) */
  saved: boolean | null;
  onToggleSave: () => void;
  busy?: boolean;
}

// "Porsche · 911 GT3 RS · 2023"
export function dreamLine(car: DreamEntry["car"]) {
  return [car.brand, car.model, car.year].filter(Boolean).join(" · ");
}

// Figma: Dream car card (Grid). Foto a sangre con el nombre encima y el dueño debajo.
// Al pasar el mouse se levanta, el borde se pone primary y aparece "View build"
export default function DreamCarCard({
  entry,
  saved,
  onToggleSave,
  busy,
}: DreamCarCardProps) {
  const { car } = entry;
  const name = vehicleName(car);

  return (
    <article className="group flex flex-col gap-3 pt-1.5">
      <div className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden rounded-box border border-transparent p-4 transition duration-300 group-hover:-translate-y-1 group-hover:border-primary group-hover:shadow-[0_16px_32px_-12px_rgb(232_0_28/0.35)]">
        <VehiclePhoto
          src={car.photo}
          alt=""
          className="absolute! inset-0 transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.7)_0%,transparent_22%,transparent_50%,var(--color-base-100)_100%)]"
        />
        {/* Toda la foto lleva al vehículo; el corazón queda por encima */}
        <Link
          href={`/vehicles/${car.id}`}
          className="absolute inset-0 z-[1]"
          aria-label={`View ${name}`}
        />

        <div className="relative flex items-start justify-between">
          <span className="flex items-center gap-1 rounded-full bg-black/70 px-3 py-1 text-sm leading-5 font-semibold tracking-[0.14px] backdrop-blur-[6px]">
            <Wrench
              size={16}
              strokeWidth={1.5}
              aria-hidden
              className="text-primary"
            />
            {car.mods_count} {car.mods_count === 1 ? "mod" : "mods"}
          </span>
          {saved !== null && (
            <SaveHeart
              saved={saved}
              onClick={onToggleSave}
              label={name}
              disabled={busy}
            />
          )}
        </div>

        <div className="pointer-events-none relative flex items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="truncate text-xl leading-7 font-semibold">{name}</h3>
            <p className="flex items-center gap-2 text-sm leading-5 text-base-content/70">
              <span className="truncate">{dreamLine(car)}</span>
              <ColorDot color={car.color} />
            </p>
          </div>
          <Link
            href={`/vehicles/${car.id}/build`}
            tabIndex={-1}
            className="pointer-events-auto relative z-10 flex h-9 shrink-0 translate-y-2 items-center gap-2 rounded-field bg-base-content px-3 text-sm leading-5 font-semibold text-base-100 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 max-lg:hidden"
          >
            View build
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </Link>
        </div>
      </div>

      <div className="flex h-9 min-w-0 items-center gap-2">
        <Link
          href={`/users/${car.user.id}`}
          className="flex min-w-0 items-center gap-2 hover:underline"
        >
          <Avatar name={car.user.name} src={car.user.picture} size="xs" />
          <span className="truncate text-sm leading-5 font-semibold tracking-[0.14px]">
            @{car.user.username}
          </span>
        </Link>
        <span className="shrink-0 text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70">
          · Saved {timeAgo(entry.created_at)}
        </span>
      </div>
    </article>
  );
}
