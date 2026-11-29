"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { EMPTY_VEHICLE_FORM, formToPayload, garageService, VehicleForm, type VehicleFormValues } from "@/features/garage";
import { useToastStore } from "@/shared/store/toast.store";

// Figma: 08 · Add vehicle
export default function AddVehiclePage() {
  const router = useRouter();
  const showToast = useToastStore((state) => state.show);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(values: VehicleFormValues) {
    setIsSubmitting(true);
    try {
      const vehicle = await garageService.createVehicle(formToPayload(values));
      // Las fotos de la galería se guardan después, cuando ya existe el vehículo
      const results = await Promise.allSettled(
        values.gallery.map((url) => garageService.addVehiclePhoto(vehicle.id, url)),
      );
      const failed = results.filter((result) => result.status === "rejected").length;

      if (failed) showToast(`Vehicle added, but ${failed} photo(s) could not be saved`, "error");
      else showToast("Vehicle added", "success");
      router.push("/garage");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not add the vehicle", "error");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col items-start gap-1">
        <Link
          href="/garage"
          className="-ml-3 flex h-9 items-center gap-2 rounded-field px-3 text-sm leading-5 font-semibold tracking-[0.14px] transition-colors hover:bg-base-content/10"
        >
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
          Back to garage
        </Link>
        <h1 className="text-[40px] leading-tight font-bold tracking-[-0.48px] uppercase italic lg:text-5xl lg:leading-[52px]">
          Add vehicle
        </h1>
        <p className="text-lg leading-7 text-base-content/70">Your build starts here</p>
      </header>

      <VehicleForm
        initialValues={EMPTY_VEHICLE_FORM}
        submitLabel="Add to garage"
        submitIcon={<Plus size={16} strokeWidth={1.5} aria-hidden />}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onCancel={() => router.push("/garage")}
      />
    </div>
  );
}
