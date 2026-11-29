"use client";

import { useEffect, useId, useState } from "react";
import { Camera, Check, Minus, Plus, X } from "lucide-react";
import Button from "@/components/button";
import InputText from "@/components/input-text";
import { VehiclePhoto, garageService } from "@/features/garage";
import { useToastStore } from "@/shared/store/toast.store";
import { buildService } from "../services/build.service";
import type { BuildMod, CatalogPart, ModPhotoType, ModStatus } from "../types";
import { modName } from "../utils";

interface ModDrawerProps {
  isOpen: boolean;
  carId: string;
  /** "Nissan 370Z · 2019" debajo del título */
  vehicleLine: string;
  catalog: CatalogPart[];
  /** null = agregar; con valor = editar esa mejora */
  mod: BuildMod | null;
  /** Pieza ya elegida (al agregar desde el punto de una pieza) */
  initialPartId?: string;
  onClose: () => void;
  onSaved: () => void;
}

interface Values {
  partId: string;
  name: string;
  brand: string;
  price: string;
  status: ModStatus;
  date: string;
  notes: string;
  before: string;
  after: string;
}

type Errors = Partial<Record<keyof Values, string>>;

const NAME_MAX = 150;
const BRAND_MAX = 100;
const NOTES_MAX = 1000;
const LABEL =
  "text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase";

function toValues(mod: BuildMod | null, initialPartId = ""): Values {
  return {
    partId: mod?.modification_catalog.id ?? initialPartId,
    name: mod ? modName(mod) : "",
    brand: mod?.brand ?? "",
    price: mod?.price ? String(Number(mod.price)) : "",
    status: mod?.status ?? "installed",
    date: mod?.install_date?.slice(0, 10) ?? "",
    notes: mod?.description ?? "",
    before:
      mod?.photos.find((photo) => photo.photo_type === "before")?.photo_url ??
      "",
    after:
      mod?.photos.find((photo) => photo.photo_type !== "before")?.photo_url ??
      "",
  };
}

// Mismas reglas del DTO del backend, con sus mismos mensajes
function validate(values: Values): Errors {
  const errors: Errors = {};
  if (!values.partId) errors.partId = "Choose the part you modified";
  if (!values.name.trim()) errors.name = "The name is required";
  else if (values.name.trim().length > NAME_MAX)
    errors.name = `The product name cannot exceed ${NAME_MAX} characters`;
  if (values.brand.length > BRAND_MAX)
    errors.brand = `The brand cannot exceed ${BRAND_MAX} characters`;
  if (
    values.price &&
    (Number.isNaN(Number(values.price)) || Number(values.price) < 0)
  ) {
    errors.price = "The price cannot be negative";
  }
  if (values.notes.length > NOTES_MAX)
    errors.notes = `The description cannot exceed ${NOTES_MAX} characters`;
  return errors;
}

