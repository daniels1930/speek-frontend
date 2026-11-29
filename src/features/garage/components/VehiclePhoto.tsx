"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageIcon } from "lucide-react";

interface VehiclePhotoProps {
  src: string | null;
  alt: string;
  /** Tamaño y esquinas los decide la tarjeta (ej. "aspect-video rounded-t-box") */
  className?: string;
}

// Foto del vehículo. Sin foto (o si no carga) muestra el espacio gris con el ícono, como en Figma
export default function VehiclePhoto({ src, alt, className = "" }: VehiclePhotoProps) {
  // Se guarda qué URL falló: si cambia la foto (Change photo) se vuelve a intentar
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-base-300 ${className}`}>
      {src && !failed ? (
        <Image src={src} alt={alt} fill unoptimized className="object-cover" onError={() => setFailedSrc(src)} />
      ) : (
        <ImageIcon className="size-6 text-base-content/70" strokeWidth={2} aria-hidden="true" />
      )}
    </div>
  );
}
