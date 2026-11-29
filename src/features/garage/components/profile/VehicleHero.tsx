import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Camera, Upload } from "lucide-react";
import type { VehicleProfile } from "../../types";
import { vehicleDetails, vehicleName } from "../../utils";
import { MainBadge, VehicleTypeBadge } from "../VehicleTypeBadge";
import { BLEED, CONTAINER, DISPLAY } from "./layout";

interface VehicleHeroProps {
  vehicle: VehicleProfile;
  /** Foto que se ve de fondo (la que se eligió en la galería) */
  photo: string | null;
  /** Avisa si la foto no carga */
  onPhotoError: (photo: string) => void;
  isOwner: boolean;
  /** Botones de la vista: Follow / Dream Garage / Share o Edit / Share */
  actions: ReactNode;
  ownerCard: ReactNode;
}

// Figma: Vehicle hero. Con foto = la foto a todo el ancho con sombras; sin foto = cabecera compacta
export default function VehicleHero({
  vehicle,
  photo,
  onPhotoError,
  isOwner,
  actions,
  ownerCard,
}: VehicleHeroProps) {
  const info = (
    <div className="flex max-w-190 flex-col items-start gap-4">
      <div className="flex items-center gap-2">
        {isOwner && vehicle.is_principal && <MainBadge label="Main vehicle" />}
        <VehicleTypeBadge type={vehicle.type} />
      </div>
      <h1 className={`${DISPLAY} break-words`}>{vehicleName(vehicle)}</h1>
      <p className="text-lg leading-7 text-base-content/70">
        {vehicleDetails(vehicle)}
      </p>
      {vehicle.description && (
        <p className="line-clamp-3 max-w-140 leading-6">
          {vehicle.description}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">{actions}</div>
    </div>
  );

  if (!photo) {
    return (
      <section className={`${BLEED} glow border-b border-base-300`}>
        <div
          className={`${CONTAINER} flex flex-col gap-10 pt-16 pb-12 lg:flex-row lg:items-end lg:justify-between`}
        >
          {info}
          {isOwner ? <AddPhotos vehicleId={vehicle.id} /> : ownerCard}
        </div>
      </section>
    );
  }

  return (
    <section className={`${BLEED} relative overflow-hidden bg-base-100`}>
      <Image
        src={photo}
        alt={vehicleName(vehicle)}
        fill
        unoptimized
        priority
        className="object-cover"
        onError={() => onPhotoError(photo)}
      />
      {/* Sombras del Figma: diagonal, izquierda, abajo y el destello rojo arriba a la derecha */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(29deg,var(--color-base-100)_10%,transparent_55%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-base-100)_5%,transparent_42%)] opacity-70"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,var(--color-base-100))]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(60%_60%_at_100%_0%,var(--color-primary),transparent)] opacity-50"
      />

      <div
        className={`${CONTAINER} relative flex min-h-140 flex-col justify-between gap-10 pt-12 pb-16 lg:aspect-video lg:max-h-[calc(100svh-72px)] lg:min-h-160`}
      >
        <div className="flex justify-end">{ownerCard}</div>
        {info}
      </div>
    </section>
  );
}

// Figma: Add photos. Solo el dueño la ve cuando el vehículo no tiene foto; las fotos se suben en Edit
function AddPhotos({ vehicleId }: { vehicleId: string }) {
  return (
    <div className="flex w-full flex-col items-center gap-3 rounded-box border border-dashed border-base-300 bg-base-content/6 px-8 py-6 text-center lg:w-140">
      <Camera size={24} strokeWidth={2} aria-hidden />
      <p className="text-xl leading-7 font-semibold">
        Add photos of your vehicle
      </p>
      <p className="text-sm leading-5 text-base-content/70">
        Profiles with photos get far more followers. JPG or PNG, up to 10 MB
        each.
      </p>
      <Link
        href={`/vehicles/${vehicleId}/edit`}
        className="btn h-9 rounded-field border-base-300 bg-base-content/6 px-3 text-sm font-semibold tracking-[0.14px] shadow-none hover:bg-base-content/16"
      >
        <Upload size={16} strokeWidth={1.5} aria-hidden />
        Upload photos
      </Link>
    </div>
  );
}