// Figma: 12 · Add modification / Edit modification. Panel a la derecha con la pieza, los datos y las fotos
export default function ModDrawer({
  isOpen,
  carId,
  vehicleLine,
  catalog,
  mod,
  initialPartId,
  onClose,
  onSaved,
}: ModDrawerProps) {
  const titleId = useId();
  const showToast = useToastStore((state) => state.show);
  const [values, setValues] = useState<Values>(() =>
    toValues(mod, initialPartId),
  );
  const [errors, setErrors] = useState<Errors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [uploading, setUploading] = useState<ModPhotoType | null>(null);

  // Escape cierra (si no está guardando)
  useEffect(() => {
    if (!isOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSaving) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function uploadPhoto(type: ModPhotoType, file: File) {
    setUploading(type);
    try {
      update(type, await garageService.uploadImage(file));
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not upload the photo",
        "error",
      );
    } finally {
      setUploading(null);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setIsSaving(true);
    const payload = {
      modificationCatalogId: Number(values.partId),
      name: values.name.trim(),
      brand: values.brand.trim() || undefined,
      price: values.price ? Number(values.price) : undefined,
      status: values.status,
      install_date: values.date || undefined,
      description: values.notes.trim() || undefined,
    };

    try {
      const saved = mod
        ? await buildService.updateMod(mod.id, payload)
        : await buildService.createMod(carId, payload);

      // Fotos: si cambió la de antes o la de después, se borra la vieja y se guarda la nueva
      const photoJobs: Promise<unknown>[] = [];
      for (const type of ["before", "after"] as const) {
        const old = mod?.photos.find((photo) =>
          type === "before"
            ? photo.photo_type === "before"
            : photo.photo_type !== "before",
        );
        if ((old?.photo_url ?? "") === values[type]) continue;
        if (old) photoJobs.push(buildService.deletePhoto(old.id));
        if (values[type])
          photoJobs.push(buildService.addPhoto(saved.id, values[type], type));
      }
      const failed = (await Promise.allSettled(photoJobs)).filter(
        (result) => result.status === "rejected",
      ).length;

      showToast(
        failed
          ? "Saved, but some photos could not be updated"
          : mod
            ? "Modification updated"
            : "Modification added",
        failed ? "error" : "success",
      );
      onSaved();
      onClose();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not save the modification",
        "error",
      );
    } finally {
      setIsSaving(false);
    }
  }

  // Una pastilla por pieza del catálogo
  const parts = catalog.map((part) => ({
    id: part.id,
    label: part.category ?? part.name,
  }));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        noValidate
        onSubmit={handleSubmit}
        className="flex h-full w-full max-w-140 flex-col border-l border-white/16 bg-base-200 bg-[radial-gradient(circle_at_100%_0%,color-mix(in_oklab,var(--color-primary)_14%,transparent),transparent_40%)] shadow-[0_32px_64px_-8px_rgb(0_0_0/0.6)]"
      >
        <header className="flex items-start justify-between gap-4 border-b border-base-300 px-6 py-5">
          <div>
            <h2
              id={titleId}
              className="font-display text-2xl leading-[30px] font-bold uppercase"
            >
              {mod ? "Edit modification" : "Add modification"}
            </h2>
            <p className={LABEL}>{vehicleLine}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-9 items-center justify-center rounded-sm hover:bg-base-content/10"
          >
            <X size={20} strokeWidth={1.75} aria-hidden />
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-6 py-6">
          <fieldset className="flex flex-col gap-3">
            <legend className={`${LABEL} mb-3`}>Part</legend>
            <div className="flex flex-wrap gap-2">
              {parts.map((part) => {
                const selected = part.id === values.partId;
                return (
                  <button
                    key={part.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => update("partId", selected ? "" : part.id)}
                    className={`flex h-8 items-center gap-1 rounded-full px-3 text-sm leading-5 font-semibold transition-colors ${
                      selected
                        ? "bg-primary text-primary-content"
                        : "bg-base-content/10 hover:bg-base-content/16"
                    }`}
                  >
                    {part.label}
                    {selected && <X size={14} strokeWidth={2} aria-hidden />}
                  </button>
                );
              })}
            </div>
            {errors.partId && (
              <p className="text-xs text-error">{errors.partId}</p>
            )}
          </fieldset>

          <section className="flex flex-col gap-5">
            <h3 className={LABEL}>Details</h3>
            <InputText
              label={
                <>
                  Name <span className="text-error">*</span>
                </>
              }
              placeholder="e.g. Invidia N1 cat-back"
              value={values.name}
              maxLength={NAME_MAX}
              error={errors.name}
              onChange={(event) => update("name", event.target.value)}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <InputText
                label="Brand"
                placeholder="e.g. Invidia"
                value={values.brand}
                error={errors.brand}
                onChange={(event) => update("brand", event.target.value)}
              />
              <InputText
                label="Price"
                type="number"
                inputMode="decimal"
                min={0}
                placeholder="0.00"
                value={values.price}
                error={errors.price}
                hint="USD"
                endContent={
                  <span className="flex gap-1">
                    <StepButton
                      label="Lower price"
                      onClick={() =>
                        update(
                          "price",
                          String(Math.max(0, (Number(values.price) || 0) - 50)),
                        )
                      }
                    >
                      <Minus size={12} strokeWidth={2} aria-hidden />
                    </StepButton>
                    <StepButton
                      label="Raise price"
                      onClick={() =>
                        update(
                          "price",
                          String((Number(values.price) || 0) + 50),
                        )
                      }
                    >
                      <Plus size={12} strokeWidth={2} aria-hidden />
                    </StepButton>
                  </span>
                }
                onChange={(event) => update("price", event.target.value)}
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <span className="text-sm leading-5">Status</span>
                <div className="flex w-fit gap-1 rounded-field border border-base-300 bg-base-100 p-1">
                  {(["installed", "planned"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={values.status === status}
                      onClick={() => update("status", status)}
                      className={`h-9 rounded-selector px-4 text-sm leading-5 font-semibold capitalize transition-colors ${
                        values.status === status
                          ? "bg-base-content text-base-100"
                          : "text-base-content/70 hover:text-base-content"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              <InputText
                label="Date"
                type="date"
                value={values.date}
                max={new Date().toISOString().slice(0, 10)}
                hint={
                  values.status === "installed"
                    ? "Empty = today"
                    : "Optional for planned mods"
                }
                onChange={(event) => update("date", event.target.value)}
              />
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h3 className={LABEL}>Photos</h3>
            <div className="grid grid-cols-2 gap-3">
              <PhotoSlot
                label="Before"
                url={values.before}
                isUploading={uploading === "before"}
                onFile={(file) => uploadPhoto("before", file)}
                onRemove={() => update("before", "")}
              />
              <PhotoSlot
                label="After"
                url={values.after}
                isUploading={uploading === "after"}
                onFile={(file) => uploadPhoto("after", file)}
                onRemove={() => update("after", "")}
              />
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h3 className={LABEL}>Notes</h3>
            <textarea
              rows={4}
              maxLength={NOTES_MAX}
              placeholder="Where was it installed? How does it feel?"
              value={values.notes}
              aria-invalid={!!errors.notes}
              onChange={(event) => update("notes", event.target.value)}
              className="textarea w-full rounded-field border-base-300 bg-base-100 text-base"
            />
            {errors.notes && (
              <p className="text-xs text-error">{errors.notes}</p>
            )}
          </section>
        </div>

        <footer className="flex justify-end gap-3 border-t border-base-300 px-6 py-5">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={isSaving}
            disabled={uploading !== null}
          >
            {!isSaving && <Check size={16} strokeWidth={1.5} aria-hidden />}
            Save modification
          </Button>
        </footer>
      </form>
    </div>
  );
}

function StepButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-5 items-center justify-center rounded-[2px] bg-base-content/24 hover:bg-base-content/34"
    >
      {children}
    </button>
  );
}

// Casilla de foto: vacía invita a subir; llena muestra la foto con botón para quitarla
function PhotoSlot({
  label,
  url,
  isUploading,
  onFile,
  onRemove,
}: {
  label: string;
  url: string;
  isUploading: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm leading-5">{label}</span>
      {url ? (
        <div className="relative aspect-[4/3] overflow-hidden rounded-box">
          <VehiclePhoto
            src={url}
            alt={`${label} photo`}
            className="size-full"
          />
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${label.toLowerCase()} photo`}
            className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-selector bg-base-content text-base-100 hover:opacity-85"
          >
            <X size={14} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      ) : (
        <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-box border border-dashed border-base-content/40 bg-base-content/6 p-3 text-center transition-colors hover:bg-base-content/10 has-focus-visible:shadow-[0_0_0_2px_var(--color-primary)]">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={isUploading}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onFile(file);
              event.target.value = "";
            }}
          />
          {isUploading ? (
            <span
              className="loading loading-spinner loading-md"
              aria-label="Uploading photo"
            />
          ) : (
            <span className="flex size-10 items-center justify-center rounded-full bg-base-content/16">
              <Camera size={20} strokeWidth={1.75} aria-hidden />
            </span>
          )}
          <span className="text-sm leading-5 font-semibold">
            {isUploading ? "Uploading…" : "Drop a photo"}
          </span>
          <span className="text-xs leading-4 text-base-content/70">
            JPG or PNG · up to 10 MB
          </span>
        </label>
      )}
    </div>
  );
}
