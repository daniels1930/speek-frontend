"use client";

import { useState } from "react";
import { Plus, Wrench } from "lucide-react";
import Button from "@/components/button";
import { ConfirmModal } from "@/components/confirm-modal";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { H1, vehicleDetails, type VehicleProfile } from "@/features/garage";
import { useToastStore } from "@/shared/store/toast.store";
import { useBuild } from "../hooks/useBuild";
import type { BuildMod } from "../types";
import { modName } from "../utils";
import BuildShowroom from "./BuildShowroom";
import BuildStats from "./BuildStats";
import ModDrawer from "./ModDrawer";
import ModList from "./ModList";

interface VehicleBuildProps {
  vehicle: VehicleProfile;
  isOwner: boolean;
  /** Guarda la pintura del vehículo */
  onPaintChange: (color: string) => Promise<void>;
  /** Avisa que cambió el build (para refrescar el contador de la pestaña) */
  onBuildChange: () => void;
}

// Figma: 11 · Build. Visor 3D, resumen y la lista de modificaciones con agregar / editar / eliminar
export default function VehicleBuild({
  vehicle,
  isOwner,
  onPaintChange,
  onBuildChange,
}: VehicleBuildProps) {
  const build = useBuild(vehicle.id);
  const showToast = useToastStore((state) => state.show);

  // Panel abierto: "new" para agregar o la mejora que se edita
  const [drawer, setDrawer] = useState<BuildMod | "new" | null>(null);
  // Pieza ya elegida cuando se agrega desde el punto de una pieza
  const [drawerPart, setDrawerPart] = useState<string | undefined>(undefined);
  const [toDelete, setToDelete] = useState<BuildMod | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const installed = build.mods.filter(
    (mod) => mod.status === "installed",
  ).length;
  const planned = build.mods.length - installed;

  // "View details" de una pieza: baja hasta su grupo en la lista (o a la lista si no está visible)
  function viewPart(category: string) {
    const target =
      document.getElementById(
        `mods-${category.toLowerCase().replace(/\W+/g, "-")}`,
      ) ?? document.getElementById("modifications");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function refresh() {
    await build.reload();
    onBuildChange();
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await build.deleteMod(toDelete);
      setToDelete(null);
      onBuildChange();
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Could not delete the modification",
        "error",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-wrap items-baseline gap-3">
        <h2 className={H1}>Build</h2>
        {!build.isLoading && (
          <p className="text-base leading-6 text-base-content/70">
            {installed} installed · {planned} planned
          </p>
        )}
      </header>

      <BuildShowroom
        vehicle={vehicle}
        mods={build.mods}
        catalog={build.catalog}
        isOwner={isOwner}
        onPaintChange={onPaintChange}
        onAddMod={(partId) => {
          setDrawerPart(partId);
          setDrawer("new");
        }}
        onViewPart={viewPart}
      />

      {build.isLoading ? (
        <LoadingState label="Loading build…" />
      ) : build.error ? (
        <ErrorState message={build.error} onRetry={build.retry} />
      ) : build.mods.length === 0 ? (
        // Figma: 11 · Build / Empty
        <div className="flex flex-col items-center gap-4 rounded-box border border-dashed border-base-300 px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-base-content/10">
            <Wrench size={24} strokeWidth={1.75} aria-hidden />
          </span>
          <h3 className="font-display text-2xl leading-[30px] font-semibold">
            The build starts here
          </h3>
          <p className="max-w-md text-sm leading-5 text-base-content/70">
            {isOwner
              ? "Add your first modification: what you installed, what it cost and how it looks."
              : "This vehicle has no modifications yet."}
          </p>
          {isOwner && (
            <Button onClick={() => setDrawer("new")}>
              <Plus size={16} strokeWidth={1.5} aria-hidden />
              Add modification
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="rounded-box border-y border-base-300 py-12">
            <BuildStats mods={build.mods} />
          </div>
          <ModList
            mods={build.mods}
            isOwner={isOwner}
            onEdit={(mod) => setDrawer(mod)}
            onInstall={async (mod) => {
              await build.installMod(mod);
              onBuildChange();
            }}
            onDelete={setToDelete}
          />
        </>
      )}

      {/* key: el panel arranca limpio para cada mejora */}
      <ModDrawer
        key={drawer === null ? "closed" : drawer === "new" ? "new" : drawer.id}
        isOpen={drawer !== null}
        carId={vehicle.id}
        vehicleLine={vehicleDetails(vehicle)}
        catalog={build.catalog}
        mod={drawer === "new" ? null : drawer}
        initialPartId={drawer === "new" ? drawerPart : undefined}
        onClose={() => setDrawer(null)}
        onSaved={refresh}
      />

      <ConfirmModal
        isOpen={toDelete !== null}
        title={toDelete ? `Delete ${modName(toDelete)}?` : ""}
        message="Its photos will be deleted too. This can't be undone."
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
