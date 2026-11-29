"use client";

import { useState, type ReactNode } from "react";
import {
  Car,
  ChevronDown,
  Gauge,
  MapPin,
  Settings,
  Wrench,
} from "lucide-react";
import Button from "@/components/button";
import InputText from "@/components/input-text";
import { useToastStore } from "@/shared/store/toast.store";
import { garageService } from "../services/garage.service";
import {
  BRANDS,
  checkImage,
  DESCRIPTION_MAX,
  DRIVETRAINS,
  MAX_YEAR,
  NAME_MAX,
  TRANSMISSIONS,
  validateVehicleForm,
  type VehicleFormErrors,
  type VehicleFormValues,
} from "../vehicle-form";
import GalleryTiles from "./GalleryTiles";
import PhotoDropzone from "./PhotoDropzone";
import VehiclePreviewCard from "./VehiclePreviewCard";
import {
  PaintPicker,
  RequiredLabel,
  SelectField,
  SpecField,
  Stepper,
  TextAreaField,
  VehicleTypeSwitch,
} from "./VehicleFormControls";

interface VehicleFormProps {
  initialValues: VehicleFormValues;
  submitLabel: string;
  submitIcon?: ReactNode;
  isSubmitting: boolean;
  onSubmit: (values: VehicleFormValues) => void;
  onCancel: () => void;
  /** Acción a la izquierda del pie (Edit vehicle: "Delete vehicle") */
  footerStart?: ReactNode;
}

const SECTION_TITLE = "font-display text-2xl leading-[30px] font-semibold";
const SECTION_HINT =
  "text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70";
const CARD =
  "glow rounded-box border border-white/16 bg-base-200 shadow-[0_1px_2px_rgb(0_0_0/0.6),0_4px_12px_-2px_rgb(0_0_0/0.6)]";

