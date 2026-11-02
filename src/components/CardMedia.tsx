import Image from "next/image";
import type { ReactNode } from "react";
import { Bike, Car } from "lucide-react";

interface CardMediaProps {
  /** URL de la foto del vehículo; si no hay, se muestra el degradado con ícono */
  src?: string | null;
  /** Texto alternativo para la imagen */
  alt: string;
  /** Tipo de vehículo del backend ("carro" o "moto") para elegir el ícono */
  type?: "carro" | "moto";
  /** Contenido superpuesto en la esquina superior izquierda (ej. ranking #01) */
  overlay?: ReactNode;
}

export default function CardMedia({
  src,
  alt,
  type = "carro",
  overlay,
}: CardMediaProps) {
  const Icon = type === "moto" ? Bike : Car;

  return (
    <div className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden border-b border-base-300 bg-linear-to-br from-base-200 via-base-200/80 to-primary/50">
      {src ? (
        <Image src={src} alt={alt} fill unoptimized className="object-cover" />
      ) : (
        <Icon className="size-12 text-base-content/85" strokeWidth={1.5} />
      )}

      {overlay && <div className="absolute top-4 left-4">{overlay}</div>}
    </div>
  );
}
