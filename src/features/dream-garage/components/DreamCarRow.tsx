import Link from "next/link";
import { ArrowRight } from "lucide-react";
import UserProfileLink from "@/components/UserProfileLink";
import ColorDot from "@/features/garage/components/ColorDot";
import VehiclePhoto from "@/features/garage/components/VehiclePhoto";
import { vehicleName } from "@/features/garage/utils";
import type { DreamEntry } from "../types";
import { dreamLine } from "./DreamCarCard";
import SaveHeart from "./SaveHeart";

interface DreamCarRowProps {
  entry: DreamEntry;
  saved: boolean | null;
  onToggleSave: () => void;
  busy?: boolean;
}

// Figma: Dream car card (List). Tarjeta horizontal: datos a la izquierda y el vehículo a la derecha
export default function DreamCarRow({
  entry,
  saved,
  onToggleSave,
  busy,
}: DreamCarRowProps) {
  const { car } = entry;
  const name = vehicleName(car);

  return (
    <article className="group relative flex h-45 overflow-hidden rounded-box border border-base-300 bg-base-200 transition duration-300 hover:-translate-y-0.5 hover:border-primary">
      <VehiclePhoto
        src={car.photo}
        alt=""
        className="absolute! inset-y-0 right-0 w-[64%]"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-base-200)_36%,color-mix(in_oklab,var(--color-base-200)_60%,transparent)_52%,transparent_75%)]"
      />
      <Link
        href={`/vehicles/${car.id}`}
        className="absolute inset-0 z-[1]"
        aria-label={`View ${name}`}
      />

      <div className="pointer-events-none relative flex min-w-0 flex-col justify-between p-5">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="truncate font-display text-2xl leading-[30px] font-semibold">
            {name}
          </h3>
          <p className="flex items-center gap-2 text-sm leading-5 text-base-content/70">
            <span className="truncate">{dreamLine(car)}</span>
            <ColorDot color={car.color} />
          </p>
        </div>
        <p className="flex items-baseline gap-2">
          <span className="font-display text-2xl leading-[30px] font-semibold text-primary">
            {car.mods_count} {car.mods_count === 1 ? "mod" : "mods"}
          </span>
          <UserProfileLink
            userId={car.user.id}
            className="pointer-events-auto relative z-10 truncate text-sm text-base-content/70 hover:underline"
          >
            @{car.user.username}
          </UserProfileLink>
        </p>
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-content transition-transform group-hover:translate-x-1"
        >
          <ArrowRight size={16} strokeWidth={1.75} />
        </span>
      </div>

      {saved !== null && (
        <div className="absolute top-4 right-4 z-10">
          <SaveHeart
            saved={saved}
            onClick={onToggleSave}
            label={name}
            disabled={busy}
          />
        </div>
      )}
    </article>
  );
}
