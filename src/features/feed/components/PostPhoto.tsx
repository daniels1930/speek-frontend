"use client";

import Image from "next/image";
import { useState } from "react";
import { Bike, Car } from "lucide-react";
import type { VehicleType } from "../types";

interface PostPhotoProps {
  /** URL de la foto. Si no carga, se muestra el fondo con ícono del Figma */
  src: string;
  /** Tipo de vehículo de la publicación: elige el ícono del fondo */
  vehicleType?: VehicleType;
  /** Clases para la proporción de la foto. Por defecto, 16:9 */
  className?: string;
}

export default function PostPhoto({ src, vehicleType = "carro", className = "aspect-video" }: PostPhotoProps) {
  const [failed, setFailed] = useState(false);
  const Icon = vehicleType === "moto" ? Bike : Car;

  return (
    <div className={`relative flex w-full items-center justify-center overflow-hidden bg-neutral ${className}`}>
      {failed ? (
        <>
          <div className="absolute inset-0 bg-linear-to-br from-neutral via-neutral to-primary/70" />
          <Icon className="relative size-20 text-base-content" strokeWidth={1} aria-hidden="true" />
        </>
      ) : (
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
