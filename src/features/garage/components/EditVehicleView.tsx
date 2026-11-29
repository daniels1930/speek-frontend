"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Trash2 } from "lucide-react";
import Button from "@/components/button";
import { ConfirmModal } from "@/components/confirm-modal";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { selectUser, useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { garageService } from "../services/garage.service";
import { vehicleService } from "../services/vehicle.service";
import type { VehicleProfile } from "../types";
import { vehicleName } from "../utils";
import {
  formToUpdatePayload,
  vehicleToForm,
  type VehicleFormValues,
} from "../vehicle-form";
import VehicleForm from "./VehicleForm";

// Figma: 08 · Edit vehicle. El mismo formulario de Add vehicle con los datos guardados
export default function EditVehicleView({ vehicleId }: { vehicleId: string }) {
  const router = useRouter();
  const user = useSessionStore(selectUser);
  const showToast = useToastStore((state) => state.show);

  const [vehicle, setVehicle] = useState<VehicleProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    vehicleService
      .getVehicle(vehicleId)
      .then(setVehicle)
      .catch((err: Error) => setError(err.message));
  }, [vehicleId]);

  const profileHref = `/vehicles/${vehicleId}`;

  if (error) {
    return /not found/i.test(error) ? (
      <EmptyState
        title="Vehicle not found"
        description="It may have been deleted or the link is wrong."
      />
    ) : (
      <ErrorState message={error} />
    );
  }
  if (!vehicle || !user) return <LoadingState label="Loading vehicle…" />;

  // Solo el dueño edita (el backend también lo revisa)
  if (vehicle.user_id !== user.id) {
    return (
      <EmptyState
        title="You can't edit this vehicle"
        description="Only its owner can change it."
        action={
          <Link href={profileHref} className="link">
            Back to vehicle
          </Link>
        }
      />
    );
  }

  async function handleSubmit(values: VehicleFormValues) {
    if (!vehicle) return;
    setIsSaving(true);
    try {
      await vehicleService.updateVehicle(
        vehicle.id,
        formToUpdatePayload(values),
      );

      // Galería: se borran las fotos que se quitaron y se guardan las nuevas
      const before = vehicle.photos;
      const removed = before.filter(
        (photo) => !values.gallery.includes(photo.photo_url),
      );
      const added = values.gallery.filter(
        (url) => !before.some((photo) => photo.photo_url === url),
      );
      const results = await Promise.allSettled([
        ...removed.map((photo) => vehicleService.deleteVehiclePhoto(photo.id)),
        ...added.map((url) => garageService.addVehiclePhoto(vehicle.id, url)),
      ]);
      const failed = results.filter(
        (result) => result.status === "rejected",
      ).length;

      if (failed)
        showToast(
          `Changes saved, but ${failed} photo(s) could not be updated`,
          "error",
        );
      else showToast("Changes saved", "success");
      router.push(profileHref);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not save the changes",
        "error",
      );
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!vehicle) return;
    setIsDeleting(true);
    try {
      await garageService.deleteVehicle(vehicle.id);
      showToast("Vehicle deleted", "success");
      router.push("/garage");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not delete the vehicle",
        "error",
      );
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col items-start gap-1">
        <Link
          href={profileHref}
          className="-ml-3 flex h-9 items-center gap-2 rounded-field px-3 text-sm leading-5 font-semibold tracking-[0.14px] transition-colors hover:bg-base-content/10"
        >
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
          Back to vehicle
        </Link>
        <h1 className="text-[40px] leading-tight font-bold tracking-[-0.48px] uppercase italic lg:text-5xl lg:leading-[52px]">
          Edit vehicle
        </h1>
        <p className="text-lg leading-7 text-base-content/70">
          Keep your build up to date
        </p>
      </header>

      <VehicleForm
        initialValues={vehicleToForm(
          vehicle,
          vehicle.photos.map((photo) => photo.photo_url),
        )}
        submitLabel="Save changes"
        submitIcon={<Check size={16} strokeWidth={1.5} aria-hidden />}
        isSubmitting={isSaving}
        onSubmit={handleSubmit}
        onCancel={() => router.push(profileHref)}
        footerStart={
          <Button
            variant="ghost"
            size="sm"
            className="text-error hover:bg-error/10"
            onClick={() => setConfirmDelete(true)}
            disabled={isSaving}
          >
            <Trash2 size={16} strokeWidth={1.5} aria-hidden />
            Delete vehicle
          </Button>
        }
      />

      <ConfirmModal
        isOpen={confirmDelete}
        title={`Delete ${vehicleName(vehicle)}?`}
        message="Its photos, build and questions will be deleted too. This can't be undone."
        confirmLabel="Delete vehicle"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