// Formulario de vehículo (Figma: 08 · Add vehicle). Lo usan Add vehicle y luego Edit vehicle
export default function VehicleForm({
  initialValues,
  submitLabel,
  submitIcon,
  isSubmitting,
  onSubmit,
  onCancel,
  footerStart,
}: VehicleFormProps) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<VehicleFormErrors>({});
  // Después del primer intento de guardar, los errores se actualizan mientras se escribe
  const [triedSubmit, setTriedSubmit] = useState(false);
  const showToast = useToastStore((state) => state.show);
  // Fotos subiéndose: la principal y cuántas de la galería
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(0);
  const isUploading = uploadingMain || uploadingGallery > 0;

  function update<K extends keyof VehicleFormValues>(
    key: K,
    value: VehicleFormValues[K],
  ) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (triedSubmit) setErrors(validateVehicleForm(next));
  }

  // Year y Mileage con los botones − / +
  function step(key: "year" | "kilometraje", amount: number) {
    const current =
      Number(values[key]) || (key === "year" ? new Date().getFullYear() : 0);
    const min = key === "year" ? 1886 : 0;
    const max = key === "year" ? MAX_YEAR : Number.MAX_SAFE_INTEGER;
    const base = values[key] ? current + amount : current;
    update(key, String(Math.min(max, Math.max(min, base))));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const found = validateVehicleForm(values);
    setErrors(found);
    setTriedSubmit(true);
    if (Object.keys(found).length > 0) {
      // Lleva al primer campo con error
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    onSubmit(values);
  }

  // Foto principal: se sube apenas se elige y se guarda la URL que devuelve el backend
  async function uploadMainPhoto(file: File) {
    const problem = checkImage(file);
    setErrors((current) => ({ ...current, photo: problem ?? undefined }));
    if (problem) return;

    setUploadingMain(true);
    try {
      const url = await garageService.uploadImage(file);
      // setValues con función: mientras subía, el usuario pudo seguir escribiendo
      setValues((current) => ({ ...current, photo: url }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not upload the photo";
      setErrors((current) => ({ ...current, photo: message }));
    } finally {
      setUploadingMain(false);
    }
  }

  // Galería: se suben todas al tiempo; las que no son imagen o pesan más de 10 MB se saltan
  async function uploadGalleryPhotos(files: File[]) {
    const valid = files.filter((file) => !checkImage(file));
    let failed = files.length - valid.length;

    setUploadingGallery((count) => count + valid.length);
    await Promise.all(
      valid.map(async (file) => {
        try {
          const url = await garageService.uploadImage(file);
          setValues((current) => ({
            ...current,
            gallery: [...current.gallery, url],
          }));
        } catch {
          failed += 1;
        } finally {
          setUploadingGallery((count) => count - 1);
        }
      }),
    );

    if (failed > 0) {
      showToast(
        `${failed} photo(s) could not be added. Use JPG, PNG or WebP up to 10 MB.`,
        "error",
      );
    }
  }

  const brands = BRANDS[values.type];
  const models = brands[values.brand.trim()] ?? [];
  const chevron = (
    <ChevronDown
      size={16}
      strokeWidth={1.5}
      className="shrink-0 text-base-content/70"
      aria-hidden
    />
  );

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-10 lg:grid-cols-[612fr_916fr] lg:items-start"
    >
      {/* Columna izquierda: fotos y vista previa */}
      <div className="flex flex-col gap-8">
        <PhotoDropzone
          photo={values.photo}
          error={errors.photo}
          isUploading={uploadingMain}
          onFile={uploadMainPhoto}
        />
        <GalleryTiles
          photos={values.gallery}
          uploading={uploadingGallery}
          onFiles={uploadGalleryPhotos}
          onRemove={(index) =>
            update(
              "gallery",
              values.gallery.filter((_, i) => i !== index),
            )
          }
        />
        <VehiclePreviewCard values={values} />
      </div>

      {/* Columna derecha: tarjeta del formulario */}
      <div className={CARD}>
        <section className="flex flex-col gap-6 p-8">
          <header className="flex flex-col gap-1">
            <h2 className={SECTION_TITLE}>Basics</h2>
            <p className={SECTION_HINT}>Fields with * are required</p>
          </header>

          <VehicleTypeSwitch
            value={values.type}
            onChange={(type) =>
              setValues((v) => ({ ...v, type, brand: "", model: "" }))
            }
          />

          <InputText
            label={<RequiredLabel>Vehicle name</RequiredLabel>}
            placeholder="e.g. The Raging Bull"
            value={values.name}
            maxLength={NAME_MAX}
            error={errors.name}
            hint={`${values.name.length} / ${NAME_MAX}`}
            onChange={(e) => update("name", e.target.value)}
          />

          <div className="grid gap-6 sm:grid-cols-2">
            <InputText
              label={<RequiredLabel>Brand</RequiredLabel>}
              placeholder="Search brand"
              list="vehicle-brands"
              autoComplete="off"
              value={values.brand}
              error={errors.brand}
              endContent={chevron}
              onChange={(e) => update("brand", e.target.value)}
            />
            <InputText
              label={<RequiredLabel>Model</RequiredLabel>}
              placeholder="Search model"
              list="vehicle-models"
              autoComplete="off"
              value={values.model}
              error={errors.model}
              endContent={chevron}
              onChange={(e) => update("model", e.target.value)}
            />
            <datalist id="vehicle-brands">
              {Object.keys(brands).map((brand) => (
                <option key={brand} value={brand} />
              ))}
            </datalist>
            <datalist id="vehicle-models">
              {models.map((model) => (
                <option key={model} value={model} />
              ))}
            </datalist>

            <InputText
              label="Generation / version"
              placeholder="e.g. LB744"
              value={values.generation}
              onChange={(e) => update("generation", e.target.value)}
            />
            <InputText
              label="Year"
              placeholder={String(new Date().getFullYear())}
              type="number"
              inputMode="numeric"
              value={values.year}
              error={errors.year}
              endContent={
                <Stepper label="year" onStep={(d) => step("year", d)} />
              }
              onChange={(e) => update("year", e.target.value)}
            />
          </div>

          <PaintPicker
            value={values.color}
            onChange={(color) => update("color", color)}
          />
        </section>

        <hr className="mx-8 border-base-300" />

        <section className="flex flex-col gap-6 p-8">
          <header className="flex flex-col gap-1">
            <h2 className={SECTION_TITLE}>Specs</h2>
            <p className={SECTION_HINT}>
              Optional, but builds with specs get more views
            </p>
          </header>

          <div className="grid gap-6 sm:grid-cols-2">
            <SpecField
              icon={<Wrench size={20} strokeWidth={1.75} aria-hidden />}
            >
              <InputText
                label="Engine"
                placeholder="e.g. 6.5L V12 Hybrid"
                value={values.motor}
                onChange={(e) => update("motor", e.target.value)}
              />
            </SpecField>
            <SpecField
              icon={<Gauge size={20} strokeWidth={1.75} aria-hidden />}
            >
              <InputText
                label="Power"
                placeholder="e.g. 1001 hp"
                value={values.potence}
                onChange={(e) => update("potence", e.target.value)}
              />
            </SpecField>
            <SpecField
              icon={<Settings size={20} strokeWidth={1.75} aria-hidden />}
            >
              <SelectField
                label="Transmission"
                placeholder="Manual, Automatic, DCT, CVT"
                options={TRANSMISSIONS}
                value={values.transmission}
                onChange={(e) => update("transmission", e.target.value)}
              />
            </SpecField>
            <SpecField icon={<Car size={20} strokeWidth={1.75} aria-hidden />}>
              <SelectField
                label="Drivetrain"
                placeholder="FWD, RWD, AWD, 4x4"
                options={DRIVETRAINS}
                value={values.traction}
                onChange={(e) => update("traction", e.target.value)}
              />
            </SpecField>
            <SpecField
              icon={<MapPin size={20} strokeWidth={1.75} aria-hidden />}
            >
              <InputText
                label="Mileage"
                placeholder="0"
                type="number"
                inputMode="numeric"
                min={0}
                value={values.kilometraje}
                error={errors.kilometraje}
                endContent={
                  <>
                    <span className="text-base-content/70">km</span>
                    <Stepper
                      label="mileage"
                      onStep={(d) => step("kilometraje", d * 1000)}
                    />
                  </>
                }
                onChange={(e) => update("kilometraje", e.target.value)}
              />
            </SpecField>
          </div>
        </section>

        <hr className="mx-8 border-base-300" />

        <section className="flex flex-col gap-6 p-8">
          <h2 className={SECTION_TITLE}>Story</h2>
          <TextAreaField
            label="Description"
            placeholder="Tell the community about your vehicle"
            value={values.description}
            max={DESCRIPTION_MAX}
            error={errors.description}
            onChange={(description) => update("description", description)}
          />
        </section>

        <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-base-300 px-8 py-5">
          {footerStart && <div className="mr-auto">{footerStart}</div>}
          <Button
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={isSubmitting}
            // No se guarda mientras haya fotos subiendo
            disabled={isUploading}
          >
            {!isSubmitting && submitIcon}
            {submitLabel}
          </Button>
        </footer>
      </div>
    </form>
  );
}
