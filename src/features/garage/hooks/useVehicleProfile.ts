"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { selectUser, useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { vehicleService } from "../services/vehicle.service";
import type {
  FollowEntry,
  SavedCarEntry,
  SavedList,
  VehicleProfile,
} from "../types";

// Datos y acciones del perfil de un vehículo: el vehículo, si lo sigo / lo tengo en el Dream Garage
// y si sigo al dueño. El dueño no ve esos botones, así que para él no se piden
export function useVehicleProfile(carId: string) {
  const user = useSessionStore(selectUser);
  const showToast = useToastStore((state) => state.show);

  const [vehicle, setVehicle] = useState<VehicleProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [following, setFollowing] = useState<SavedCarEntry | null>(null);
  const [dream, setDream] = useState<SavedCarEntry | null>(null);
  const [ownerFollow, setOwnerFollow] = useState<FollowEntry | null>(null);
  // Qué botón está guardando ahora (para su spinner)
  const [busy, setBusy] = useState<
    "following" | "dream_garage" | "owner" | null
  >(null);

  const isOwner = !!user && !!vehicle && vehicle.user_id === user.id;

  // Número de la última petición: si llegan dos respuestas en desorden (ej. al volver de
  // editar), solo cuenta la más nueva y una vieja no pisa los datos recién guardados
  const lastRequest = useRef(0);

  const load = useCallback(() => {
    const request = ++lastRequest.current;
    const isLatest = () => request === lastRequest.current;
    return vehicleService
      .getVehicle(carId)
      .then((data) => {
        if (!isLatest()) return;
        setVehicle(data);
        setError(null);
        setNotFound(false);
      })
      .catch((err: Error) => {
        if (!isLatest()) return;
        // El backend responde "Car with id X not found" cuando no existe
        if (/not found/i.test(err.message)) setNotFound(true);
        else setError(err.message);
      })
      .finally(() => {
        if (isLatest()) setIsLoading(false);
      });
  }, [carId]);

  useEffect(() => {
    load();
  }, [load]);

  // Estado de los botones del visitante (si falla, quedan como "sin seguir")
  const ownerId = vehicle?.user_id;
  useEffect(() => {
    if (!user || !ownerId || ownerId === user.id) return;
    vehicleService
      .findMySaved(carId, "following")
      .then(setFollowing)
      .catch(() => {});
    vehicleService
      .findMySaved(carId, "dream_garage")
      .then(setDream)
      .catch(() => {});
    vehicleService
      .findMyFollow(user.id, ownerId)
      .then(setOwnerFollow)
      .catch(() => {});
  }, [carId, ownerId, user]);

  // Seguir el vehículo / Dream Garage: si ya está, se quita
  async function toggleList(list: SavedList) {
    const current = list === "following" ? following : dream;
    const setEntry = list === "following" ? setFollowing : setDream;
    setBusy(list);
    try {
      if (current) {
        await vehicleService.unsaveVehicle(current.id);
        setEntry(null);
        showToast(
          list === "following"
            ? "You unfollowed this vehicle"
            : "Removed from your Dream Garage",
          "success",
        );
      } else {
        setEntry(await vehicleService.saveVehicle(carId, list));
        showToast(
          list === "following"
            ? "You follow this vehicle"
            : "Added to your Dream Garage",
          "success",
        );
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not update the list",
        "error",
      );
    } finally {
      setBusy(null);
    }
  }

  async function toggleFollowOwner() {
    if (!vehicle) return;
    setBusy("owner");
    try {
      if (ownerFollow) {
        await vehicleService.unfollowUser(ownerFollow.id);
        setOwnerFollow(null);
      } else {
        setOwnerFollow(await vehicleService.followUser(vehicle.user.id));
        showToast(`You follow @${vehicle.user.username}`, "success");
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not update the follow",
        "error",
      );
    } finally {
      setBusy(null);
    }
  }

  // Compartir: el menú del sistema si existe; si no, se copia el enlace
  async function share() {
    const url = `${window.location.origin}/vehicles/${carId}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: vehicle?.name ?? "Vehicle on Speek",
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast("Link copied", "success");
    } catch (err) {
      // Cerrar el menú de compartir no es un error
      if (err instanceof DOMException && err.name === "AbortError") return;
      showToast("Could not share the link", "error");
    }
  }

  // Pintura nueva desde el Build: se guarda y el perfil (hero, specs, modelo 3D) se actualiza
  async function updatePaint(color: string) {
    try {
      await vehicleService.updateVehicle(carId, { color });
      setVehicle((current) => (current ? { ...current, color } : current));
      showToast(`Paint changed to ${color}`, "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not change the paint",
        "error",
      );
      throw err;
    }
  }

  return {
    vehicle,
    isLoading,
    error,
    notFound,
    isOwner,
    isFollowing: !!following,
    inDreamGarage: !!dream,
    followsOwner: !!ownerFollow,
    busy,
    // Vuelve a pedir el vehículo sin mostrar la carga (ej. después de cambiar el build)
    refresh: load,
    updatePaint,
    retry: () => {
      setIsLoading(true);
      load();
    },
    toggleFollowVehicle: () => toggleList("following"),
    toggleDreamGarage: () => toggleList("dream_garage"),
    toggleFollowOwner,
    share,
  };
}
