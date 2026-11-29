"use client";

import { useCallback, useEffect, useState } from "react";
import { useToastStore } from "@/shared/store/toast.store";
import { buildService } from "../services/build.service";
import type { BuildMod, CatalogPart } from "../types";

// Mejoras del vehículo y catálogo de piezas, con las acciones del dueño
export function useBuild(carId: string) {
  const showToast = useToastStore((state) => state.show);
  const [mods, setMods] = useState<BuildMod[]>([]);
  const [catalog, setCatalog] = useState<CatalogPart[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      Promise.all([buildService.getMods(carId), buildService.getCatalog()])
        .then(([modList, parts]) => {
          setMods(modList);
          setCatalog(parts);
          setError(null);
        })
        .catch((err: Error) => setError(err.message))
        .finally(() => setIsLoading(false)),
    [carId],
  );

  useEffect(() => {
    load();
  }, [load]);

  async function installMod(mod: BuildMod) {
    try {
      await buildService.installMod(mod.id);
      await load();
      showToast("Marked as installed", "success");
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Could not update the modification",
        "error",
      );
    }
  }

  async function deleteMod(mod: BuildMod) {
    await buildService.deleteMod(mod.id);
    setMods((current) => current.filter((item) => item.id !== mod.id));
    showToast("Modification deleted", "success");
  }

  return {
    mods,
    catalog,
    isLoading,
    error,
    reload: load,
    retry: () => {
      setIsLoading(true);
      load();
    },
    installMod,
    deleteMod,
  };
}
