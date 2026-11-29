"use client";

import Image from "next/image";
import { useState } from "react";
import { Bike, Car } from "lucide-react";
import type { ProductVehicleType } from "../types";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  vehicleType?: ProductVehicleType | null;
  className?: string;
  iconSize?: string;
  priority?: boolean;
  sizes?: string;
}

// Imagen de producto con next/image y placeholder del Figma (icono de carro sobre fondo oscuro) cuando no hay imagen o falla la carga
export default function ProductImage({
  src,
  alt,
  vehicleType,
  className = "",
  iconSize = "size-8",
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasFailed = !src || failedSrc === src;

  const FallbackIcon = vehicleType === "moto" ? Bike : Car;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-base-300/80 ${className}`}
    >
      {hasFailed ? (
        <FallbackIcon
          className={`${iconSize} text-base-content/55`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          priority={priority}
          sizes={sizes}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          onError={() => setFailedSrc(src)}
        />
      )}
    </div>
  );
}
