"use client";

import { useState, type DragEvent } from "react";
import { ImagePlus, Upload } from "lucide-react";
import { IMAGE_TYPES } from "../vehicle-form";
import VehiclePhoto from "./VehiclePhoto";

interface PhotoDropzoneProps {
  photo: string;
  error?: string;
  isUploading: boolean;
  onFile: (file: File) => void;
}

const LABEL = "text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase";
const CAPTION = "text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70";
const CAPTION_TEXT = "16:9 · JPG or PNG · up to 10 MB";

// Figma: Photo dropzone. Se elige la foto con clic o arrastrándola encima.
// Filled = la foto de fondo con "Change photo"; Empty = invita a subirla
export default function PhotoDropzone({ photo, error, isUploading, onFile }: PhotoDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) onFile(file);
  }

  const dragProps = {
    onDragOver: (event: DragEvent) => {
      event.preventDefault();
      setIsDragging(true);
    },
    onDragLeave: () => setIsDragging(false),
    onDrop: handleDrop,
  };

  // Input escondido: lo abren el cuadro vacío y el botón "Change photo" (son <label>)
  const input = (
    <input
      type="file"
      accept={IMAGE_TYPES.join(",")}
      disabled={isUploading}
      className="sr-only"
      onChange={(event) => {
        const file = event.target.files?.[0];
        if (file) onFile(file);
        event.target.value = "";
      }}
    />
  );

  const spinner = <span className="loading loading-spinner loading-md" aria-label="Uploading photo" />;

  if (!photo) {
    return (
      <div className="flex flex-col gap-2">
        <label
          {...dragProps}
          className={`flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-box border border-dashed p-5 transition-colors has-focus-visible:shadow-[0_0_0_2px_var(--color-primary)] ${
            isDragging ? "border-primary bg-primary/12" : "bg-base-content/6 hover:bg-base-content/10"
          } ${error ? "border-2 border-error" : isDragging ? "" : "border-base-content/70"}`}
        >
          {input}
          <span className={LABEL}>Main photo</span>
          {isUploading ? spinner : <ImagePlus size={32} strokeWidth={1.5} aria-hidden />}
          <span className="text-sm leading-5 font-semibold">
            {isUploading ? "Uploading…" : "Drag a photo here or click to upload"}
          </span>
          <span className={CAPTION}>{CAPTION_TEXT}</span>
        </label>
        {error && <p className="text-xs text-error">{error}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        {...dragProps}
        className={`relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-box bg-base-300 p-5 ${
          isDragging ? "ring-2 ring-primary" : ""
        }`}
      >
        <div className="absolute inset-0">
          <VehiclePhoto src={photo} alt="Main photo" className="size-full rounded-box" />
        </div>
        {/* Sombra arriba y abajo para que se lea el texto sobre la foto */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.7)_0%,transparent_25%,transparent_65%,rgb(0_0_0/0.7)_100%)]"
        />
        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">{spinner}</div>
        )}
        <p className={`relative ${LABEL}`}>Main photo</p>
        <div className="relative flex items-center gap-3">
          <p className={`flex-1 ${CAPTION}`}>{CAPTION_TEXT}</p>
          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-field border border-base-300 bg-base-content/6 px-3 text-sm leading-5 font-semibold tracking-[0.14px] backdrop-blur-sm transition-colors hover:bg-base-content/16 has-focus-visible:shadow-[0_0_0_2px_var(--color-primary)]">
            {input}
            <Upload size={16} strokeWidth={1.5} aria-hidden />
            Change photo
          </label>
        </div>
      </div>
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
}
