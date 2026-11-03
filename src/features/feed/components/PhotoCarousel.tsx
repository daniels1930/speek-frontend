"use client";

import { useState, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PostMedia, VehicleType } from "../types";
import PostPhoto from "./PostPhoto";

interface PhotoCarouselProps {
  photos: PostMedia[];
  vehicleType?: VehicleType;
}

const ARROW = "absolute top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-base-100/70 hover:bg-base-100";

export default function PhotoCarousel({ photos: unsorted, vehicleType }: PhotoCarouselProps) {
  const [index, setIndex] = useState(0);
  // El backend no garantiza el orden: así la tarjeta y el detalle empiezan en la misma foto
  const photos = [...unsorted].sort((a, b) => Number(a.id) - Number(b.id));

  // stopPropagation: pasar de foto no debe abrir el detalle de la publicación
  function move(event: MouseEvent, step: number) {
    event.stopPropagation();
    setIndex((current) => (current + step + photos.length) % photos.length);
  }

  return (
    <div className="relative">
      {/* key: si la foto anterior falló, la siguiente vuelve a intentar cargar */}
      <PostPhoto key={photos[index].id} src={photos[index].media_url} vehicleType={vehicleType} />

      {photos.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" onClick={(event) => move(event, -1)} className={`${ARROW} left-3`}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Next photo" onClick={(event) => move(event, 1)} className={`${ARROW} right-3`}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
          <span className="absolute top-3 right-3 rounded-full bg-base-100/70 px-2 py-0.5 text-xs font-medium">
            {index + 1} / {photos.length}
          </span>
        </>
      )}
    </div>
  );
}
