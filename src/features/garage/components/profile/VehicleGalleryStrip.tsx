"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Modal from "@/components/modal";

interface VehicleGalleryStripProps {
  /** La foto principal primero y luego las de la galería */
  photos: string[];
  selected: string | null;
  onSelect: (photo: string) => void;
  /** Avisa si una miniatura no carga */
  onPhotoError: (photo: string) => void;
}

const VISIBLE = 4;

// Figma: Gallery del perfil. Miniaturas que cambian la foto del hero y "View all" abre todas
export default function VehicleGalleryStrip({
  photos,
  selected,
  onSelect,
  onPhotoError,
}: VehicleGalleryStripProps) {
  const [showAll, setShowAll] = useState(false);

  // Con una sola foto no hay nada que elegir
  if (photos.length < 2) return null;

  return (
    <section aria-label="Gallery" className="pb-12">
      <div className="flex gap-3 overflow-x-auto pb-1 lg:items-center lg:overflow-visible">
        {photos.slice(0, VISIBLE).map((photo, index) => (
          <Thumbnail
            key={`${photo}-${index}`}
            photo={photo}
            label={`Show photo ${index + 1}`}
            isSelected={photo === selected}
            onError={() => onPhotoError(photo)}
            onClick={() => onSelect(photo)}
          />
        ))}
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="btn h-13 shrink-0 rounded-field border-transparent bg-transparent px-5 text-[15px] font-semibold tracking-[0.15px] shadow-none hover:bg-base-content/10"
        >
          View all {photos.length} photos
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
        </button>
      </div>

      <Modal
        isOpen={showAll}
        onClose={() => setShowAll(false)}
        title={`${photos.length} photos`}
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo, index) => (
            <Thumbnail
              key={`${photo}-${index}`}
              photo={photo}
              label={`Show photo ${index + 1}`}
              isSelected={photo === selected}
              className="w-full"
              onError={() => onPhotoError(photo)}
              onClick={() => {
                onSelect(photo);
                setShowAll(false);
              }}
            />
          ))}
        </div>
      </Modal>
    </section>
  );
}

interface ThumbnailProps {
  photo: string;
  label: string;
  isSelected: boolean;
  className?: string;
  onClick: () => void;
  onError: () => void;
}

// Figma: Thumbnail. La elegida lleva borde primary de 2 px
function Thumbnail({
  photo,
  label,
  isSelected,
  className = "w-40 lg:w-60",
  onClick,
  onError,
}: ThumbnailProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={isSelected}
      className={`relative aspect-video shrink-0 overflow-hidden rounded-field bg-base-300 outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary ${
        isSelected ? "" : "opacity-85 hover:opacity-100"
      } ${className}`}
    >
      <Image
        src={photo}
        alt=""
        fill
        unoptimized
        className="object-cover"
        onError={onError}
      />
      {/* El borde va encima de la foto */}
      {isSelected && (
        <span
          aria-hidden
          className="absolute inset-0 rounded-field border-2 border-primary"
        />
      )}
    </button>
  );
}
