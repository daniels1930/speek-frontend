"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Wrench } from "lucide-react";
import { vehicleService } from "../../services/vehicle.service";
import type { VehicleMod } from "../../types";
import { formatMoney, formatMonth } from "../../utils";
import { H1, LABEL } from "./layout";

interface LatestInstalledProps {
  vehicleId: string;
  /** Las últimas mejoras instaladas (máximo 3) */
  mods: VehicleMod[];
}

// Figma: Latest band. Las tres mejoras instaladas más recientes
export default function LatestInstalled({
  vehicleId,
  mods,
}: LatestInstalledProps) {
  const buildHref = `/vehicles/${vehicleId}/build`;

  return (
    <section
      aria-labelledby="latest-installed"
      className="flex flex-col gap-10 py-20"
    >
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="latest-installed" className={H1}>
          Latest installed
        </h2>
        <Link
          href={buildHref}
          className="btn h-13 rounded-field border-base-300 bg-base-content/6 px-5 text-[15px] font-semibold tracking-[0.15px] shadow-none hover:bg-base-content/16"
        >
          See all mods
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
        </Link>
      </header>

      <ul className="grid gap-6 md:grid-cols-3">
        {mods.map((mod) => (
          <li key={mod.id}>
            <ModTile mod={mod} href={buildHref} />
          </li>
        ))}
      </ul>
    </section>
  );
}

// Figma: Mod tile. La foto de la mejora llena la tarjeta y el texto va sobre un degradado
function ModTile({ mod, href }: { mod: VehicleMod; href: string }) {
  const [photo, setPhoto] = useState<string | null>(null);

  // Cada mejora trae sus fotos aparte; si falla se queda el fondo gris
  useEffect(() => {
    vehicleService
      .getModificationPhoto(mod.id)
      .then(setPhoto)
      .catch(() => setPhoto(null));
  }, [mod.id]);

  const catalog = mod.modification_catalog;
  const title = mod.name || catalog?.name || "Modification";
  const category = catalog?.category || catalog?.name;
  const meta = [
    mod.brand,
    mod.price !== null && formatMoney(Number(mod.price)),
    mod.install_date && formatMonth(mod.install_date),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={href}
      className="group relative flex h-85 flex-col justify-between overflow-hidden rounded-box bg-base-300 p-6 outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
    >
      {photo ? (
        <Image
          src={photo}
          alt=""
          fill
          unoptimized
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          // Si la foto no carga, se ve el fondo gris con la llave
          onError={() => setPhoto(null)}
        />
      ) : (
        <Wrench
          aria-hidden
          className="absolute top-1/2 left-1/2 size-10 -translate-1/2 text-base-content/30"
        />
      )}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.7)_0%,transparent_28%,transparent_40%,var(--color-base-100)_100%)]"
      />

      <div className="relative flex items-center justify-between">
        <span className={LABEL}>{category}</span>
        <span className="flex size-9 items-center justify-center rounded-selector bg-base-content text-base-100">
          <ArrowRight size={20} strokeWidth={1.75} aria-hidden />
        </span>
      </div>

      <div className="relative flex flex-col items-start gap-2">
        <span
          className={`flex h-6 items-center rounded-selector bg-installed px-2 text-installed-content ${LABEL}`}
        >
          Installed
        </span>
        <p className="font-display text-[32px] leading-10 font-semibold uppercase">
          {title}
        </p>
        {meta && <p className="leading-6 text-base-content/70">{meta}</p>}
      </div>
    </Link>
  );
}
