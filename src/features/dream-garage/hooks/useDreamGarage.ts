"use client";

import { useCallback, useEffect, useState } from "react";
import { selectUser, useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { dreamGarageService } from "../services/dream-garage.service";
import type { DreamCar, DreamEntry, DreamGarageOwner } from "../types";

const errorMessage = (err: unknown, fallback: string) =>
  err instanceof Error ? err.message : fallback;

// Datos y acciones del Dream Garage. Sin userId (o con el mío) es MI Dream Garage;
// con el de otra persona es su vista pública y los corazones marcan lo que yo tengo guardado
export function useDreamGarage(userId?: string) {
  const user = useSessionStore(selectUser);
  const showToast = useToastStore((state) => state.show);
  const isMine = !userId || userId === user?.id;

  const [entries, setEntries] = useState<DreamEntry[]>([]);
  const [owner, setOwner] = useState<DreamGarageOwner | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  // Vista pública: mis guardados (vehículo → fila de saved-cars) para pintar los corazones
  const [mySaved, setMySaved] = useState<Map<string, string>>(new Map());
  // Vehículos que se están guardando o quitando ahora (para no repetir el clic)
  const [pending, setPending] = useState<Set<string>>(new Set());

  const load = useCallback(() => {
    if (!user) return Promise.resolve();
    // Mi Dream Garage, o el de otra persona con su nombre y mis guardados (para los corazones)
    const request = isMine
      ? dreamGarageService
          .getMine()
          .then((mine) => ({ theirs: mine, profile: null, mine: null }))
      : Promise.all([
          dreamGarageService.getByUser(userId!),
          dreamGarageService.getOwner(userId!),
          dreamGarageService.getMine(),
        ]).then(([theirs, profile, mine]) => ({ theirs, profile, mine }));

    return request
      .then(({ theirs, profile, mine }) => {
        setEntries(theirs);
        setOwner(profile);
        if (mine)
          setMySaved(new Map(mine.map((entry) => [entry.car.id, entry.id])));
        setError(null);
        setNotFound(false);
      })
      .catch((err) => {
        if (/not found/i.test(errorMessage(err, ""))) setNotFound(true);
        else setError(errorMessage(err, "Could not load the Dream Garage"));
      })
      .finally(() => setIsLoading(false));
  }, [isMine, user, userId]);

  useEffect(() => {
    load();
  }, [load]);

  function markPending(carId: string, isPending: boolean) {
    setPending((current) => {
      const next = new Set(current);
      if (isPending) next.add(carId);
      else next.delete(carId);
      return next;
    });
  }

  // Quitar de MI Dream Garage: la tarjeta sale al instante y, si el backend falla, vuelve a su lugar
  async function remove(entry: DreamEntry) {
    const index = entries.findIndex((item) => item.id === entry.id);
    setEntries((current) => current.filter((item) => item.id !== entry.id));
    try {
      await dreamGarageService.remove(entry.id);
      showToast("Removed from your Dream Garage", "success");
    } catch {
      setEntries((current) => {
        if (current.some((item) => item.id === entry.id)) return current;
        const next = [...current];
        next.splice(Math.min(index, next.length), 0, entry);
        return next;
      });
      showToast(
        `Could not remove ${entry.car.name ?? entry.car.model}. Try again.`,
        "error",
      );
    }
  }

  // Vista pública: el corazón guarda o quita el vehículo de MI Dream Garage (también al instante)
  async function toggleMine(car: DreamCar) {
    if (pending.has(car.id)) return;
    const savedId = mySaved.get(car.id);
    const setSaved = (value: string | null) =>
      setMySaved((current) => {
        const next = new Map(current);
        if (value) next.set(car.id, value);
        else next.delete(car.id);
        return next;
      });

    markPending(car.id, true);
    try {
      if (savedId) {
        setSaved(null);
        try {
          await dreamGarageService.remove(savedId);
          showToast("Removed from your Dream Garage", "success");
        } catch (err) {
          setSaved(savedId);
          throw err;
        }
      } else {
        setSaved("saving");
        try {
          const saved = await dreamGarageService.save(car.id);
          setSaved(saved.id);
          showToast("Added to your Dream Garage", "success");
        } catch (err) {
          setSaved(null);
          throw err;
        }
      }
    } catch {
      showToast("Could not update your Dream Garage. Try again.", "error");
    } finally {
      markPending(car.id, false);
    }
  }

  return {
    user,
    isMine,
    owner,
    entries,
    isLoading,
    error,
    notFound,
    retry: () => {
      setIsLoading(true);
      load();
    },
    remove,
    toggleMine,
    isInMine: (carId: string) => (isMine ? true : mySaved.has(carId)),
  };
}
