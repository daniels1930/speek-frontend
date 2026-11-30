"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductPhoto, ProductVehicleType } from "../types";
import ProductImage from "./ProductImage";

interface ProductGalleryProps {
  productName: string;
  mainPhoto: string | null;
  photos?: ProductPhoto[];
  vehicleType?: ProductVehicleType | null;
}

const THUMBNAIL_SLOTS = 5;

// Galería de fotos del detalle de producto: imagen principal grande + fila de 5 miniaturas
export default function ProductGallery({
  productName,
  mainPhoto,
  photos = [],
  vehicleType,
}: ProductGalleryProps) {
  const galleryUrls = useMemo(() => {
    const sorted = [...photos].sort((a, b) => Number(a.id) - Number(b.id));
    const list: (string | null)[] = [];

    if (mainPhoto) {
      list.push(mainPhoto);
    }
    for (const item of sorted) {
      if (item.photo_url && !list.includes(item.photo_url)) {
        list.push(item.photo_url);
      }
    }
    if (list.length === 0) {
      list.push(null);
    }
    return list;
  }, [mainPhoto, photos]);

  const [activeIndex, setActiveIndex] = useState(0);

  // Rellena hasta 5 casillas de miniatura como en el Figma
  const thumbnailSlots = useMemo(() => {
    const slots: { url: string | null; index: number }[] = [];
    const total = Math.max(THUMBNAIL_SLOTS, galleryUrls.length);
    for (let i = 0; i < total; i++) {
      slots.push({
        url: galleryUrls[i] ?? null,
        index: i,
      });
    }
    return slots;
  }, [galleryUrls]);

  const safeIndex = activeIndex < thumbnailSlots.length ? activeIndex : 0;
  const currentUrl = thumbnailSlots[safeIndex]?.url ?? null;

  function handlePrev() {
    setActiveIndex(
      (prev) => (prev - 1 + thumbnailSlots.length) % thumbnailSlots.length,
    );
  }

  function handleNext() {
    setActiveIndex((prev) => (prev + 1) % thumbnailSlots.length);
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Imagen principal grande con flechas laterales */}
      <div className="relative overflow-hidden rounded-box border border-base-300 bg-base-200">
        <ProductImage
          src={currentUrl}
          alt={`${productName} - view ${safeIndex + 1}`}
          vehicleType={vehicleType}
          className="aspect-16/10 w-full"
          iconSize="size-12"
          priority
          sizes="(max-width: 1024px) 100vw, 58vw"
        />

        {thumbnailSlots.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous product image"
              className="btn btn-ghost btn-square absolute top-1/2 left-3 size-8 min-h-8 -translate-y-1/2 rounded-field border border-base-300/60 bg-base-100/75 text-base-content/80 hover:bg-base-100"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next product image"
              className="btn btn-ghost btn-square absolute top-1/2 right-3 size-8 min-h-8 -translate-y-1/2 rounded-field border border-base-300/60 bg-base-100/75 text-base-content/80 hover:bg-base-100"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Fila de 5 miniaturas con borde rojo primary en la activa */}
      <div className="grid grid-cols-5 gap-3">
        {thumbnailSlots.map((slot) => {
          const isSelected = slot.index === safeIndex;
          return (
            <button
              key={slot.index}
              type="button"
              onClick={() => setActiveIndex(slot.index)}
              aria-label={`View photo ${slot.index + 1}`}
              aria-pressed={isSelected}
              className={`group relative cursor-pointer overflow-hidden rounded-field border transition-all ${
                isSelected
                  ? "border-2 border-primary"
                  : "border-base-300 opacity-75 hover:border-base-content/40 hover:opacity-100"
              }`}
            >
              <ProductImage
                src={slot.url}
                alt={`${productName} thumbnail ${slot.index + 1}`}
                vehicleType={vehicleType}
                className="aspect-16/10 w-full"
                iconSize="size-4"
                sizes="140px"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
