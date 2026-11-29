import { Plus, X } from "lucide-react";
import { GALLERY_MAX, IMAGE_TYPES } from "../vehicle-form";
import VehiclePhoto from "./VehiclePhoto";

interface GalleryTilesProps {
  photos: string[];
  /** Cuántas fotos se están subiendo ahora (se muestran con spinner) */
  uploading: number;
  onFiles: (files: File[]) => void;
  onRemove: (index: number) => void;
}

const TILE = "h-18.5 w-28 rounded-field";

// Figma: Gallery. Miniaturas con botón para quitar y una casilla punteada "+ Add photo"
export default function GalleryTiles({ photos, uploading, onFiles, onRemove }: GalleryTilesProps) {
  const used = photos.length + uploading;

  return (
    <section className="flex flex-col gap-3" aria-label="Gallery">
      <div className="flex items-center justify-between">
        <h2 className="text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase">Gallery</h2>
        <p className="text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70">
          {photos.length} of {GALLERY_MAX} photos
        </p>
      </div>

      <ul className="flex flex-wrap gap-3">
        {photos.map((photo, index) => (
          <li key={`${photo}-${index}`} className="relative">
            <VehiclePhoto src={photo} alt={`Gallery photo ${index + 1}`} className={TILE} />
            <button
              type="button"
              onClick={() => onRemove(index)}
              aria-label={`Remove photo ${index + 1}`}
              className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-selector bg-base-content text-base-100 transition-opacity hover:opacity-85"
            >
              <X size={14} strokeWidth={1.75} aria-hidden />
            </button>
          </li>
        ))}

        {Array.from({ length: uploading }, (_, index) => (
          <li key={`uploading-${index}`} className={`flex items-center justify-center bg-base-300 ${TILE}`}>
            <span className="loading loading-spinner loading-sm" aria-label="Uploading photo" />
          </li>
        ))}

        {used < GALLERY_MAX && (
          <li>
            <label
              className={`flex cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-base-content/70 bg-base-content/6 transition-colors hover:bg-base-content/12 has-focus-visible:shadow-[0_0_0_2px_var(--color-primary)] ${TILE}`}
            >
              {/* Se pueden elegir varias a la vez; las que pasen del máximo no se suben */}
              <input
                type="file"
                multiple
                accept={IMAGE_TYPES.join(",")}
                className="sr-only"
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []).slice(0, GALLERY_MAX - used);
                  if (files.length) onFiles(files);
                  event.target.value = "";
                }}
              />
              <Plus size={20} strokeWidth={1.75} aria-hidden />
              <span className="text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70">Add photo</span>
            </label>
          </li>
        )}
      </ul>
    </section>
  );
}
