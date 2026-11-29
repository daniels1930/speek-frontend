"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button, ConfirmModal, ErrorState, LoadingState } from "@/components";
import {
  GarageEmpty,
  GarageTabs,
  GarageVehicleCard,
  MainVehicleCard,
  useMyGarage,
  vehicleName,
  type GarageVehicle,
} from "@/features/garage";
import { useToastStore } from "@/shared/store/toast.store";

// 07 · My Garage: el vehículo principal grande y los demás en tarjetas
export default function GaragePage() {
  const router = useRouter();
  const showToast = useToastStore((state) => state.show);
  const { vehicles, mainVehicle, otherVehicles, mainStats, dreamCount, isLoading, error, retry, setAsMain, deleteVehicle } =
    useMyGarage();

  // El vehículo que se va a borrar (abre el diálogo de confirmación)
  const [toDelete, setToDelete] = useState<GarageVehicle | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function confirmDelete() {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await deleteVehicle(toDelete);
      setToDelete(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not delete the vehicle", "error");
    } finally {
      setIsDeleting(false);
    }
  }

  const count = vehicles.length;

  return (
    <div className="flex flex-col gap-12">
      <GarageTabs active="garage" garageCount={isLoading ? null : count} dreamCount={dreamCount} />

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[40px] leading-tight font-bold tracking-[-0.48px] uppercase italic lg:text-5xl lg:leading-[52px]">
            My Garage
          </h1>
          {!isLoading && !error && (
            <p className="text-lg leading-7 text-base-content/70">
              {count} {count === 1 ? "vehicle" : "vehicles"}
            </p>
          )}
        </div>
        {count > 0 && (
          <Button onClick={() => router.push("/garage/new")}>
            <Plus className="size-4" strokeWidth={1.5} aria-hidden="true" />
            Add vehicle
          </Button>
        )}
      </header>

      {isLoading ? (
        <LoadingState label="Loading your garage…" />
      ) : error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : !mainVehicle ? (
        <GarageEmpty />
      ) : (
        <>
          <section className="flex flex-col gap-4">
            <h2 className="text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase">Main vehicle</h2>
            <MainVehicleCard
              vehicle={mainVehicle}
              stats={mainStats}
              onEdit={() => router.push(`/vehicles/${mainVehicle.id}/edit`)}
              onDelete={() => setToDelete(mainVehicle)}
            />
          </section>

          {otherVehicles.length > 0 && (
            <section className="flex flex-col gap-4">
              <h2 className="text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase">Other vehicles</h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {otherVehicles.map((vehicle) => (
                  <GarageVehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    onEdit={() => router.push(`/vehicles/${vehicle.id}/edit`)}
                    onSetMain={() => setAsMain(vehicle)}
                    onDelete={() => setToDelete(vehicle)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={toDelete !== null}
        title="Delete vehicle?"
        message={
          toDelete
            ? `This will remove the ${toDelete.brand} ${toDelete.model} (${vehicleName(toDelete)}), its photos and its build. This can't be undone.`
            : ""
        }
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
