import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Avatar } from "@/components";
import ColorDot from "@/features/garage/components/ColorDot";
import VehiclePhoto from "@/features/garage/components/VehiclePhoto";
import { vehicleName } from "@/features/garage/utils";
import type { DreamEntry } from "../types";
import { dreamLine } from "./DreamCarCard";
import SaveHeart from "./SaveHeart";

// Mismo corte diagonal del botón Accent del Build (Figma: Button · Accent)
const ACCENT =
  "flex h-13 items-center gap-2 bg-primary px-5 text-[15px] leading-5 font-semibold tracking-[0.15px] text-primary-content transition-[filter] [clip-path:polygon(0_0,calc(100%-12px)_0,100%_45%,100%_100%,12px_100%,0_55%)] hover:brightness-110 active:scale-[0.98]";

interface FeaturedDreamCarProps {
  entry: DreamEntry;
  saved: boolean | null;
  onToggleSave: () => void;
  busy?: boolean;
}

// Figma: Featured dream car. El último guardado, con su foto fundida en el fondo y el modelo gigante encima
export default function FeaturedDreamCar({
  entry,
  saved,
  onToggleSave,
  busy,
}: FeaturedDreamCarProps) {
  const { car } = entry;
  const name = vehicleName(car);
  const stats = [
    `${car.mods_count} ${car.mods_count === 1 ? "mod" : "mods"}`,
    car.dream_count > 1 && `in ${car.dream_count} Dream Garages`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section
      aria-label="Latest saved"
      className="glow relative flex min-h-105 items-end overflow-hidden rounded-box border border-base-300 bg-base-200 p-6 lg:items-center lg:px-12"
    >
      <VehiclePhoto
        src={car.photo}
        alt=""
        className="absolute! inset-y-0 right-0 w-full lg:w-[70%]"
      />
      {/* Fundidos: la foto se pierde hacia la izquierda, arriba y abajo */}
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(0deg,var(--color-base-200)_10%,color-mix(in_oklab,var(--color-base-200)_55%,transparent)_55%,transparent)] lg:bg-[linear-gradient(90deg,var(--color-base-200)_0%,var(--color-base-200)_38%,transparent_60%)]"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--color-base-200)_92%,transparent)_0%,color-mix(in_oklab,var(--color-base-200)_55%,transparent)_42%,transparent_62%)] max-lg:hidden"
      />
      <p
        aria-hidden
        className="pointer-events-none absolute top-6 right-6 font-display text-[96px] leading-none font-bold tracking-[-1.8px] whitespace-nowrap text-base-content/8 uppercase italic select-none lg:text-[180px]"
      >
        {car.model}
      </p>

      <div className="relative flex w-full max-w-140 flex-col items-start gap-4">
        <p className="text-xs leading-4 font-semibold tracking-[0.96px] text-primary uppercase">
          Latest saved
        </p>
        <h2 className="font-display text-[32px] leading-10 font-bold tracking-[-0.48px] uppercase italic lg:text-5xl lg:leading-[52px]">
          {name}
        </h2>
        <p className="flex items-center gap-2 text-lg leading-7 text-base-content/70">
          {dreamLine(car)}
          <ColorDot color={car.color} />
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/users/${car.user.id}`}
            className="flex items-center gap-3 hover:underline"
          >
            <Avatar name={car.user.name} src={car.user.picture} size="sm" />
            <span className="text-[15px] leading-5 font-semibold tracking-[0.15px]">
              @{car.user.username}
            </span>
          </Link>
          <span className="text-base leading-6 text-base-content/70">
            <span className="max-sm:hidden">· </span>
            {stats}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href={`/vehicles/${car.id}`} className={ACCENT}>
            View vehicle
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </Link>
          {saved !== null && (
            <SaveHeart
              saved={saved}
              onClick={onToggleSave}
              label={name}
              size="lg"
              disabled={busy}
            />
          )}
        </div>
      </div>
    </section>
  );
}
