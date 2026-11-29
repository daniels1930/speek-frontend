"use client";

import { useCallback, useEffect, useState } from "react";
import { selectUser, useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { garageService } from "../services/garage.service";
import type { GarageVehicle, VehicleStats } from "../types";

// Datos y acciones de My Garage: mis vehículos, el principal con sus números y el contador del Dream Garage
export function useMyGarage() {
  const user = useSessionStore(selectUser);
  const showToast = useToastStore((state) => state.show);

  const [vehicles, setVehicles] = useState<GarageVehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dreamCount, setDreamCount] = useState<number | null>(null);
  const [mainStats, setMainStats] = useState<VehicleStats | null>(null);

  // El principal es el marcado en el backend; si ninguno lo está, el primero
  const mainVehicle = vehicles.find((vehicle) => vehicle.is_principal) ?? vehicles[0] ?? null;
  const otherVehicles = vehicles.filter((vehicle) => vehicle.id !== mainVehicle?.id);

  const loadVehicles = useCallback(() => {
    if (!user) return Promise.resolve();
    return garageService
      .getUserVehicles(user.id)
      .then((data) => {
        setVehicles(data);
        setError(null);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [user]);

  // Al abrir: mis vehículos y el contador del Dream Garage (si falla, la pestaña queda sin número)
  useEffect(() => {
    loadVehicles();
    garageService
      .getDreamGarageCount()
      .then(setDreamCount)
      .catch(() => setDreamCount(null));
  }, [loadVehicles]);

  // Los números del principal se piden aparte y cada vez que cambia el principal
  const mainId = mainVehicle?.id;
  useEffect(() => {
    if (!mainId) return;
    garageService
      .getVehicleStats(mainId)
      .then(setMainStats)
      .catch(() => setMainStats(null));
  }, [mainId]);

  async function setAsMain(vehicle: GarageVehicle) {
    try {
      await garageService.setMainVehicle(vehicle.id);
      setMainStats(null);
      await loadVehicles(); // el backend cambia cuál es el principal: se vuelve a pedir la lista
      showToast(`${vehicle.name ?? vehicle.model} is now your main vehicle`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not update the main vehicle", "error");
    }
  }

  async function deleteVehicle(vehicle: GarageVehicle) {
    await garageService.deleteVehicle(vehicle.id);
    setVehicles((prev) => prev.filter((item) => item.id !== vehicle.id));
    showToast("Vehicle deleted", "success");
    // Si se borró el principal, el backend pudo elegir otro: se refresca
    if (vehicle.id === mainVehicle?.id) await loadVehicles();
  }

  return {
    vehicles,
    mainVehicle,
    otherVehicles,
    mainStats,
    dreamCount,
    isLoading,
    error,
    retry: loadVehicles,
    setAsMain,
    deleteVehicle,
  };
}
