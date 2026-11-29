"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import FluxLines from "@/components/flux-lines";
import type { VehicleType } from "../../types";
import { formatMoney } from "../../utils";
import { BLEED, CONTAINER, DISPLAY, LABEL } from "./layout";

// El visor 3D (three.js) solo se descarga en el navegador y cuando se abre un perfil
const VehicleModel3D = dynamic(() => import("./VehicleModel3D"), {
  ssr: false,
  loading: () => (
    <span className="loading loading-spinner loading-md absolute top-1/2 left-1/2 -translate-1/2" />
  ),
});

interface BuildBannerProps {
  vehicleId: string;
  vehicleType: VehicleType;
  /** Color CSS del vehículo para pintar el modelo (null = color del modelo) */
  paint: string | null;
  title: string;
  installed: number;
  planned: number;
  invested: number;
}

// Botón Accent del Figma: rojo con el corte diagonal arriba a la derecha y abajo a la izquierda
const ACCENT =
  "flex h-16 items-center gap-2 bg-primary px-6 text-[17px] leading-6 font-semibold tracking-[0.17px] text-primary-content transition-[filter] [clip-path:polygon(0_0,calc(100%-14px)_0,100%_45%,100%_100%,14px_100%,0_55%)] hover:brightness-110 active:scale-[0.98]";

// Colores de Speek para las líneas del fondo: rojo, naranja y un toque de blanco
const FLUX_COLORS = ["#e8001c", "#ff5a00", "#e8001c", "#f5f5f7"];

// Figma: Build banner. Resume el build y muestra el vehículo en 3D sobre líneas de fluido (React Bits: FluxLines)
export default function BuildBanner({
  vehicleId,
  vehicleType,
  paint,
  title,
  installed,
  planned,
  invested,
}: BuildBannerProps) {
  // El vehículo 3D sigue el cursor en todo el banner
  const bannerRef = useRef<HTMLElement>(null);
  const stats = [
    { label: "Installed", value: installed },
    { label: "Planned", value: planned },
    { label: "Invested", value: formatMoney(invested) },
  ];

  return (
    <section
      ref={bannerRef}
      aria-label="The build"
      className={`${BLEED} relative overflow-hidden border-y border-base-300 bg-base-200 bg-[radial-gradient(40%_50%_at_72%_50%,color-mix(in_oklab,var(--color-primary)_22%,transparent),transparent)]`}
    >
      {/* Líneas de fluido solo dentro del recuadro; se curvan con el cursor */}
      <FluxLines
        className="absolute! inset-0"
        colors={FLUX_COLORS}
        glow={1.4}
        opacity={0.55}
        speed={0.35}
        rimWidth={0.2}
        lineWidth={1}
        flowDirection="down"
        dpr={1.5}
      />

      {/* Línea roja diagonal */}
      <span
        aria-hidden
        className="absolute top-[-200px] left-[38%] hidden h-[900px] w-1.5 rotate-28 bg-primary opacity-50 lg:block"
      />

      <div
        className={`${CONTAINER} relative flex min-h-120 flex-col justify-center gap-10 py-16 lg:flex-row lg:items-center lg:py-0`}
      >
        <div className="relative z-10 flex flex-col items-start gap-5 lg:w-155">
          <p className={`${LABEL} text-primary`}>The build</p>
          <h2 className={`${DISPLAY} break-words`}>{title}</h2>
          <dl className="flex gap-8 uppercase">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <dt className={`order-2 ${LABEL} text-base-content/70`}>
                  {stat.label}
                </dt>
                <dd className="order-1 font-display text-[32px] leading-10 font-semibold">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
          <Link href={`/vehicles/${vehicleId}/build`} className={ACCENT}>
            View build
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </Link>
        </div>

        {/* El vehículo en 3D con el resplandor rojo del piso */}
        <div className="relative aspect-[900/397] w-full lg:flex-1">
          <Image
            src="/images/floor-glow.svg"
            alt=""
            width={764}
            height={108}
            className="absolute bottom-[2%] left-1/2 w-[85%] max-w-none -translate-x-1/2"
          />
          <div className="absolute -inset-x-4 -inset-y-10">
            <VehicleModel3D
              type={vehicleType}
              paint={paint}
              trackRef={bannerRef}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
